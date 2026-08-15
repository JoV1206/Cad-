import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { useDeviceByIp } from '@/store/useDeviceStore';
import { useNamesStore } from '@/store/useNamesStore';
import { deviceGlyph, deviceName } from '@/utils/device';
import { Field } from '@/ui/components/Field';

export default function DeviceDetailScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { ip } = useLocalSearchParams<{ ip: string }>();
  const device = useDeviceByIp(ip);

  const customName = useNamesStore((s) => (ip ? s.names[ip] : undefined));
  const setName = useNamesStore((s) => s.setName);
  const clearName = useNamesStore((s) => s.clearName);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const openEditor = () => {
    setDraft(customName ?? '');
    setEditing(true);
  };
  const save = () => {
    if (ip) setName(ip, draft);
    setEditing(false);
  };
  const remove = () => {
    if (ip) clearName(ip);
    setEditing(false);
  };

  if (!device) {
    return (
      <View style={[styles.centered, { backgroundColor: t.colors.background }]}>
        <Text style={[t.typography.heading, { color: t.colors.text }]}>Dispositivo não encontrado</Text>
        <Pressable onPress={() => router.back()} hitSlop={10} style={{ marginTop: 12 }}>
          <Text style={{ color: t.colors.primary, fontSize: 16 }}>‹ Voltar</Text>
        </Pressable>
      </View>
    );
  }

  const ports = device.openPorts?.length ? device.openPorts.join(', ') : undefined;

  return (
    <View style={[styles.container, { backgroundColor: t.colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          padding: t.spacing.lg,
          paddingTop: insets.top + t.spacing.md,
          paddingBottom: insets.bottom + t.spacing.xl,
        }}
      >
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Text style={{ color: t.colors.primary, fontSize: 16 }}>‹ Voltar</Text>
        </Pressable>

        <View style={styles.hero}>
          <Text style={styles.heroGlyph}>{deviceGlyph(device, customName)}</Text>
          <Text style={[t.typography.title, { color: t.colors.text, textAlign: 'center' }]}>
            {deviceName(device, customName)}
          </Text>
          <Text style={[t.typography.caption, { color: t.colors.textMuted }]}>{device.ip}</Text>

          <Pressable
            onPress={openEditor}
            hitSlop={8}
            style={({ pressed }) => [
              styles.renameBtn,
              { borderColor: t.colors.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={{ color: t.colors.primary, fontSize: 14, fontWeight: '600' }}>
              {customName ? '✏️  Editar nome' : '🏷️  Dar um nome'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/pingradar',
                params: {
                  ip: device.ip,
                  name: deviceName(device, customName),
                  ports: (device.openPorts ?? []).join(','),
                },
              })
            }
            hitSlop={8}
            style={({ pressed }) => [
              styles.renameBtn,
              { borderColor: t.colors.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={{ color: t.colors.primary, fontSize: 14, fontWeight: '600' }}>📡  Radar ao vivo</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: t.colors.surface, borderColor: t.colors.border, borderRadius: t.radius.lg },
          ]}
        >
          <Field label="Status" value={device.status === 'online' ? 'Online' : 'Offline'} />
          <Field label="Endereço IP" value={device.ip} mono />
          <Field
            label="Hostname"
            value={device.hostname}
            unavailableHint="Nem todo aparelho se anuncia na rede."
          />
          <Field
            label="MAC Address"
            value={device.mac}
            unavailableHint="Restrito pelo Android 10+ por privacidade."
            mono
          />
          <Field
            label="Fabricante"
            value={device.vendor}
            unavailableHint="Depende do MAC, que raramente é acessível."
          />
          <Field
            label="Portas abertas"
            value={ports}
            unavailableHint="Nenhuma porta comum aberta detectada."
            mono
            last
          />
        </View>
      </ScrollView>

      <Modal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
        <Pressable style={styles.overlay} onPress={() => setEditing(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: t.colors.surface, borderRadius: t.radius.lg }]}
            onPress={() => {}}
          >
            <Text style={[t.typography.heading, { color: t.colors.text, marginBottom: 4 }]}>
              Nome do aparelho
            </Text>
            <Text style={[t.typography.caption, { color: t.colors.textMuted, marginBottom: 12 }]}>
              Ex.: “PC da sala”, “TV do quarto”, “Celular da Ana”.
            </Text>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Digite um nome"
              placeholderTextColor={t.colors.textMuted}
              autoFocus
              maxLength={40}
              onSubmitEditing={save}
              returnKeyType="done"
              style={[
                styles.input,
                {
                  color: t.colors.text,
                  borderColor: t.colors.border,
                  backgroundColor: t.colors.surfaceAlt,
                  borderRadius: t.radius.md,
                },
              ]}
            />
            <View style={styles.modalActions}>
              {customName ? (
                <Pressable onPress={remove} hitSlop={8} style={styles.modalBtn}>
                  <Text style={{ color: t.colors.danger, fontWeight: '600' }}>Remover</Text>
                </Pressable>
              ) : (
                <View style={styles.modalBtn} />
              )}
              <View style={styles.modalActionsRight}>
                <Pressable onPress={() => setEditing(false)} hitSlop={8} style={styles.modalBtn}>
                  <Text style={{ color: t.colors.textMuted, fontWeight: '600' }}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={save}
                  hitSlop={8}
                  style={[styles.saveBtn, { backgroundColor: t.colors.primary, borderRadius: t.radius.md }]}
                >
                  <Text style={{ color: t.colors.primaryText, fontWeight: '700' }}>Salvar</Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  back: { alignSelf: 'flex-start', marginBottom: 8 },
  hero: { alignItems: 'center', gap: 6, marginVertical: 20 },
  heroGlyph: { fontSize: 56 },
  renameBtn: { marginTop: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  card: { borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { padding: 20 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalActionsRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalBtn: { paddingHorizontal: 12, paddingVertical: 8, minWidth: 60, alignItems: 'center' },
  saveBtn: { paddingHorizontal: 20, paddingVertical: 9 },
});
