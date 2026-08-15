import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/ui/theme';
import type { ScanState } from '@/network/types';

interface Props {
  scanState: ScanState;
  scanned: number;
  total: number;
  onPress: () => void;
}

export function ScanButton({ scanState, scanned, total, onPress }: Props) {
  const t = useTheme();
  const scanning = scanState === 'scanning';
  const pct = total > 0 ? Math.round((scanned / total) * 100) : 0;

  const label = scanning
    ? `Escaneando… ${pct}%`
    : scanState === 'done'
      ? 'Escanear novamente'
      : 'Escanear rede';

  return (
    <Pressable
      onPress={onPress}
      disabled={scanning}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: t.colors.primary,
          borderRadius: t.radius.lg,
          opacity: pressed || scanning ? 0.85 : 1,
        },
      ]}
    >
      {scanning ? <ActivityIndicator color={t.colors.primaryText} style={styles.spinner} /> : null}
      <Text style={[styles.label, { color: t.colors.primaryText }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  spinner: { marginRight: 8 },
  label: { fontSize: 16, fontWeight: '600' },
});
