import TcpSocket from 'react-native-tcp-socket';
import { pingSweep } from '../../modules/pingsweep';

export { pingRtt } from '../../modules/pingsweep';

/** O aparelho responde a ICMP agora? (usa o módulo nativo de ping) */
export async function isReachable(ip: string, timeoutMs = 1000): Promise<boolean> {
  try {
    const alive = await pingSweep([ip], timeoutMs, 1);
    return alive.includes(ip);
  } catch {
    return false;
  }
}

/**
 * Mede a latência aproximada via TCP: corre algumas portas comuns e devolve o
 * tempo (ms) da primeira resposta (conexão aceita OU recusada — ambas provam
 * que o host respondeu). Retorna null se nada respondeu (ex.: firewall que
 * descarta pacotes — nesse caso o ICMP acima ainda pode indicar "online").
 */
export function tcpLatency(
  ip: string,
  timeoutMs = 1000,
  preferredPorts?: number[],
): Promise<number | null> {
  const base = [80, 443, 22, 445, 8009, 62078, 139];
  const ports =
    preferredPorts && preferredPorts.length > 0
      ? Array.from(new Set([...preferredPorts, ...base])).slice(0, 8)
      : base;
  const start = Date.now();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sockets: any[] = [];

  return new Promise((resolve) => {
    let settled = false;
    let pending = ports.length;
    const cleanup = () =>
      sockets.forEach((s) => {
        try {
          s.destroy();
        } catch {
          // ignora
        }
      });
    const done = (val: number | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(val);
    };

    const one = (didRespond: boolean) => {
      pending -= 1;
      if (didRespond) done(Date.now() - start);
      else if (pending === 0) done(null);
    };

    ports.forEach((port) => {
      try {
        const s = TcpSocket.createConnection({ host: ip, port }, () => one(true));
        s.setTimeout?.(timeoutMs);
        s.on('timeout', () => one(false));
        s.on('error', (e: unknown) => {
          const msg = String((e as { message?: string })?.message ?? e ?? '');
          one(/refused/i.test(msg));
        });
        sockets.push(s);
      } catch {
        one(false);
      }
    });

    setTimeout(() => done(null), timeoutMs + 300);
  });
}
