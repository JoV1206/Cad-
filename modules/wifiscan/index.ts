import { requireNativeModule } from 'expo-modules-core';

export interface RawWifiNetwork {
  ssid: string;
  bssid: string;
  rssi: number;
  frequency: number;
  capabilities: string;
  current: boolean;
}

export interface CurrentSignal {
  ssid: string;
  bssid: string;
  rssi: number;
  frequency: number;
  linkSpeed: number;
}

interface WifiScanNativeModule {
  isWifiEnabled(): Promise<boolean>;
  isLocationEnabled(): Promise<boolean>;
  scan(): Promise<RawWifiNetwork[]>;
  currentSignal(): Promise<CurrentSignal | null>;
}

const WifiScan = requireNativeModule<WifiScanNativeModule>('WifiScan');

export default WifiScan;
