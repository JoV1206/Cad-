import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/ui/theme';

interface Props {
  label: string;
  value: string;
  unit: string;
  color: string;
}

export function StatTile({ label, value, unit, color }: Props) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: t.colors.surface, borderColor: t.colors.border, borderRadius: t.radius.lg },
      ]}
    >
      <Text style={[styles.label, { color: t.colors.textMuted }]}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: t.colors.text }]}>{value}</Text>
        <Text style={[styles.unit, { color }]}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, flexBasis: '46%', padding: 14, borderWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 13, fontWeight: '600' },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 6 },
  value: { fontSize: 24, fontWeight: '700' },
  unit: { fontSize: 13, fontWeight: '600' },
});
