import { Platform, useColorScheme } from 'react-native';

/**
 * Design system enxuto do "Cadê?".
 * Minimalista, com suporte automático a tema claro/escuro.
 * Fonte única de verdade para cores, espaçamentos, raios e tipografia.
 */
export const colors = {
  light: {
    background: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF1F5',
    text: '#0B1220',
    textMuted: '#5B6472',
    border: '#E4E8ED',
    primary: '#2563EB',
    primaryText: '#FFFFFF',
    online: '#16A34A',
    offline: '#9AA3AF',
    danger: '#DC2626',
    warning: '#D97706',
  },
  dark: {
    background: '#0B0F14',
    surface: '#141A21',
    surfaceAlt: '#1B222B',
    text: '#F2F5F8',
    textMuted: '#93A0AE',
    border: '#232B34',
    primary: '#3B82F6',
    primaryText: '#FFFFFF',
    online: '#22C55E',
    offline: '#6B7280',
    danger: '#EF4444',
    warning: '#F59E0B',
  },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;

export const typography = {
  title: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.5 },
  heading: { fontSize: 20, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '600' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  mono: { fontSize: 15, fontFamily: Platform.select({ ios: 'Courier', android: 'monospace', default: undefined }) },
} as const;

export type ThemeColors = typeof colors.light;

export interface Theme {
  colors: ThemeColors;
  scheme: 'light' | 'dark';
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export function useTheme(): Theme {
  const scheme: 'light' | 'dark' = useColorScheme() === 'dark' ? 'dark' : 'light';
  return {
    colors: scheme === 'dark' ? colors.dark : colors.light,
    scheme,
    spacing,
    radius,
    typography,
  };
}
