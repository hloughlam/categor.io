import { type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import type { Player, ScoreReason } from '@/game/types';
import { colors, fonts } from '@/theme';

import { AnswerCard } from './AnswerCard';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { ScorePop } from './ScorePop';

export type RingAnswer = {
  text: string;
  visible: boolean;
  points?: number;
  reason?: ScoreReason;
};

type PlayerRingProps = {
  players: Player[];
  width?: number;
  height?: number;
  size?: number;
  avatarSize?: number;
  center: ReactNode;
  scores?: Record<string, number>;
  answers?: Record<string, RingAnswer>;
  pops?: Record<string, { points: number; token: number }>;
  scored?: boolean;
};

export function PlayerRing({
  players,
  width,
  height,
  size = 320,
  avatarSize = 48,
  center,
  scores,
  answers,
  pops,
  scored = false,
}: PlayerRingProps) {
  const boardWidth = width ?? size;
  const boardHeight = height ?? Math.round(size * 0.72);
  const itemWidth = Math.round(
    Math.min(220, Math.max(124, (boardWidth / Math.max(players.length, 4)) * 1.35)),
  );
  const overflowTop = Math.round(avatarSize * 0.7);
  const overflow = 24 + (scores ? 36 : 10) + (answers ? 96 : 24);
  const tableWidth = boardWidth * 0.78;
  const tableHeight = boardHeight * 0.7;
  const rx = tableWidth / 2 + avatarSize * 0.18;
  const ry = tableHeight / 2 + avatarSize * 0.08;
  const ovalRadius = Platform.OS === 'web' ? '50%' : tableHeight;

  return (
    <View style={[styles.board, { width: boardWidth, paddingTop: overflowTop, paddingBottom: overflow }]}>
      <View style={[styles.ring, { width: boardWidth, height: boardHeight }]}>
        <View
          style={[
            styles.table,
            {
              width: tableWidth,
              height: tableHeight,
              borderRadius: ovalRadius as never,
            },
          ]}>
          <View style={[styles.tableInner, { borderRadius: ovalRadius as never }]} />
        </View>
        <View style={styles.center}>{center}</View>
        {players.map((player, index) => {
          const angle = (index / players.length) * Math.PI * 2 - Math.PI / 2;
          const depth = (Math.sin(angle) + 1) / 2;
          const scale = 0.88 + depth * 0.18;
          const seatSize = Math.round(avatarSize * scale);
          const left = boardWidth / 2 + rx * Math.cos(angle) - itemWidth / 2;
          const top = boardHeight / 2 + ry * Math.sin(angle) - seatSize / 2;
          const answer = answers?.[player.id];
          const pop = pops?.[player.id];
          const answerAbove = depth < 0.38;

          const answerCard = answer ? (
            <AnswerCard
              text={answer.text}
              visible={answer.visible}
              points={answer.points}
              reason={answer.reason}
              scored={scored}
              maxWidth={itemWidth}
            />
          ) : null;

          return (
            <View
              key={player.id}
              style={[
                styles.seat,
                {
                  left,
                  top: answerAbove ? top - 72 : top,
                  width: itemWidth,
                  zIndex: Math.round(depth * 20) + 2,
                },
              ]}>
              {answerAbove ? answerCard : null}
              <View style={styles.avatarWrap}>
                <Avatar player={player} size={seatSize} highlighted={player.isYou} />
                {pop ? <ScorePop points={pop.points} token={pop.token} /> : null}
              </View>
              <AppText numberOfLines={1} style={[styles.name, { fontSize: 12 + Math.round(scale * 3) }]}>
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
              {answerAbove ? null : answerCard}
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
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: colors.barkDeep,
    backgroundColor: '#6B4424',
  },
  tableInner: {
    position: 'absolute',
    top: 7,
    right: 7,
    bottom: 7,
    left: 7,
    backgroundColor: 'rgba(28, 18, 10, 0.45)',
    borderWidth: 2,
    borderColor: 'rgba(230, 193, 90, 0.35)',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 12,
  },
  seat: {
    position: 'absolute',
    alignItems: 'center',
  },
  avatarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.semibold,
    color: colors.cream,
    textAlign: 'center',
    marginTop: 2,
    textShadowColor: 'rgba(8, 18, 14, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  host: {
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.gold,
    lineHeight: 13,
  },
  score: {
    fontSize: 22,
    color: colors.cream,
  },
});
