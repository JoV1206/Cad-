import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'cade.customNames.v1';

/**
 * Nomes personalizados dos aparelhos, salvos localmente.
 * Chave = IP (não temos MAC de forma confiável no Android 10+).
 */
interface NamesStore {
  names: Record<string, string>;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setName: (ip: string, name: string) => void;
  clearName: (ip: string) => void;
}

function persist(names: Record<string, string>): void {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(names)).catch(() => {
    // falha de escrita não deve quebrar o app
  });
}

export const useNamesStore = create<NamesStore>((set, get) => ({
  names: {},
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const names = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      set({ names, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  setName: (ip, name) => {
    const trimmed = name.trim();
    const names = { ...get().names };
    if (trimmed) names[ip] = trimmed;
    else delete names[ip];
    set({ names });
    persist(names);
  },

  clearName: (ip) => {
    const names = { ...get().names };
    delete names[ip];
    set({ names });
    persist(names);
  },
}));
