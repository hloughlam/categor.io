import { useEffect, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, View, type ImageStyle } from 'react-native';

import { colors } from '@/theme';

export type ForestScene = 'home' | 'grove' | 'play' | 'finale';

const art = {
  home: require('../../assets/forest/night-glade.jpg'),
  grove: require('../../assets/forest/night-glade.jpg'),
  play: require('../../assets/forest/night-glade.jpg'),
  finale: require('../../assets/forest/night-glade.jpg'),
};

const overlay = {
  home: 'rgba(4, 12, 20, 0.10)',
  grove: 'rgba(4, 12, 20, 0.16)',
  play: 'rgba(4, 10, 18, 0.12)',
  finale: 'rgba(4, 12, 20, 0.14)',
};

const fireflies = [
  { left: '4%', top: '28%', delay: 0, size: 3 },
  { left: '7%', top: '48%', delay: 700, size: 2 },
  { left: '5%', top: '72%', delay: 1400, size: 2 },
  { left: '95%', top: '26%', delay: 400, size: 3 },
  { left: '93%', top: '46%', delay: 1100, size: 2 },
  { left: '96%', top: '70%', delay: 200, size: 2 },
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
  const [opacity] = useState(() => new Animated.Value(0.15));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 1600,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(opacity, {
          toValue: 0.12,
          duration: 1800,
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
  return (
    <View pointerEvents="none" style={styles.root}>
      <Image
        source={art[scene]}
        resizeMode="cover"
        style={[styles.image, Platform.OS === 'web' ? pixelated : undefined]}
      />
      <View style={[styles.wash, { backgroundColor: overlay[scene] }]} />
      {fireflies.map((fly) => (
        <Firefly key={`${fly.left}-${fly.top}`} {...fly} />
      ))}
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
    backgroundColor: '#07141C',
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
  firefly: {
    position: 'absolute',
    backgroundColor: colors.gold,
  },
});
