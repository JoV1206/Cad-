import type { NetworkDevice } from './types';

/**
 * ⚠️ TEMPORÁRIO — dados de exemplo apenas para pré-visualizar a interface
 * enquanto o motor de rede real (varredura TCP + mDNS + enriquecimento) não
 * está conectado. Será REMOVIDO na fase de implementação do scanner.
 * Ver: src/network/scanner.ts
 */
export async function mockScan(
  onProgress?: (scanned: number, total: number) => void,
): Promise<NetworkDevice[]> {
  const total = 254;
  for (let scanned = 0; scanned <= total; scanned += 34) {
    onProgress?.(Math.min(scanned, total), total);
    await new Promise((resolve) => setTimeout(resolve, 110));
  }

  const now = Date.now();
  return [
    { ip: '192.168.0.1', status: 'online', hostname: 'roteador.local', vendor: 'TP-Link', mac: 'A4:2B:B0:11:22:33', openPorts: [80, 443], isGateway: true, lastSeen: now },
    { ip: '192.168.0.14', status: 'online', hostname: 'meu-celular', isSelf: true, lastSeen: now },
    { ip: '192.168.0.22', status: 'online', hostname: 'Smart-TV-Samsung', vendor: 'Samsung', openPorts: [8001, 8002], lastSeen: now },
    { ip: '192.168.0.35', status: 'online', openPorts: [9100], lastSeen: now },
    { ip: '192.168.0.48', status: 'online', hostname: 'Chromecast', vendor: 'Google', openPorts: [8008, 8009], lastSeen: now },
  ];
}
