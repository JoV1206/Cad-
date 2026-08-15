import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/ui/theme';
import type { NetworkDevice } from '@/network/types';
import { deviceGlyph, deviceName } from '@/utils/device';
import { useNamesStore } from '@/store/useNamesStore';

interface Props {
  device: NetworkDevice;
  onPress: () => void;
}

export function DeviceCard({ device, onPress }: Props) {
  const t = useTheme();
  const customName = useNamesStore((s) => s.names[device.ip]);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.glyphWrap, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.md }]}>
        <Text style={styles.glyph}>{deviceGlyph(device, customName)}</Text>
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[styles.name, { color: t.colors.text }]}>
            {deviceName(device, customName)}
          </Text>
          {device.isGateway ? <Tag text="Roteador" color={t.colors.primary} /> : null}
          {device.isSelf ? <Tag text="Você" color={t.colors.primary} /> : null}
        </View>
        <Text style={[styles.ip, { color: t.colors.textMuted }]}>{device.ip}</Text>
      </View>

      <View
        style={[
          styles.dot,
          { backgroundColor: device.status === 'online' ? t.colors.online : t.colors.offline },
        ]}
      />
    </Pressable>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  glyphWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 22 },
  info: { flex: 1, marginLeft: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  ip: { fontSize: 13, marginTop: 2 },
  dot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
  tagText: { fontSize: 11, fontWeight: '600' },
});
