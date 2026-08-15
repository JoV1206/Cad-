import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/ui/theme';
import { useNamesStore } from '@/store/useNamesStore';

export default function RootLayout() {
  const t = useTheme();
  const hydrateNames = useNamesStore((s) => s.hydrate);

  // Carrega os nomes salvos ao iniciar o app.
  useEffect(() => {
    hydrateNames();
  }, [hydrateNames]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: t.colors.background },
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
