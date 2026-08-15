import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/ui/theme';
import type { WifiNetwork } from '@/wifi/types';
import { rssiToBars } from '@/wifi/utils';

export function WifiRow({ network, onPress }: { network: WifiNetwork; onPress?: () => void }) {
  const t = useTheme();
  const bars = rssiToBars(network.rssi);
  const barColor = bars >= 3 ? t.colors.online : bars === 2 ? t.colors.warning : t.colors.danger;
  const name = network.hidden ? 'Rede oculta' : network.ssid;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <SignalBars level={bars} color={barColor} dim={t.colors.border} />

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              {
                color: network.hidden ? t.colors.textMuted : t.colors.text,
                fontStyle: network.hidden ? 'italic' : 'normal',
              },
            ]}
          >
            {name}
          </Text>
          {network.current ? <Tag text="Conectada" color={t.colors.primary} /> : null}
        </View>
        <Text style={[styles.sub, { color: t.colors.textMuted }]}>
          Canal {network.channel || '—'} · {network.band} · {network.security}
        </Text>
      </View>

      <View style={styles.rssiWrap}>
        <Text style={[styles.rssi, { color: t.colors.text }]}>{network.rssi}</Text>
        <Text style={[styles.dbm, { color: t.colors.textMuted }]}>dBm</Text>
      </View>

      <Text style={[styles.chevron, { color: t.colors.textMuted }]}>›</Text>
    </Pressable>
  );
}

function SignalBars({ level, color, dim }: { level: number; color: string; dim: string }) {
  return (
    <View style={styles.bars}>
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={{
            width: 4,
            height: 4 + i * 4,
            borderRadius: 1,
            backgroundColor: i <= level ? color : dim,
          }}
        />
      ))}
    </View>
  );
}

function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { borderColor: color }]}>
      <Text style={[styles.tagText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 20, width: 22 },
  info: { flex: 1, marginLeft: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  sub: { fontSize: 13, marginTop: 2 },
  rssiWrap: { alignItems: 'flex-end', marginLeft: 8 },
  rssi: { fontSize: 15, fontWeight: '600' },
  dbm: { fontSize: 11 },
  chevron: { fontSize: 22, marginLeft: 6 },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
  tagText: { fontSize: 11, fontWeight: '600' },
});
