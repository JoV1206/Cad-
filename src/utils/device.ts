import type { NetworkDevice } from '@/network/types';

/** Emoji representativo do tipo provável do dispositivo (heurística leve). */
export function deviceGlyph(device: NetworkDevice, customName?: string): string {
  if (device.isGateway) return '🌐';
  if (device.isSelf) return '📱';

  const haystack = `${customName ?? ''} ${device.vendor ?? ''} ${device.hostname ?? ''}`.toLowerCase();
  const ports = device.openPorts ?? [];

  if (/\btv\b|samsung|lg|roku|smart-tv/.test(haystack)) return '📺';
  if (/chromecast|google|nest/.test(haystack)) return '📡';
  if (ports.includes(9100) || /print|impressora|epson|hp/.test(haystack)) return '🖨️';
  if (/iphone|android|celular|galaxy|phone/.test(haystack)) return '📱';
  if (/pc|desktop|laptop|macbook|windows|imac|notebook/.test(haystack)) return '💻';
  if (customName && customName.trim()) return '🏷️';
  return '❓';
}

/** Nome para exibir: prioriza o nome que o usuário deu, depois hostname/fallback. */
export function deviceName(device: NetworkDevice, customName?: string): string {
  if (customName && customName.trim()) return customName.trim();
  if (device.isGateway) return device.hostname ?? 'Roteador';
  if (device.isSelf) return device.hostname ?? 'Este aparelho';
  return device.hostname ?? device.vendor ?? 'Dispositivo desconhecido';
}
