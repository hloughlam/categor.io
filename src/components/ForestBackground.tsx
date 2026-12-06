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
  home: 'rgba(8, 18, 14, 0.38)',
  grove: 'rgba(8, 18, 14, 0.48)',
  play: 'rgba(6, 14, 11, 0.42)',
  finale: 'rgba(8, 16, 12, 0.4)',
};

const sparkles: Record<ForestScene, boolean> = {
  home: true,
  grove: false,
  play: true,
  finale: true,
};

const fireflies = [
  { left: '8%', top: '22%', delay: 0, size: 3 },
  { left: '12%', top: '70%', delay: 400, size: 2 },
  { left: '86%', top: '18%', delay: 800, size: 3 },
  { left: '90%', top: '64%', delay: 200, size: 2 },
  { left: '6%', top: '48%', delay: 1100, size: 3 },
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
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 1400,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(opacity, {
          toValue: 0.12,
          duration: 1600,
          useNativeDriver: Platform.OS !== 'web',
        }),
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
  const focused = scene === 'play' || scene === 'finale';

  return (
    <View pointerEvents="none" style={styles.root}>
      <Image
        source={art[scene]}
        resizeMode="cover"
        style={[styles.image, Platform.OS === 'web' ? pixelated : undefined]}
      />
      <View style={[styles.wash, { backgroundColor: overlay[scene] }]} />
      {focused ? <View style={styles.stageDim} /> : null}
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
  stageDim: {
    position: 'absolute',
    top: '3%',
    left: '4%',
    right: '4%',
    bottom: '3%',
    borderRadius: 16,
    backgroundColor: 'rgba(6, 14, 11, 0.58)',
  },
  firefly: {
    position: 'absolute',
    backgroundColor: colors.gold,
  },
});
