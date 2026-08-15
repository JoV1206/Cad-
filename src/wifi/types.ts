export interface WifiNetwork {
  /** Nome da rede. Vazio quando oculta. */
  ssid: string;
  bssid: string;
  /** Sinal em dBm (ex.: -55 é forte, -85 é fraco). */
  rssi: number;
  /** Frequência em MHz. */
  frequency: number;
  channel: number;
  band: string;
  security: string;
  /** É a rede à qual este aparelho está conectado. */
  current: boolean;
  hidden: boolean;
}
