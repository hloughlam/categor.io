import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import type { Player, ScoreReason } from '@/game/types';
import { colors, fonts, motion, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';

export type SpotlightRow = {
  text: string;
  points: number;
  reason: ScoreReason;
  confirmed?: boolean;
};

const classification: Record<
  ScoreReason,
  { label: string; points: string; color: string; fill: string }
> = {
  unique: { label: 'UNIQUE', points: '+2', color: colors.gold, fill: 'rgba(212, 180, 90, 0.14)' },
  shared: { label: 'MATCH', points: '+1', color: colors.mint, fill: 'rgba(111, 191, 144, 0.12)' },
  empty: { label: 'BLANK', points: '0', color: colors.creamMuted, fill: 'rgba(8, 18, 14, 0.35)' },
  invalid: { label: 'INVALID', points: '0', color: colors.coral, fill: 'rgba(212, 115, 58, 0.12)' },
};

function AnswerTile({
  player,
  row,
  visible,
  classified,
}: {
  player: Player;
  row: SpotlightRow;
  visible: boolean;
  classified: boolean;
}) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(18));
  const [stamp] = useState(() => new Animated.Value(0.6));
  const [stampOpacity] = useState(() => new Animated.Value(0));
  const mark = classification[row.reason];

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      translateY.setValue(18);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.enter,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: motion.enter,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [opacity, translateY, visible]);

  useEffect(() => {
    if (!classified) {
      stamp.setValue(0.6);
      stampOpacity.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.spring(stamp, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(stampOpacity, {
        toValue: 1,
        duration: motion.stamp,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [classified, stamp, stampOpacity]);

  return (
    <Animated.View
      style={[
        styles.tile,
        classified && { backgroundColor: mark.fill },
        { opacity, transform: [{ translateY }] },
      ]}>
      <View style={[styles.pip, { backgroundColor: player.color }]} />
      <View style={styles.body}>
        <View style={styles.who}>
          <Avatar player={player} size={36} highlighted={player.isYou} />
          <AppText style={styles.whoName} numberOfLines={1}>
            {player.name}
          </AppText>
        </View>
        <AppText style={styles.answer}>{row.text.trim() || '—'}</AppText>
        {classified ? (
          <>
            <Animated.View
              style={[
                styles.stamp,
                { backgroundColor: mark.color, opacity: stampOpacity, transform: [{ scale: stamp }] },
              ]}>
              <AppText variant="stamp" style={styles.stampLabel}>
                {mark.label} {mark.points}
              </AppText>
            </Animated.View>
            {row.confirmed ? (
              <AppText variant="caption" style={styles.found}>
                Found
              </AppText>
            ) : null}
          </>
        ) : null}
      </View>
    </Animated.View>
  );
}

export function SpotlightAnswers({
  players,
  rows,
  visible,
  classified,
  columns,
}: {
  players: Player[];
  rows: Record<string, SpotlightRow>;
  visible: boolean;
  classified: boolean;
  columns: number;
}) {
  return (
    <View style={styles.grid}>
      {players.map((player) => {
        const row = rows[player.id];
        if (!row) return null;
        return (
          <View key={player.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <AnswerTile player={player} row={row} visible={visible} classified={classified} />
          </View>
        );
      })}
    </View>
  );
}

export function revealColumns(width: number, playerCount: number) {
  if (width < 560) return 1;
  if (playerCount <= 4) return 2;
  if (width < 900) return 2;
  if (playerCount <= 6) return 3;
  return 4;
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  cell: {
    padding: 8,
  },
  tile: {
    minHeight: 148,
    flexDirection: 'row',
    backgroundColor: colors.hud,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  pip: {
    width: 5,
  },
  body: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  who: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  whoName: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.cream,
  },
  answer: {
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.cream,
  },
  stamp: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    marginTop: 'auto',
  },
  stampLabel: {
    color: colors.ink,
  },
  found: {
    color: colors.mint,
    fontFamily: fonts.medium,
  },
});
