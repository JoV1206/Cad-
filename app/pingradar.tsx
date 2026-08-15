import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { pingRtt, tcpLatency } from '@/network/liveping';

const RADAR = 260;

export default function PingRadarScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const p = useLocalSearchParams<{ ip?: string; name?: string; ports?: string }>();
  const ip = typeof p.ip === 'string' ? p.ip : '';
  const name = typeof p.name === 'string' && p.name.length > 0 ? p.name : ip;
  const preferredPorts = (typeof p.ports === 'string' ? p.ports : '')
    .split(',')
    .map((s) => parseInt(s, 10))
    .filter((n) => Number.isFinite(n) && n > 0);

  const [online, setOnline] = useState<boolean | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [haptics, setHaptics] = useState(true);

  const blip = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const hapticsRef = useRef(haptics);
  hapticsRef.current = haptics;

  // Sweep giratório contínuo (visual de radar).
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(sweep, { toValue: 1, duration: 2500, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);

  // Poll ao vivo: alcance (ICMP) + latência (TCP).
  useEffect(() => {
    if (!ip) return;
    let active = true;
    const loop = async () => {
      while (active) {
        let lat: number | null = null;
        let isOnline = false;
        try {
          const rtt = await pingRtt(ip, 1000); // RTT ICMP confiável
          if (rtt >= 0) {
            isOnline = true;
            lat = rtt;
          } else {
            // ICMP não respondeu — tenta TCP só para confirmar o "online"
            const tcp = await tcpLatency(ip, 1000, preferredPorts);
            if (tcp != null) {
              isOnline = true;
              lat = tcp;
            }
          }
        } catch {
          // mantém offline
        }
        if (!active) break;
        setOnline(isOnline);
        setLatency(lat);
        if (isOnline) {
          blip.setValue(0);
          Animated.timing(blip, {
            toValue: 1,
            duration: 900,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }).start();
          if (hapticsRef.current) Vibration.vibrate(18);
        }
        await new Promise((r) => setTimeout(r, 1200));
      }
    };
    loop();
    return () => {
      active = false;
    };
  }, [ip, blip]);

  const color = online == null ? t.colors.textMuted : online ? t.colors.online : t.colors.danger;
  const statusText = online == null ? 'Procurando…' : online ? 'Online' : 'Offline';
  const rotate = sweep.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View
      style={[styles.container, { backgroundColor: t.colors.background, paddingTop: insets.top + t.spacing.md }]}
    >
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
        <Text style={{ color: t.colors.primary, fontSize: 16 }}>‹ Voltar</Text>
      </Pressable>

      <View style={styles.head}>
        <Text numberOfLines={1} style={[t.typography.title, { color: t.colors.text, textAlign: 'center' }]}>
          {name}
        </Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>{ip} · Radar ao vivo</Text>
      </View>

      <View style={styles.radarWrap}>
        {[1, 0.66, 0.33].map((f) => (
          <View
            key={f}
            style={[
              styles.staticRing,
              { width: RADAR * f, height: RADAR * f, borderRadius: (RADAR * f) / 2, borderColor: t.colors.border },
            ]}
          />
        ))}

        <Animated.View style={[styles.sweep, { width: RADAR, height: RADAR, transform: [{ rotate }] }]}>
          <View style={[styles.beam, { height: RADAR / 2, backgroundColor: color }]} />
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.blipRing,
            {
              width: RADAR,
              height: RADAR,
              borderRadius: RADAR / 2,
              borderColor: color,
              transform: [{ scale: blip.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }],
              opacity: blip.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
            },
          ]}
        />

        <View style={[styles.core, { backgroundColor: t.colors.surface, borderColor: color }]}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={[styles.status, { color }]}>{statusText}</Text>
        </View>
      </View>

      <View style={styles.readouts}>
        <Text style={[styles.latency, { color: t.colors.text }]}>
          {latency != null ? `${latency.toFixed(1)} ms` : online ? 'responde (ICMP bloqueado)' : '—'}
        </Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>tempo de resposta</Text>
      </View>

      <View style={[styles.hintBox, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.md }]}>
        <Text style={{ color: t.colors.textMuted, fontSize: 13, textAlign: 'center' }}>
          📟 Confirma se o aparelho está ligado e respondendo agora (e a rapidez). Não aponta a direção física dele.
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
  radarWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 280 },
  staticRing: { position: 'absolute', borderWidth: StyleSheet.hairlineWidth },
  sweep: { position: 'absolute', alignItems: 'center' },
  beam: { position: 'absolute', top: 0, width: 3, borderRadius: 2, opacity: 0.7 },
  blipRing: { position: 'absolute', borderWidth: 2 },
  core: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  status: { fontSize: 20, fontWeight: '800' },
  readouts: { alignItems: 'center', marginVertical: 8 },
  latency: { fontSize: 24, fontWeight: '700' },
  hintBox: { padding: 12, marginTop: 8 },
  footer: { paddingTop: 12 },
  toggle: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderWidth: 1 },
});
