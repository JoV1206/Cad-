/** Converte a frequência (MHz) no número do canal Wi-Fi. */
export function frequencyToChannel(freq: number): number {
  if (freq === 2484) return 14;
  if (freq >= 2412 && freq <= 2472) return (freq - 2412) / 5 + 1;
  if (freq >= 5160 && freq <= 5885) return (freq - 5000) / 5;
  if (freq >= 5955 && freq <= 7115) return (freq - 5950) / 5; // 6 GHz
  return 0;
}

/** Banda a partir da frequência. */
export function band(freq: number): string {
  if (freq >= 2400 && freq < 2500) return '2,4 GHz';
  if (freq >= 4900 && freq < 5900) return '5 GHz';
  if (freq >= 5925) return '6 GHz';
  return '—';
}

/** Tipo de segurança a partir das "capabilities" do ScanResult. */
export function securityLabel(capabilities: string): string {
  const c = capabilities.toUpperCase();
  if (c.includes('WPA3') || c.includes('SAE')) return 'WPA3';
  if (c.includes('WPA2') || c.includes('RSN')) return 'WPA2';
  if (c.includes('WPA')) return 'WPA';
  if (c.includes('WEP')) return 'WEP';
  return 'Aberta';
}

/** Barras de sinal 0..4 a partir do RSSI (dBm). */
export function rssiToBars(rssi: number): 0 | 1 | 2 | 3 | 4 {
  if (rssi >= -55) return 4;
  if (rssi >= -66) return 3;
  if (rssi >= -77) return 2;
  if (rssi >= -86) return 1;
  return 0;
}

/** Qualidade 0..100 a partir do RSSI, para o medidor do sonar. */
export function rssiToQuality(rssi: number): number {
  const q = Math.round(2 * (rssi + 100));
  return Math.max(0, Math.min(100, q));
}
