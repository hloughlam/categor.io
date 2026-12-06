import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';

import { colors, fonts } from '@/theme';

export function ScorePop({ points, token }: { points: number; token: number }) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(12));

  useEffect(() => {
    opacity.setValue(1);
    translateY.setValue(12);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 1400,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: -26,
        duration: 1400,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [opacity, token, translateY]);

  return (
    <Animated.Text
      style={[
        styles.pop,
        points >= 2 && styles.unique,
        points === 1 && styles.shared,
        points <= 0 && styles.zero,
        { opacity, transform: [{ translateY }] },
      ]}>
      {points > 0 ? `+${points}` : '0'}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  pop: {
    position: 'absolute',
    top: -8,
    left: 8,
    fontFamily: fonts.display,
    fontSize: 22,
    textShadowColor: 'rgba(8, 18, 14, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  unique: {
    color: colors.gold,
  },
  shared: {
    color: colors.mint,
  },
  zero: {
    color: colors.creamMuted,
  },
});
