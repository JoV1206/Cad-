import { create } from 'zustand';
import type { NetworkDevice, ScanProgress, ScanState } from '@/network/types';

/**
 * Estado global da descoberta de dispositivos.
 * Mantido minúsculo e direto com Zustand — sem boilerplate.
 */
interface DeviceStore {
  devices: NetworkDevice[];
  scanState: ScanState;
  progress: ScanProgress;
  error?: string;

  setDevices: (devices: NetworkDevice[]) => void;
  upsertDevice: (device: NetworkDevice) => void;
  setScanState: (scanState: ScanState) => void;
  setProgress: (progress: ScanProgress) => void;
  setError: (error?: string) => void;
  reset: () => void;
}

const initialProgress: ScanProgress = { scanned: 0, total: 0, found: 0 };

export const useDeviceStore = create<DeviceStore>((set) => ({
  devices: [],
  scanState: 'idle',
  progress: initialProgress,
  error: undefined,

  setDevices: (devices) => set({ devices }),

  upsertDevice: (device) =>
    set((state) => {
      const index = state.devices.findIndex((d) => d.ip === device.ip);
      if (index === -1) {
        return { devices: [...state.devices, device] };
      }
      const next = state.devices.slice();
      next[index] = { ...next[index], ...device };
      return { devices: next };
    }),

  setScanState: (scanState) => set({ scanState }),
  setProgress: (progress) => set({ progress }),
  setError: (error) => set({ error }),
  reset: () => set({ devices: [], scanState: 'idle', progress: initialProgress, error: undefined }),
}));

/** Seletor auxiliar: recupera um dispositivo pelo IP (usado na tela de detalhe). */
export function useDeviceByIp(ip?: string): NetworkDevice | undefined {
  return useDeviceStore((s) => s.devices.find((d) => d.ip === ip));
}
