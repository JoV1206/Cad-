import TcpSocket from 'react-native-tcp-socket';
import { SCAN_PORT_NUMBERS } from './ports';

type ProbeResult = 'open' | 'refused' | 'timeout';

/**
 * Tenta conectar em (host, port). Interpretação:
 *  - 'open'    → conexão aceita (porta aberta, host vivo);
 *  - 'refused' → ECONNREFUSED (porta fechada, mas host VIVO);
 *  - 'timeout' → sem resposta / sem rota (host provavelmente ausente).
 */
function probePort(host: string, port: number, timeoutMs: number): Promise<ProbeResult> {
  return new Promise((resolve) => {
    let settled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let socket: any;
    const finish = (result: ProbeResult) => {
      if (settled) return;
      settled = true;
      try {
        socket?.destroy();
      } catch {
        // ignora
      }
      resolve(result);
    };

    try {
      socket = TcpSocket.createConnection({ host, port }, () => finish('open'));
      socket.setTimeout?.(timeoutMs);
      socket.on('timeout', () => finish('timeout'));
      socket.on('error', (err: unknown) => {
        const msg = String((err as { message?: string })?.message ?? err ?? '');
        finish(/refused/i.test(msg) ? 'refused' : 'timeout');
      });
    } catch {
      finish('timeout');
    }

    // rede de segurança: garante que a promessa resolve mesmo sem eventos
    setTimeout(() => finish('timeout'), timeoutMs + 250);
  });
}

export interface HostProbe {
  alive: boolean;
  openPorts: number[];
}

/** Sonda um host em todas as portas comuns, em paralelo. */
export async function probeHost(host: string, timeoutMs: number): Promise<HostProbe> {
  const results = await Promise.all(
    SCAN_PORT_NUMBERS.map(async (port) => ({ port, res: await probePort(host, port, timeoutMs) })),
  );
  const openPorts = results.filter((r) => r.res === 'open').map((r) => r.port);
  const alive = results.some((r) => r.res === 'open' || r.res === 'refused');
  return { alive, openPorts };
}
