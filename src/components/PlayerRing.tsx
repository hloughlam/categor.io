import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Player } from '@/game/types';
import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { ScorePop } from './ScorePop';

export type RingAnswer = {
  text: string;
  visible: boolean;
  points?: number;
};

type PlayerRingProps = {
  players: Player[];
  size: number;
  avatarSize?: number;
  center: ReactNode;
  scores?: Record<string, number>;
  answers?: Record<string, RingAnswer>;
  pops?: Record<string, { points: number; token: number }>;
};

export function PlayerRing({
  players,
  size,
  avatarSize = 48,
  center,
  scores,
  answers,
  pops,
}: PlayerRingProps) {
  const itemWidth = 96;
  const showAnswers = Boolean(answers);
  const radius = size / 2 - avatarSize / 2 - (showAnswers ? 28 : 18);
  const overflow = 18 + (scores ? 28 : 0) + (showAnswers ? 44 : 16);

  return (
    <View style={[styles.board, { width: size, paddingBottom: overflow }]}>
      <View style={[styles.ring, { width: size, height: size }]}>
        <View style={[styles.table, { width: size * 0.62, height: size * 0.62, borderRadius: size }]} />
        <View style={styles.center}>{center}</View>
        {players.map((player, index) => {
          const angle = (index / players.length) * Math.PI * 2 - Math.PI / 2;
          const left = size / 2 + radius * Math.cos(angle) - itemWidth / 2;
          const top = size / 2 + radius * Math.sin(angle) - avatarSize / 2;
          const answer = answers?.[player.id];
          const pop = pops?.[player.id];

          return (
            <View key={player.id} style={[styles.seat, { left, top, width: itemWidth }]}>
              <View style={styles.avatarWrap}>
                <Avatar player={player} size={avatarSize} highlighted={player.isYou} />
                {pop ? <ScorePop points={pop.points} token={pop.token} /> : null}
              </View>
              <AppText numberOfLines={1} style={styles.name}>
                {player.name}
              </AppText>
              {player.isHost ? (
                <AppText style={styles.host}>Host</AppText>
              ) : player.isYou ? (
                <AppText style={styles.host}>You</AppText>
              ) : (
                <AppText style={styles.host}> </AppText>
              )}
              {scores ? (
                <AppText variant="stat" style={styles.score}>
                  {scores[player.id] ?? 0}
                </AppText>
              ) : null}
              {answer?.visible ? (
                <View style={[styles.answer, answer.points === 0 && styles.answerMuted]}>
                  <AppText numberOfLines={2} style={styles.answerText}>
                    {answer.text.trim() || '—'}
                  </AppText>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    alignSelf: 'center',
  },
  ring: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  table: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(232, 184, 74, 0.22)',
    backgroundColor: 'rgba(26, 21, 36, 0.55)',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  seat: {
    position: 'absolute',
    alignItems: 'center',
    gap: 2,
  },
  avatarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.cream,
    textAlign: 'center',
  },
  host: {
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.gold,
    lineHeight: 12,
  },
  score: {
    fontSize: 16,
    color: colors.cream,
  },
  answer: {
    marginTop: 2,
    backgroundColor: colors.inkElevated,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    minWidth: 72,
    maxWidth: 96,
  },
  answerMuted: {
    opacity: 0.65,
  },
  answerText: {
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
    color: colors.cream,
  },
});
