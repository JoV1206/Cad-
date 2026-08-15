/**
 * Modelo de dados da descoberta de rede.
 * Campos opcionais (?) refletem a REALIDADE nativa: nem sempre o Android
 * permite obtê-los. A UI mostra "não disponível" quando faltarem — nunca
 * inventamos dados.
 */
export type DeviceStatus = 'online' | 'offline';

export interface NetworkDevice {
  /** Endereço IP na rede local. Sempre disponível. */
  ip: string;
  /** Presença detectada na varredura. */
  status: DeviceStatus;
  /** Nome do host, quando o aparelho se anuncia (mDNS/DNS reverso). */
  hostname?: string;
  /** Endereço MAC — raro no Android 10+ (tabela ARP restrita). */
  mac?: string;
  /** Fabricante derivado do MAC (OUI). Só existe se houver MAC. */
  vendor?: string;
  /** Portas TCP abertas relevantes encontradas na varredura. */
  openPorts?: number[];
  /** É o roteador/gateway da rede. */
  isGateway?: boolean;
  /** É este próprio aparelho. */
  isSelf?: boolean;
  /** Momento da última detecção (epoch ms). */
  lastSeen: number;
}

export interface ScanProgress {
  scanned: number;
  total: number;
  found: number;
}

export type ScanState = 'idle' | 'scanning' | 'done' | 'error';
