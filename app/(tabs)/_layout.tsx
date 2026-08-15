import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useTheme } from '@/ui/theme';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.colors.primary,
        tabBarInactiveTintColor: t.colors.textMuted,
        tabBarStyle: {
          backgroundColor: t.colors.surface,
          borderTopColor: t.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dispositivos',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.6 }}>📡</Text>,
        }}
      />
      <Tabs.Screen
        name="wifi"
        options={{
          title: 'Wi-Fi',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.6 }}>📶</Text>,
        }}
      />
      <Tabs.Screen
        name="internet"
        options={{
          title: 'Internet',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.6 }}>⚡</Text>,
        }}
      />
    </Tabs>
  );
}
