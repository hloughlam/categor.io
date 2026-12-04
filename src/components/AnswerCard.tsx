import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';

import type { ScoreReason } from '@/game/types';
import { colors, fonts, radius, spacing } from '@/theme';

const reasonCopy: Record<ScoreReason, string> = {
  unique: 'Unique · +2',
  shared: 'Match · +1',
  empty: 'Blank · 0',
  invalid: 'Off-letter · 0',
};

type AnswerCardProps = {
  text: string;
  visible: boolean;
  points?: number;
  reason?: ScoreReason;
  scored?: boolean;
  maxWidth: number;
};

export function AnswerCard({ text, visible, points, reason, scored, maxWidth }: AnswerCardProps) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(12));

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      translateY.setValue(12);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 320, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(translateY, { toValue: 0, duration: 320, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, [opacity, translateY, visible]);

  if (!visible) return null;

  const muted = scored && points === 0;

  return (
    <Animated.View
      style={[
        styles.card,
        muted && styles.muted,
        { maxWidth, opacity, transform: [{ translateY }] },
      ]}>
      <Animated.Text style={styles.text} numberOfLines={3}>
        {text.trim() || '—'}
      </Animated.Text>
      {scored && reason ? <Animated.Text style={styles.reason}>{reasonCopy[reason]}</Animated.Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 6,
    marginBottom: 4,
    backgroundColor: colors.panel,
    borderColor: colors.goldDeep,
    borderWidth: 3,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 132,
    alignItems: 'center',
  },
  muted: {
    borderColor: colors.bark,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.cream,
  },
  reason: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    letterSpacing: 0.3,
    color: colors.gold,
    textAlign: 'center',
  },
});
