import { useEffect, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, View, type ImageStyle } from 'react-native';

import { colors } from '@/theme';

export type ForestScene = 'home' | 'grove' | 'play' | 'finale';

const art = {
  home: require('../../assets/forest/clearing.jpg'),
  grove: require('../../assets/forest/grove.jpg'),
  play: require('../../assets/forest/clearing.jpg'),
  finale: require('../../assets/forest/clearing.jpg'),
};

const overlay = {
  home: 'rgba(8, 18, 14, 0.32)',
  grove: 'rgba(8, 18, 14, 0.44)',
  play: 'rgba(8, 18, 14, 0.28)',
  finale: 'rgba(10, 18, 12, 0.32)',
};

const sparkles: Record<ForestScene, boolean> = {
  home: true,
  grove: false,
  play: false,
  finale: true,
};

const fireflies = [
  { left: '10%', top: '24%', delay: 0, size: 3 },
  { left: '18%', top: '70%', delay: 400, size: 2 },
  { left: '82%', top: '20%', delay: 800, size: 3 },
  { left: '88%', top: '62%', delay: 200, size: 2 },
  { left: '8%', top: '48%', delay: 1100, size: 3 },
] as const;

function Firefly({
  left,
  top,
  delay,
  size,
}: {
  left: string;
  top: string;
  delay: number;
  size: number;
}) {
  const [opacity] = useState(() => new Animated.Value(0.2));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 0.9, duration: 1400, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(opacity, { toValue: 0.12, duration: 1600, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [delay, opacity]);

  return (
    <Animated.View
      style={[
        styles.firefly,
        {
          left,
          top,
          width: size,
          height: size,
          opacity,
        },
      ]}
    />
  );
}

export function ForestBackground({ scene }: { scene: ForestScene }) {
  const glade = scene === 'play' || scene === 'finale' || scene === 'home';

  return (
    <View pointerEvents="none" style={styles.root}>
      <Image
        source={art[scene]}
        resizeMode="cover"
        style={[styles.image, Platform.OS === 'web' ? pixelated : undefined]}
      />
      <View style={[styles.wash, { backgroundColor: overlay[scene] }]} />
      {glade ? <View style={[styles.glade, scene === 'play' && styles.gladePlay]} /> : null}
      {sparkles[scene]
        ? fireflies.map((fly) => <Firefly key={`${fly.left}-${fly.top}`} {...fly} />)
        : null}
    </View>
  );
}

const pixelated = {
  imageRendering: 'pixelated',
} as ImageStyle;

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: colors.ink,
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  wash: {
    ...StyleSheet.absoluteFill,
  },
  glade: {
    position: 'absolute',
    top: '8%',
    left: '10%',
    right: '10%',
    height: '62%',
    borderRadius: 999,
    backgroundColor: 'rgba(10, 22, 16, 0.34)',
  },
  gladePlay: {
    top: '4%',
    left: '6%',
    right: '6%',
    height: '78%',
    backgroundColor: 'rgba(10, 22, 16, 0.46)',
  },
  firefly: {
    position: 'absolute',
    backgroundColor: colors.gold,
  },
});
