import { useCallback, useEffect, useRef } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { useDeviceStore } from '@/store/useDeviceStore';
import { startScan, type ScanController } from '@/network/scanner';
import { DeviceCard } from '@/ui/components/DeviceCard';
import { ScanButton } from '@/ui/components/ScanButton';

export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const devices = useDeviceStore((s) => s.devices);
  const scanState = useDeviceStore((s) => s.scanState);
  const progress = useDeviceStore((s) => s.progress);
  const error = useDeviceStore((s) => s.error);
  const upsertDevice = useDeviceStore((s) => s.upsertDevice);
  const setScanState = useDeviceStore((s) => s.setScanState);
  const setProgress = useDeviceStore((s) => s.setProgress);
  const setError = useDeviceStore((s) => s.setError);
  const reset = useDeviceStore((s) => s.reset);

  const controllerRef = useRef<ScanController | null>(null);

  const runScan = useCallback(() => {
    controllerRef.current?.cancel();
    reset();
    setScanState('scanning');
    controllerRef.current = startScan({
      onProgress: (scanned, total, found) => setProgress({ scanned, total, found }),
      onDevice: (device) => upsertDevice(device),
      onDone: () => setScanState('done'),
      onError: (message) => {
        setError(message);
        setScanState('error');
      },
    });
  }, [reset, setScanState, setProgress, upsertDevice, setError]);

  // Cancela a varredura ao sair da tela.
  useEffect(() => () => controllerRef.current?.cancel(), []);

  const pct = progress.total ? Math.round((progress.scanned / progress.total) * 100) : 0;
  const subtitle =
    scanState === 'scanning'
      ? `Procurando na rede… ${pct}%`
      : scanState === 'done'
        ? `${devices.length} ${devices.length === 1 ? 'dispositivo encontrado' : 'dispositivos encontrados'}`
        : scanState === 'error'
          ? 'Não foi possível escanear'
          : 'Descubra quem está na sua rede Wi-Fi';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: t.colors.background, paddingTop: insets.top + t.spacing.md },
      ]}
    >
      <View style={styles.header}>
        <Text style={[t.typography.title, { color: t.colors.text }]}>Cadê?</Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>{subtitle}</Text>
      </View>

      <FlatList
        data={devices}
        keyExtractor={(d) => d.ip}
        style={styles.list}
        contentContainerStyle={{ padding: t.spacing.lg, gap: t.spacing.sm }}
        renderItem={({ item }) => (
          <DeviceCard device={item} onPress={() => router.push(`/device/${item.ip}`)} />
        )}
        ListHeaderComponent={
          scanState === 'error' && error ? (
            <View style={[styles.errorBox, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.md }]}>
              <Text style={{ color: t.colors.danger, fontSize: 13 }}>⚠️ {error}</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          scanState === 'scanning' ? (
            <View style={styles.empty}>
              <Text style={styles.emptyGlyph}>🔎</Text>
              <Text style={[t.typography.caption, { color: t.colors.textMuted, textAlign: 'center' }]}>
                Vasculhando {progress.total || 254} endereços da rede…
              </Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyGlyph}>📡</Text>
              <Text style={[t.typography.heading, { color: t.colors.text, textAlign: 'center' }]}>
                {scanState === 'error' ? 'Algo deu errado' : 'Nenhum dispositivo ainda'}
              </Text>
              <Text style={[t.typography.caption, { color: t.colors.textMuted, textAlign: 'center', marginTop: 4 }]}>
                {scanState === 'error'
                  ? 'Confira a conexão Wi-Fi e tente novamente.'
                  : 'Toque em “Escanear rede” para começar.'}
              </Text>
            </View>
          )
        }
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + t.spacing.md }]}>
        <ScanButton
          scanState={scanState}
          scanned={progress.scanned}
          total={progress.total}
          onPress={runScan}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16 },
  list: { flex: 1 },
  errorBox: { padding: 12, marginBottom: 8 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 4 },
  emptyGlyph: { fontSize: 48, marginBottom: 8 },
  footer: { paddingHorizontal: 16, paddingTop: 8 },
});
