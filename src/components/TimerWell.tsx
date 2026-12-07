import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { AppText } from './AppText';
import { LetterTile } from './LetterTile';

const TICKS = 24;

type TimerWellProps = {
  letter: string;
  progress: number;
  clock: string;
  hot?: boolean;
  letterSize?: number;
  caption?: string;
};

export function TimerWell({
  letter,
  progress,
  clock,
  hot,
  letterSize = 112,
  caption,
}: TimerWellProps) {
  const [pulse] = useState(() => new Animated.Value(1));
  const [appear] = useState(() => new Animated.Value(0.82));
  const [opacity] = useState(() => new Animated.Value(0));
  const size = letterSize + 72;
  const filled = Math.max(0, Math.min(TICKS, Math.round(progress * TICKS)));

  useEffect(() => {
    opacity.setValue(0);
    appear.setValue(0.82);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(appear, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [appear, letter, opacity]);

  useEffect(() => {
    if (!hot) {
      pulse.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 280,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 280,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hot, pulse]);

  return (
    <View style={styles.wrap}>
      <View style={[styles.halo, { width: size + 28, height: size + 28, borderRadius: (size + 28) / 2 }]}>
        <View style={[styles.well, { width: size, height: size }]}>
          {Array.from({ length: TICKS }, (_, index) => {
            const angle = (index / TICKS) * 360 - 90;
            const radius = size / 2 - 10;
            const radians = (angle * Math.PI) / 180;
            const left = size / 2 + radius * Math.cos(radians) - 2;
            const top = size / 2 + radius * Math.sin(radians) - 7;
            const on = index < filled;

            return (
              <View
                key={index}
                style={[
                  styles.tick,
                  {
                    left,
                    top,
                    backgroundColor: on ? (hot ? colors.coral : colors.gold) : colors.inkSoft,
                    transform: [{ rotate: `${angle + 90}deg` }],
                  },
                ]}
              />
            );
          })}
          <Animated.View style={[styles.inner, { opacity, transform: [{ scale: appear }] }]}>
            <LetterTile letter={letter} size={letterSize} />
          </Animated.View>
        </View>
      </View>
      <Animated.View style={[styles.clockWrap, { transform: [{ scale: pulse }] }]}>
        <AppText style={[styles.clock, hot && styles.clockHot]}>{clock}</AppText>
        {caption ? <AppText variant="label" style={styles.caption}>{caption}</AppText> : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 10,
  },
  halo: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212, 180, 90, 0.08)',
  },
  well: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    position: 'absolute',
    width: 4,
    height: 14,
    borderRadius: 1,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockWrap: {
    alignItems: 'center',
    gap: 4,
  },
  clock: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
    color: colors.cream,
  },
  clockHot: {
    color: colors.coral,
  },
  caption: {
    color: colors.sage,
  },
});
