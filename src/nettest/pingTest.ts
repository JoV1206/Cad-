import { pingRtt } from '@/network/liveping';
import type { PingResult } from './types';

/**
 * Mede latência, jitter e perda pingando um alvo (por padrão o Google DNS)
 * várias vezes com o ping ICMP nativo.
 */
export async function pingTest(
  host = '8.8.8.8',
  count = 15,
  onProgress?: (done: number, total: number) => void,
): Promise<PingResult> {
  const rtts: number[] = [];
  let lost = 0;

  for (let i = 0; i < count; i += 1) {
    const ms = await pingRtt(host, 1500);
    if (ms >= 0) rtts.push(ms);
    else lost += 1;
    onProgress?.(i + 1, count);
  }

  const avg = rtts.length ? rtts.reduce((a, b) => a + b, 0) / rtts.length : 0;

  let jitterSum = 0;
  for (let i = 1; i < rtts.length; i += 1) {
    jitterSum += Math.abs(rtts[i] - rtts[i - 1]);
  }
  const jitter = rtts.length > 1 ? jitterSum / (rtts.length - 1) : 0;

  const loss = count > 0 ? (lost / count) * 100 : 0;

  return { avg, jitter, loss, samples: rtts.length };
}
