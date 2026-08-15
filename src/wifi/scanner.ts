import { PermissionsAndroid, Platform } from 'react-native';
import WifiScan from '../../modules/wifiscan';
import type { WifiNetwork } from './types';
import { band, frequencyToChannel, securityLabel } from './utils';

/** Pede a permissão de localização (exigida pelo Android para ver redes Wi-Fi). */
export async function ensureWifiPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Permissão de localização',
        message:
          'O Android exige permissão de localização para listar as redes Wi-Fi ao redor. Nenhuma localização é coletada pelo app.',
        buttonPositive: 'Permitir',
        buttonNegative: 'Agora não',
      },
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}

export async function isWifiEnabled(): Promise<boolean> {
  try {
    return await WifiScan.isWifiEnabled();
  } catch {
    return false;
  }
}

export async function isLocationEnabled(): Promise<boolean> {
  try {
    return await WifiScan.isLocationEnabled();
  } catch {
    return false;
  }
}

/** Varre as redes ao redor e enriquece (canal, banda, segurança). Ordena por sinal. */
export async function scanWifi(): Promise<WifiNetwork[]> {
  const raw = await WifiScan.scan();
  return raw
    .map((n): WifiNetwork => {
      const ssid = (n.ssid ?? '').replace(/^"|"$/g, '');
      return {
        ssid,
        bssid: n.bssid ?? '',
        rssi: n.rssi,
        frequency: n.frequency,
        channel: frequencyToChannel(n.frequency),
        band: band(n.frequency),
        security: securityLabel(n.capabilities ?? ''),
        current: !!n.current,
        hidden: ssid.length === 0,
      };
    })
    .sort((a, b) => b.rssi - a.rssi);
}
