import { pingTest } from './pingTest';
import { downloadTest, uploadTest } from './speedTest';
import type { TestResult } from './types';

export interface TestCallbacks {
  onPhase: (phase: 'ping' | 'download' | 'upload' | 'done') => void;
  onLive: (mbps: number) => void;
  onPingProgress: (done: number, total: number) => void;
  onPartial: (partial: Partial<TestResult>) => void;
}

/** Orquestra o teste completo: ping → download → upload, com progresso. */
export async function runConnectionTest(cb: TestCallbacks): Promise<TestResult> {
  const result: TestResult = {};

  cb.onPhase('ping');
  result.ping = await pingTest('8.8.8.8', 15, cb.onPingProgress);
  cb.onPartial({ ping: result.ping });

  cb.onPhase('download');
  cb.onLive(0);
  result.downloadMbps = await downloadTest(25_000_000, cb.onLive);
  cb.onPartial({ downloadMbps: result.downloadMbps });

  cb.onPhase('upload');
  cb.onLive(0);
  result.uploadMbps = await uploadTest(5_000_000, cb.onLive);
  cb.onPartial({ uploadMbps: result.uploadMbps });

  cb.onPhase('done');
  return result;
}
