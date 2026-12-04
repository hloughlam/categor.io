import { Redirect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Panel } from '@/components/Panel';
import { PlayerRing, type RingAnswer } from '@/components/PlayerRing';
import { RoundBanner } from '@/components/RoundBanner';
import { Screen } from '@/components/Screen';
import { conferenceTableSize } from '@/components/tableLayout';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game } from '@/game/types';
import { colors, fonts, spacing } from '@/theme';

type Stage = 'show' | 'answers' | 'read' | 'award' | 'summary';

export default function ResultsScreen() {
  const { game } = useGame();

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'reveal') return <Redirect href={hrefForPhase(game.phase)} />;
  if (!game.score) return <Redirect href="/lobby" />;

  return <RevealShow key={`${game.code}-${game.roundNumber}`} game={game} />;
}

function RevealShow({ game }: { game: Game }) {
  const { continueAfterReveal, leaveGame } = useGame();
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>('show');
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [awarded, setAwarded] = useState<Record<string, number>>({ ...game.totals });
  const [pops, setPops] = useState<Record<string, { points: number; token: number }>>({});
  const tokenRef = useRef(0);
  const awardedCategories = useRef(new Set<number>());
  const table = conferenceTableSize(width, height, 'reveal');
  const category = game.categories[index];
  const last = index >= game.categories.length - 1;
  const finalRound = game.roundNumber >= game.settings.roundCount;

  const applyCategory = useCallback((categoryIndex: number) => {
    if (awardedCategories.current.has(categoryIndex)) return;
    awardedCategories.current.add(categoryIndex);
    const categoryId = game.categories[categoryIndex]?.id;
    if (!categoryId) return;
    tokenRef.current += 1;
    const token = tokenRef.current;
    const nextPops: Record<string, { points: number; token: number }> = {};
    setAwarded((current) => {
      const next = { ...current };
      for (const player of game.players) {
        const row = game.score?.breakdown.find(
          (item) => item.categoryId === categoryId && item.playerId === player.id,
        );
        const points = row?.points ?? 0;
        next[player.id] = (next[player.id] ?? 0) + points;
        nextPops[player.id] = { points, token };
      }
      return next;
    });
    setPops(nextPops);
  }, [game]);

  const answers = useMemo(() => {
    const next: Record<string, RingAnswer> = {};
    for (const player of game.players) {
      const row = game.score?.breakdown.find(
        (item) => item.categoryId === category.id && item.playerId === player.id,
      );
      next[player.id] = {
        text: row?.answer ?? '',
        visible: Boolean(visible[player.id]),
        points: row?.points,
        reason: row?.reason,
      };
    }
    return next;
  }, [category.id, game, visible]);

  useEffect(() => {
    if (stage === 'summary' || stage === 'award') return undefined;

    if (stage === 'show') {
      const timer = setTimeout(() => setStage('answers'), 900);
      return () => clearTimeout(timer);
    }

    if (stage === 'answers') {
      const ids = game.players.map((player) => player.id);
      let cursor = 0;
      const timer = setInterval(() => {
        const id = ids[cursor];
        cursor += 1;
        if (!id) {
          clearInterval(timer);
          setStage('read');
          return;
        }
        setVisible((current) => ({ ...current, [id]: true }));
      }, 520);
      return () => clearInterval(timer);
    }

    const readTimer = setTimeout(() => {
      applyCategory(index);
      setStage('award');
    }, 2600);

    return () => clearTimeout(readTimer);
  }, [applyCategory, game.players, index, stage]);

  const skipToSummary = () => {
    for (let categoryIndex = index; categoryIndex < game.categories.length; categoryIndex += 1) {
      applyCategory(categoryIndex);
    }
    setVisible(Object.fromEntries(game.players.map((player) => [player.id, true])));
    setStage('summary');
  };

  const nextCategory = () => {
    applyCategory(index);
    if (last) {
      setVisible(Object.fromEntries(game.players.map((player) => [player.id, true])));
      setStage('summary');
      return;
    }
    setIndex((current) => current + 1);
    setVisible({});
    setPops({});
    setStage('show');
  };

  const ranked = [...game.players].sort((a, b) => (awarded[b.id] ?? 0) - (awarded[a.id] ?? 0));
  const readyToAdvance = stage === 'award' || stage === 'read';

  return (
    <Screen wide scene="play">
      <RoundBanner round={game.roundNumber} total={game.settings.roundCount} />

      <PlayerRing
        players={game.players}
        width={table.width}
        height={table.height}
        avatarSize={table.wide ? 64 : 46}
        scores={awarded}
        answers={stage === 'show' || stage === 'summary' ? undefined : answers}
        pops={pops}
        scored={stage === 'award'}
        center={
          <View style={styles.center}>
            <LetterTile letter={game.letter} size={table.wide ? 132 : 96} />
            {stage !== 'summary' ? (
              <AppText style={styles.category}>{category.label}</AppText>
            ) : (
              <AppText variant="label" style={styles.category}>
                Round {game.roundNumber} locked in
              </AppText>
            )}
          </View>
        }
      />

      {stage === 'summary' ? (
        <Panel>
          {ranked.map((player, place) => (
            <View key={player.id} style={styles.rankRow}>
              <AppText variant="stat" style={styles.place}>
                {place + 1}
              </AppText>
              <AppText style={styles.rankName} numberOfLines={1}>
                {player.name}
                {player.isYou ? ' · you' : ''}
              </AppText>
              <AppText variant="stat">{awarded[player.id] ?? 0}</AppText>
            </View>
          ))}
        </Panel>
      ) : (
        <AppText variant="caption" style={styles.hint}>
          {stage === 'show'
            ? `Category ${index + 1} of ${game.categories.length}`
            : stage === 'answers' || stage === 'read'
              ? 'Read the table. Unique is +2. Matching is +1.'
              : 'Points are locked for this category.'}
        </AppText>
      )}

      <View style={styles.actions}>
        {stage === 'summary' ? (
          <Button
            label={finalRound ? 'See the winner' : 'Next round'}
            onPress={continueAfterReveal}
          />
        ) : (
          <>
            <Button
              label={last ? 'See round scores' : 'Next category'}
              disabled={!readyToAdvance}
              onPress={nextCategory}
            />
            <Button label="Skip to summary" variant="ghost" onPress={skipToSummary} />
          </>
        )}
        <Button label="Leave table" variant="ghost" onPress={leaveGame} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: 220,
  },
  category: {
    color: colors.gold,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 22,
    lineHeight: 28,
    textShadowColor: 'rgba(8, 18, 14, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  hint: {
    textAlign: 'center',
    color: colors.creamMuted,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  place: {
    width: 24,
    color: colors.gold,
    fontFamily: fonts.bold,
  },
  rankName: {
    flex: 1,
  },
  actions: {
    gap: spacing.sm,
  },
});
