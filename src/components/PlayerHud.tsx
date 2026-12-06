import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import type { Player } from '@/game/types';
import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { ScorePop } from './ScorePop';

type PlayerHudProps = {
  players: Player[];
  scores?: Record<string, number>;
  progress?: Record<string, number>;
  totalCategories?: number;
  pops?: Record<string, { points: number; token: number }>;
  compact?: boolean;
};

function ProgressDots({ filled, total }: { filled: number; total: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[styles.dot, index < filled && styles.dotOn]} />
      ))}
    </View>
  );
}

function HudScore({ value }: { value: number }) {
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    scale.setValue(1.22);
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 140,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [scale, value]);

  return (
    <Animated.Text style={[styles.score, { transform: [{ scale }] }]}>{value}</Animated.Text>
  );
}

function podWidth(count: number, compact?: boolean) {
  if (compact) return '48%';
  if (count <= 4) return '24%';
  if (count <= 6) return '16%';
  return '12%';
}

export function PlayerHud({
  players,
  scores,
  progress,
  totalCategories = 0,
  pops,
  compact,
}: PlayerHudProps) {
  const avatarSize = compact ? 32 : 40;
  const width = podWidth(players.length, compact);

  return (
    <View style={styles.row}>
      {players.map((player) => {
        const pop = pops?.[player.id];
        const filled = progress?.[player.id] ?? 0;

        return (
          <View
            key={player.id}
            style={[
              styles.pod,
              { maxWidth: width, flexBasis: players.length >= 7 && !compact ? 0 : compact ? 96 : 140 },
              player.isYou && styles.podYou,
              compact && styles.podCompact,
            ]}>
            <View style={styles.avatarWrap}>
              <Avatar player={player} size={avatarSize} highlighted={player.isYou} />
              {pop ? <ScorePop points={pop.points} token={pop.token} /> : null}
            </View>
            <View style={styles.meta}>
              <AppText numberOfLines={1} style={styles.name}>
                {player.name}
                {player.isYou && !compact && players.length <= 6 ? ' · you' : ''}
              </AppText>
              {scores ? (
                <HudScore value={scores[player.id] ?? 0} />
              ) : player.isHost ? (
                <AppText style={styles.role}>Host</AppText>
              ) : (
                <AppText style={styles.role}>Player</AppText>
              )}
              {totalCategories > 0 ? <ProgressDots filled={filled} total={totalCategories} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    width: '100%',
  },
  pod: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 120,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.hud,
    borderWidth: 3,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  podCompact: {
    flexBasis: 108,
    minWidth: 96,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  podYou: {
    borderColor: colors.gold,
  },
  avatarWrap: {
    position: 'relative',
  },
  meta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.cream,
  },
  role: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.creamMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  score: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 22,
    color: colors.cream,
  },
  dots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    marginTop: 2,
  },
  dot: {
    width: 7,
    height: 7,
    backgroundColor: colors.inkSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dotOn: {
    backgroundColor: colors.gold,
    borderColor: colors.goldDeep,
  },
});
