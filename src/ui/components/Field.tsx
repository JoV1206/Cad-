import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/ui/theme';

interface Props {
  label: string;
  value?: string | null;
  /** Explicação exibida quando o valor não existe (restrição nativa). */
  unavailableHint?: string;
  mono?: boolean;
  last?: boolean;
}

export function Field({ label, value, unavailableHint, mono, last }: Props) {
  const t = useTheme();
  const has = value != null && value !== '';

  return (
    <View style={[styles.container, !last && { borderBottomColor: t.colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: t.colors.textMuted }]}>{label}</Text>
        <Text
          style={[
            styles.value,
            has
              ? [{ color: t.colors.text }, mono && t.typography.mono]
              : { color: t.colors.textMuted, fontStyle: 'italic' },
          ]}
        >
          {has ? value : 'não disponível'}
        </Text>
      </View>
      {!has && unavailableHint ? (
        <Text style={[styles.hint, { color: t.colors.textMuted }]}>{unavailableHint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 14, fontWeight: '600' },
  value: { fontSize: 15, flexShrink: 1, textAlign: 'right' },
  hint: { fontSize: 12, marginTop: 4 },
});
