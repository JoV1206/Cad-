import { requireNativeModule } from 'expo-modules-core';

interface PingSweepNativeModule {
  sweep(ips: string[], timeoutMs: number, concurrency: number): Promise<string[]>;
  pingRtt(ip: string, timeoutMs: number): Promise<number>;
}

/**
 * Módulo nativo próprio: pinga (ICMP) uma lista de IPs EM PARALELO e devolve
 * os que responderam. Feito para varrer a sub-rede inteira em poucos segundos.
 */
const PingSweep = requireNativeModule<PingSweepNativeModule>('PingSweep');

export async function pingSweep(
  ips: string[],
  timeoutMs = 1000,
  concurrency = 24,
): Promise<string[]> {
  try {
    return await PingSweep.sweep(ips, timeoutMs, concurrency);
  } catch {
    // Módulo indisponível (ex.: antes do rebuild) — degrada sem quebrar a varredura.
    return [];
  }
}

/** RTT do ping ICMP em ms (confiável). Retorna -1 se não respondeu. */
export async function pingRtt(ip: string, timeoutMs = 1000): Promise<number> {
  try {
    return await PingSweep.pingRtt(ip, timeoutMs);
  } catch {
    return -1;
  }
}
