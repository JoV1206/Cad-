import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useTheme } from '@/ui/theme';

const R = 92; // raio
const CW = 2 * R; // lado do container de rotação
const GW = 220; // largura do medidor
const TICKS = 25;

interface Props {
  value: number; // Mbps
  max?: number;
  color: string;
}

/**
 * Velocímetro (medidor de ponteiro) feito com Views puras + Animated —
 * sem SVG, então funciona por hot-reload. Escala raiz-quadrada para dar
 * boa leitura tanto em conexões lentas quanto rápidas.
 */
export function Speedometer({ value, max = 250, color }: Props) {
  const t = useTheme();
  const anim = useRef(new Animated.Value(0)).current;
  const norm = Math.sqrt(Math.max(0, Math.min(1, value / max)));

  useEffect(() => {
    Animated.timing(anim, {
      toValue: norm,
      duration: 350,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [norm, anim]);

  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '90deg'] });

  return (
    <View style={styles.wrap}>
      {Array.from({ length: TICKS }).map((_, i) => {
        const frac = i / (TICKS - 1);
        const angle = -90 + frac * 180;
        const lit = frac <= norm + 0.001;
        return (
          <View
            key={i}
            pointerEvents="none"
            style={[styles.container, { transform: [{ rotate: `${angle}deg` }] }]}
          >
            <View
              style={{
                width: 3,
                height: lit ? 15 : 10,
                borderRadius: 2,
                backgroundColor: lit ? color : t.colors.border,
              }}
            />
          </View>
        );
      })}

      <Animated.View pointerEvents="none" style={[styles.container, { transform: [{ rotate }] }]}>
        <View style={[styles.needle, { backgroundColor: color }]} />
      </Animated.View>

      <View style={[styles.hub, { backgroundColor: color, borderColor: t.colors.background }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: GW, height: R + 16, overflow: 'hidden', alignSelf: 'center' },
  container: {
    position: 'absolute',
    width: CW,
    height: CW,
    left: (GW - CW) / 2,
    top: 0,
    alignItems: 'center',
  },
  needle: { width: 4, height: R - 8, borderRadius: 3, marginTop: 6 },
  hub: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    left: GW / 2 - 9,
    top: R - 9,
  },
});
