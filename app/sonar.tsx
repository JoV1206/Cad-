import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { rssiToQuality } from '@/wifi/utils';
import WifiScan from '../modules/wifiscan';

export default function SonarScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const p = useLocalSearchParams<{ bssid?: string; ssid?: string; current?: string }>();
  const bssid = typeof p.bssid === 'string' ? p.bssid : '';
  const ssid = typeof p.ssid === 'string' ? p.ssid : '';
  const isCurrent = p.current === '1';
  const title = ssid.length > 0 ? ssid : 'Rede oculta';

  const [rssi, setRssi] = useState<number | null>(null);
  const [haptics, setHaptics] = useState(true);

  // Poll do sinal: rede conectada usa RSSI ao vivo; outras usam scan (mais lento).
  useEffect(() => {
    let active = true;
    const loop = async () => {
      while (active) {
        try {
          if (isCurrent) {
            const s = await WifiScan.currentSignal();
            if (active) setRssi(s ? s.rssi : null);
          } else {
            const nets = await WifiScan.scan();
            const found = nets.find((n) => n.bssid === bssid);
            if (active) setRssi(found ? found.rssi : null);
          }
        } catch {
          if (active) setRssi(null);
        }
        await new Promise((r) => setTimeout(r, isCurrent ? 700 : 2500));
      }
    };
    loop();
    return () => {
      active = false;
    };
  }, [bssid, isCurrent]);

  const hasSignal = rssi != null;
  const quality = hasSignal ? rssiToQuality(rssi as number) : 0;

  const color = !hasSignal
    ? t.colors.textMuted
    : quality >= 66
      ? t.colors.online
      : quality >= 33
        ? t.colors.warning
        : t.colors.danger;

  const tempLabel = !hasSignal
    ? 'Sem sinal'
    : quality >= 75
      ? 'Muito quente 🔥'
      : quality >= 55
        ? 'Quente'
        : quality >= 35
          ? 'Morno'
          : 'Frio ❄️';

  // Vibração: pulso mais rápido quanto mais forte o sinal.
  useEffect(() => {
    if (!haptics || !hasSignal) return;
    const interval = Math.max(280, 1600 - quality * 13);
    const id = setInterval(() => Vibration.vibrate(22), interval);
    return () => clearInterval(id);
  }, [haptics, quality, hasSignal]);

  // Anéis do sonar (pulsam continuamente).
  const rings = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const timers = rings.map((v, i) =>
      setTimeout(() => {
        Animated.loop(
          Animated.timing(v, {
            toValue: 1,
            duration: 1800,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
        ).start();
      }, i * 600),
    );
    return () => timers.forEach(clearTimeout);
  }, [rings]);

  return (
    <View
      style={[styles.container, { backgroundColor: t.colors.background, paddingTop: insets.top + t.spacing.md }]}
    >
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
        <Text style={{ color: t.colors.primary, fontSize: 16 }}>‹ Voltar</Text>
      </Pressable>

      <View style={styles.head}>
        <Text numberOfLines={1} style={[t.typography.title, { color: t.colors.text, textAlign: 'center' }]}>
          {title}
        </Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>Sonar de sinal</Text>
      </View>

      <View style={styles.radar}>
        {rings.map((v, i) => (
          <Animated.View
            key={i}
            style={[
              styles.ring,
              {
                borderColor: color,
                transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1.5] }) }],
                opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              },
            ]}
          />
        ))}
        <View style={[styles.core, { backgroundColor: t.colors.surface, borderColor: color }]}>
          <Text style={[styles.quality, { color }]}>{hasSignal ? `${quality}%` : '—'}</Text>
          <Text style={[styles.temp, { color: t.colors.textMuted }]}>{tempLabel}</Text>
        </View>
      </View>

      <View style={styles.readouts}>
        <Text style={[styles.rssiBig, { color: t.colors.text }]}>
          {hasSignal ? `${rssi} dBm` : 'procurando sinal…'}
        </Text>
      </View>

      <View style={[styles.hintBox, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.md }]}>
        <Text style={{ color: t.colors.textMuted, fontSize: 13, textAlign: 'center' }}>
          {isCurrent
            ? '🚶 Ande pela casa: o sinal sobe conforme você se aproxima da rede/roteador.'
            : '⚠️ Esta rede não é a conectada — o Android atualiza o sinal dela mais devagar.'}
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + t.spacing.md }]}>
        <Pressable
          onPress={() => setHaptics((h) => !h)}
          style={({ pressed }) => [
            styles.toggle,
            { borderColor: t.colors.border, borderRadius: t.radius.lg, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={{ color: t.colors.text, fontWeight: '600' }}>
            {haptics ? '📳 Vibração: ligada' : '📴 Vibração: desligada'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  back: { alignSelf: 'flex-start', marginBottom: 4 },
  head: { alignItems: 'center', gap: 4, marginBottom: 8 },
  radar: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 260 },
  ring: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 3 },
  core: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quality: { fontSize: 34, fontWeight: '800' },
  temp: { fontSize: 13, marginTop: 2 },
  readouts: { alignItems: 'center', marginVertical: 8 },
  rssiBig: { fontSize: 22, fontWeight: '700' },
  hintBox: { padding: 12, marginTop: 8 },
  footer: { paddingTop: 12 },
  toggle: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderWidth: 1 },
});
