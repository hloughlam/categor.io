import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import type { Player, ScoreReason } from '@/game/types';
import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';

export type SpotlightRow = {
  text: string;
  points: number;
  reason: ScoreReason;
};

const classification: Record<
  ScoreReason,
  { label: string; points: string; color: string; fill: string }
> = {
  unique: { label: 'UNIQUE', points: '+2', color: colors.gold, fill: 'rgba(230, 193, 90, 0.16)' },
  shared: { label: 'MATCH', points: '+1', color: colors.mint, fill: 'rgba(111, 207, 151, 0.14)' },
  empty: { label: 'BLANK', points: '0', color: colors.creamMuted, fill: 'rgba(12, 28, 20, 0.4)' },
  invalid: { label: 'INVALID', points: '0', color: colors.coral, fill: 'rgba(224, 122, 61, 0.12)' },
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
        duration: 380,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 380,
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
        duration: 220,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [classified, stamp, stampOpacity]);

  return (
    <Animated.View
      style={[
        styles.tile,
        classified && { borderColor: mark.color, backgroundColor: mark.fill },
        { opacity, transform: [{ translateY }] },
      ]}>
      <View style={styles.who}>
        <Avatar player={player} size={36} highlighted={player.isYou} />
        <AppText style={styles.whoName} numberOfLines={1}>
          {player.name}
        </AppText>
      </View>
      <AppText style={styles.answer}>{row.text.trim() || '—'}</AppText>
      {classified ? (
        <Animated.View
          style={[
            styles.stamp,
            { borderColor: mark.color, opacity: stampOpacity, transform: [{ scale: stamp }] },
          ]}>
          <AppText style={[styles.stampLabel, { color: mark.color }]}>{mark.label}</AppText>
          <AppText style={[styles.stampPoints, { color: mark.color }]}>{mark.points}</AppText>
        </Animated.View>
      ) : null}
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
    backgroundColor: colors.hud,
    borderWidth: 3,
    borderColor: colors.line,
    borderRadius: radius.md,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 'auto',
  },
  stampLabel: {
    fontFamily: fonts.display,
    fontSize: 16,
    letterSpacing: 1,
  },
  stampPoints: {
    fontFamily: fonts.bold,
    fontSize: 16,
  },
});
