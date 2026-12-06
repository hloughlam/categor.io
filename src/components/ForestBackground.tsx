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
  home: 'rgba(4, 12, 9, 0.12)',
  grove: 'rgba(4, 12, 9, 0.18)',
  play: 'rgba(4, 10, 8, 0.10)',
  finale: 'rgba(4, 12, 9, 0.14)',
};

const artOffset: Record<ForestScene, number> = {
  home: 0,
  grove: 36,
  play: 36,
  finale: 28,
};

const sparkles: Record<ForestScene, boolean> = {
  home: true,
  grove: false,
  play: true,
  finale: true,
};

const fireflies = [
  { left: '7%', top: '28%', delay: 0, size: 3 },
  { left: '11%', top: '72%', delay: 500, size: 2 },
  { left: '93%', top: '48%', delay: 900, size: 3 },
  { left: '91%', top: '66%', delay: 200, size: 2 },
] as const;

const skyStars = [
  { left: '8%', top: 8, size: 1 },
  { left: '18%', top: 20, size: 2 },
  { left: '34%', top: 11, size: 1 },
  { left: '52%', top: 16, size: 1 },
  { left: '67%', top: 7, size: 2 },
  { left: '81%', top: 18, size: 1 },
  { left: '94%', top: 10, size: 1 },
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
          toValue: 0.85,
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
  return (
    <View pointerEvents="none" style={styles.root}>
      <Image
        source={art[scene]}
        resizeMode="cover"
        style={[
          styles.image,
          { top: artOffset[scene] },
          Platform.OS === 'web' ? pixelated : undefined,
        ]}
      />
      {artOffset[scene] > 0
        ? skyStars.map((star) => (
            <View
              key={`${star.left}-${star.top}`}
              style={[
                styles.star,
                { left: star.left, top: star.top, width: star.size, height: star.size },
              ]}
            />
          ))
        : null}
      <View style={[styles.wash, { backgroundColor: overlay[scene] }]} />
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
    backgroundColor: '#0A1730',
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
  star: {
    position: 'absolute',
    backgroundColor: colors.cream,
    opacity: 0.55,
  },
});
