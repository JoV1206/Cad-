export interface PingResult {
  /** Latência média (ms). */
  avg: number;
  /** Variação média entre pings consecutivos (ms). */
  jitter: number;
  /** Perda de pacotes (%). */
  loss: number;
  /** Quantidade de respostas recebidas. */
  samples: number;
}

export interface TestResult {
  ping?: PingResult;
  downloadMbps?: number;
  uploadMbps?: number;
}

export type TestPhase = 'idle' | 'ping' | 'download' | 'upload' | 'done' | 'error';
