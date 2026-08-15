import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { ensureWifiPermission, isLocationEnabled, isWifiEnabled, scanWifi } from '@/wifi/scanner';
import type { WifiNetwork } from '@/wifi/types';
import { WifiRow } from '@/ui/components/WifiRow';

type Phase = 'idle' | 'loading' | 'done' | 'no-wifi' | 'no-permission' | 'no-location' | 'error';

interface Notice {
  glyph: string;
  title: string;
  text: string;
}

function noticeFor(phase: Phase): Notice | null {
  switch (phase) {
    case 'no-wifi':
      return { glyph: '📴', title: 'Wi-Fi desligado', text: 'Ligue o Wi-Fi do aparelho para ver as redes ao redor.' };
    case 'no-permission':
      return {
        glyph: '🔒',
        title: 'Permissão necessária',
        text: 'O Android exige permissão de localização para listar redes Wi-Fi. Toque em “Atualizar redes” e permita.',
      };
    case 'no-location':
      return {
        glyph: '📍',
        title: 'Ative a localização',
        text: 'Ligue os serviços de localização do sistema. O app não coleta sua posição — é uma exigência do Android para o Wi-Fi.',
      };
    case 'error':
      return { glyph: '⚠️', title: 'Algo deu errado', text: 'Não foi possível ler as redes. Tente novamente.' };
    default:
      return null;
  }
}

export default function WifiScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('idle');
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);

  const run = useCallback(async () => {
    setPhase('loading');
    try {
      if (!(await isWifiEnabled())) {
        setPhase('no-wifi');
        return;
      }
      const granted = await ensureWifiPermission();
      if (!granted) {
        setPhase('no-permission');
        return;
      }
      if (!(await isLocationEnabled())) {
        setPhase('no-location');
        return;
      }
      const nets = await scanWifi();
      setNetworks(nets);
      setPhase('done');
    } catch {
      setPhase('error');
    }
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  const subtitle =
    phase === 'loading'
      ? 'Procurando redes…'
      : phase === 'done'
        ? `${networks.length} ${networks.length === 1 ? 'rede encontrada' : 'redes encontradas'}`
        : 'Redes Wi-Fi ao redor';

  const notice = noticeFor(phase);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: t.colors.background, paddingTop: insets.top + t.spacing.md },
      ]}
    >
      <View style={styles.header}>
        <Text style={[t.typography.title, { color: t.colors.text }]}>Wi-Fi</Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>{subtitle}</Text>
      </View>

      {phase === 'done' ? (
        <FlatList
          data={networks}
          keyExtractor={(n, i) => n.bssid || `${n.ssid}-${i}`}
          style={styles.list}
          contentContainerStyle={{ padding: t.spacing.lg, gap: t.spacing.sm }}
          renderItem={({ item }) => (
            <WifiRow
              network={item}
              onPress={() =>
                router.push({
                  pathname: '/sonar',
                  params: { bssid: item.bssid, ssid: item.ssid, current: item.current ? '1' : '0' },
                })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.glyph}>🛰️</Text>
              <Text style={[t.typography.caption, { color: t.colors.textMuted, textAlign: 'center' }]}>
                Nenhuma rede detectada. Tente atualizar.
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.center}>
          {phase === 'loading' ? (
            <>
              <Text style={styles.glyph}>📶</Text>
              <Text style={[t.typography.caption, { color: t.colors.textMuted, textAlign: 'center' }]}>
                Procurando redes ao redor…
              </Text>
            </>
          ) : notice ? (
            <>
              <Text style={styles.glyph}>{notice.glyph}</Text>
              <Text style={[t.typography.heading, { color: t.colors.text, textAlign: 'center' }]}>
                {notice.title}
              </Text>
              <Text
                style={[
                  t.typography.caption,
                  { color: t.colors.textMuted, textAlign: 'center', marginTop: 6, paddingHorizontal: 32 },
                ]}
              >
                {notice.text}
              </Text>
            </>
          ) : null}
        </View>
      )}

      <View style={[styles.footer, { paddingBottom: insets.bottom + t.spacing.md }]}>
        <Pressable
          onPress={run}
          disabled={phase === 'loading'}
          style={({ pressed }) => [
            styles.btn,
            {
              backgroundColor: t.colors.primary,
              borderRadius: t.radius.lg,
              opacity: pressed || phase === 'loading' ? 0.85 : 1,
            },
          ]}
        >
          <Text style={styles.btnText}>{phase === 'loading' ? 'Procurando…' : 'Atualizar redes'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16 },
  list: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 24 },
  glyph: { fontSize: 48, marginBottom: 8 },
  footer: { paddingHorizontal: 16, paddingTop: 8 },
  btn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
