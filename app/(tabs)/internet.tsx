import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { runConnectionTest } from '@/nettest/runTest';
import type { TestPhase, TestResult } from '@/nettest/types';
import { StatTile } from '@/ui/components/StatTile';
import { Speedometer } from '@/ui/components/Speedometer';

function fmt(n?: number): string {
  if (n == null) return '—';
  return n < 10 ? n.toFixed(1) : n.toFixed(0);
}

export default function InternetScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const [phase, setPhase] = useState<TestPhase>('idle');
  const [live, setLive] = useState(0);
  const [pingDone, setPingDone] = useState(0);
  const [result, setResult] = useState<TestResult>({});
  const [error, setError] = useState<string | undefined>();

  const running = phase === 'ping' || phase === 'download' || phase === 'upload';

  const start = useCallback(async () => {
    setResult({});
    setLive(0);
    setPingDone(0);
    setError(undefined);
    try {
      await runConnectionTest({
        onPhase: (p) => setPhase(p),
        onLive: (m) => setLive(m),
        onPingProgress: (d) => setPingDone(d),
        onPartial: (partial) => setResult((r) => ({ ...r, ...partial })),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha no teste');
      setPhase('error');
    }
  }, []);

  const phaseLabel: Record<TestPhase, string> = {
    idle: 'Toque em iniciar para medir sua conexão',
    ping: 'Medindo latência (ping)…',
    download: 'Testando download…',
    upload: 'Testando upload…',
    done: 'Concluído ✓',
    error: error ?? 'Erro',
  };

  const isSpeed = phase === 'download' || phase === 'upload';
  const gaugeValue = isSpeed ? live : phase === 'done' ? result.downloadMbps ?? 0 : 0;
  const gaugeColor = phase === 'upload' ? t.colors.online : t.colors.primary;

  const centerBig =
    phase === 'ping'
      ? `${pingDone}/15`
      : isSpeed
        ? live.toFixed(1)
        : phase === 'done'
          ? fmt(result.downloadMbps)
          : phase === 'error'
            ? '!'
            : '—';
  const centerUnit = phase === 'error' ? '' : phase === 'ping' ? 'pings' : 'Mbps';

  return (
    <View
      style={[styles.container, { backgroundColor: t.colors.background, paddingTop: insets.top + t.spacing.md }]}
    >
      <View style={styles.header}>
        <Text style={[t.typography.title, { color: t.colors.text }]}>Internet</Text>
        <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>{phaseLabel[phase]}</Text>
      </View>

      <View style={styles.center}>
        <Speedometer value={gaugeValue} max={250} color={gaugeColor} />
        <Text style={[styles.big, { color: phase === 'error' ? t.colors.danger : t.colors.text }]}>{centerBig}</Text>
        <Text style={[styles.unit, { color: t.colors.textMuted }]}>{centerUnit}</Text>
      </View>

      <View style={styles.grid}>
        <StatTile label="Download" value={fmt(result.downloadMbps)} unit="Mbps" color={t.colors.primary} />
        <StatTile label="Upload" value={fmt(result.uploadMbps)} unit="Mbps" color={t.colors.online} />
        <StatTile label="Ping" value={fmt(result.ping?.avg)} unit="ms" color={t.colors.text} />
        <StatTile label="Jitter" value={fmt(result.ping?.jitter)} unit="ms" color={t.colors.warning} />
        <StatTile
          label="Perda de pacotes"
          value={result.ping ? result.ping.loss.toFixed(0) : '—'}
          unit="%"
          color={result.ping && result.ping.loss > 0 ? t.colors.danger : t.colors.online}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + t.spacing.md }]}>
        <Pressable
          onPress={start}
          disabled={running}
          style={({ pressed }) => [
            styles.btn,
            {
              backgroundColor: t.colors.primary,
              borderRadius: t.radius.lg,
              opacity: pressed || running ? 0.85 : 1,
            },
          ]}
        >
          <Text style={styles.btnText}>
            {running ? 'Testando…' : phase === 'done' || phase === 'error' ? 'Testar de novo' : 'Iniciar teste'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  header: {},
  center: { alignItems: 'center', justifyContent: 'center', paddingTop: 18, paddingBottom: 10, gap: 2 },
  big: { fontSize: 46, fontWeight: '800', letterSpacing: -1, marginTop: 6 },
  unit: { fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  footer: { marginTop: 'auto', paddingTop: 12 },
  btn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
