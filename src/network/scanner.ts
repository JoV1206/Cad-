import type { NetworkDevice } from './types';
import { getSubnetInfo } from './subnet';
import { probeHost } from './tcpProbe';
import { startMdns } from './mdns';
import { pingSweep } from '../../modules/pingsweep';

export interface ScanCallbacks {
  onProgress: (scanned: number, total: number, found: number) => void;
  onDevice: (device: NetworkDevice) => void;
  onDone: (devices: NetworkDevice[]) => void;
  onError: (message: string) => void;
}

export interface ScanController {
  cancel: () => void;
}

const PROBE_TIMEOUT_MS = 600;
const POOL_SIZE = 16;
const MDNS_GRACE_MS = 1500;

/**
 * Motor de descoberta de dispositivos (Android).
 *  1. Descobre a sub-rede (/24) e o próprio IP.
 *  2. Varre os 254 hosts em paralelo (pool) via sonda TCP.
 *  3. Enriquece com nomes vindos do mDNS, de forma progressiva.
 * Emite dispositivos assim que são encontrados (renderização progressiva)
 * e é cancelável a qualquer momento.
 */
export function startScan(cb: ScanCallbacks): ScanController {
  let cancelled = false;
  const controller: ScanController = {
    cancel: () => {
      cancelled = true;
    },
  };

  void (async () => {
    let info;
    try {
      info = await getSubnetInfo();
    } catch (e) {
      cb.onError(e instanceof Error ? e.message : 'Falha ao identificar a rede.');
      return;
    }
    if (cancelled) return;

    const found = new Map<string, NetworkDevice>();
    const pendingNames = new Map<string, string>();

    const applyName = (ip: string, name: string) => {
      pendingNames.set(ip, name);
      const device = found.get(ip);
      if (device && !device.hostname) {
        const updated: NetworkDevice = { ...device, hostname: name };
        found.set(ip, updated);
        cb.onDevice(updated);
      }
    };

    const mdns = startMdns(applyName);

    // O próprio aparelho sempre aparece.
    const self: NetworkDevice = {
      ip: info.selfIp,
      status: 'online',
      isSelf: true,
      hostname: pendingNames.get(info.selfIp),
      lastSeen: Date.now(),
    };
    found.set(info.selfIp, self);
    cb.onDevice(self);

    const total = info.hosts.length;
    let scanned = 0;
    let cursor = 0;

    const worker = async () => {
      while (!cancelled) {
        const i = cursor++;
        if (i >= info.hosts.length) return;
        const host = info.hosts[i];

        if (host === info.selfIp) {
          scanned++;
          cb.onProgress(scanned, total, found.size);
          continue;
        }

        let result: { alive: boolean; openPorts: number[] };
        try {
          result = await probeHost(host, PROBE_TIMEOUT_MS);
        } catch {
          result = { alive: false, openPorts: [] };
        }
        scanned++;

        if (result.alive && !cancelled) {
          const device: NetworkDevice = {
            ip: host,
            status: 'online',
            openPorts: result.openPorts.length
              ? [...result.openPorts].sort((a, b) => a - b)
              : undefined,
            isGateway: host === info.gatewayIp,
            hostname: pendingNames.get(host),
            lastSeen: Date.now(),
          };
          found.set(host, device);
          cb.onDevice(device);
        }
        cb.onProgress(scanned, total, found.size);
      }
    };

    // Varredura ICMP paralela (nativa) — acha aparelhos sem portas TCP abertas.
    const pingPromise = pingSweep(info.hosts, 1000, 24).then((aliveIps) => {
      for (const ip of aliveIps) {
        if (cancelled) break;
        if (!found.has(ip)) {
          const device: NetworkDevice = {
            ip,
            status: 'online',
            isGateway: ip === info.gatewayIp,
            isSelf: ip === info.selfIp,
            hostname: pendingNames.get(ip),
            lastSeen: Date.now(),
          };
          found.set(ip, device);
          cb.onDevice(device);
        }
      }
      cb.onProgress(scanned, total, found.size);
    });

    await Promise.all([...Array.from({ length: POOL_SIZE }, () => worker()), pingPromise]);

    // Janela extra para o mDNS resolver nomes dos hosts recém-achados.
    if (!cancelled) await new Promise((resolve) => setTimeout(resolve, MDNS_GRACE_MS));
    mdns.stop();

    if (!cancelled) cb.onDone(Array.from(found.values()));
  })();

  return controller;
}
