import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';

import { colors, fonts } from '@/theme';

export function ScorePop({ points, token }: { points: number; token: number }) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(10));

  useEffect(() => {
    if (points <= 0) return;
    opacity.setValue(1);
    translateY.setValue(8);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 900, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(translateY, { toValue: -22, duration: 900, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, [opacity, points, token, translateY]);

  if (points <= 0) return null;

  return (
    <Animated.Text
      style={[
        styles.pop,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}>
      +{points}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  pop: {
    position: 'absolute',
    top: -6,
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.gold,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
