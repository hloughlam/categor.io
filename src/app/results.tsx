import { Redirect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { PlayerRing, type RingAnswer } from '@/components/PlayerRing';
import { RoundBanner } from '@/components/RoundBanner';
import { Screen } from '@/components/Screen';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game } from '@/game/types';
import { colors, fonts, layout, radius, spacing } from '@/theme';

type Stage = 'show' | 'answers' | 'award' | 'summary';

export default function ResultsScreen() {
  const { game } = useGame();

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'reveal') return <Redirect href={hrefForPhase(game.phase)} />;
  if (!game.score) return <Redirect href="/lobby" />;

  return <RevealShow key={`${game.code}-${game.roundNumber}`} game={game} />;
}

function RevealShow({ game }: { game: Game }) {
  const { continueAfterReveal, leaveGame } = useGame();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>('show');
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [awarded, setAwarded] = useState<Record<string, number>>({ ...game.totals });
  const [pops, setPops] = useState<Record<string, { points: number; token: number }>>({});
  const tokenRef = useRef(0);
  const awardedCategories = useRef(new Set<number>());
  const ringSize = Math.min(width - 32, width >= layout.wideBreakpoint ? 460 : 340);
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
        if (points > 0) {
          next[player.id] = (next[player.id] ?? 0) + points;
          nextPops[player.id] = { points, token };
        }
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
      };
    }
    return next;
  }, [category.id, game, visible]);

  useEffect(() => {
    if (stage === 'summary') return undefined;

    if (stage === 'show') {
      const timer = setTimeout(() => setStage('answers'), 800);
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
          setStage('award');
          return;
        }
        setVisible((current) => ({ ...current, [id]: true }));
      }, 260);
      return () => clearInterval(timer);
    }

    const awardTimer = setTimeout(() => {
      applyCategory(index);
    }, 200);

    const advanceTimer = setTimeout(() => {
      if (last) {
        setStage('summary');
        return;
      }
      setIndex((current) => current + 1);
      setVisible({});
      setPops({});
      setStage('show');
    }, 1700);

    return () => {
      clearTimeout(awardTimer);
      clearTimeout(advanceTimer);
    };
  }, [applyCategory, game.players, index, last, stage]);

  const skipToSummary = () => {
    for (let categoryIndex = index; categoryIndex < game.categories.length; categoryIndex += 1) {
      applyCategory(categoryIndex);
    }
    setVisible(Object.fromEntries(game.players.map((player) => [player.id, true])));
    setStage('summary');
  };

  const skip = () => {
    if (stage === 'summary') return;
    if (last) {
      skipToSummary();
      return;
    }
    applyCategory(index);
    setIndex((current) => current + 1);
    setVisible({});
    setPops({});
    setStage('show');
  };

  const ranked = [...game.players].sort((a, b) => (awarded[b.id] ?? 0) - (awarded[a.id] ?? 0));

  return (
    <Screen wide>
      <RoundBanner round={game.roundNumber} total={game.settings.roundCount} />

      <PlayerRing
        players={game.players}
        size={ringSize}
        avatarSize={width >= layout.wideBreakpoint ? 52 : 40}
        scores={awarded}
        answers={stage === 'show' || stage === 'summary' ? undefined : answers}
        pops={pops}
        center={
          <View style={styles.center}>
            <LetterTile letter={game.letter} size={84} />
            {stage !== 'summary' ? (
              <AppText variant="label" style={styles.category}>
                {category.label}
              </AppText>
            ) : (
              <AppText variant="label" style={styles.category}>
                Round {game.roundNumber} locked in
              </AppText>
            )}
          </View>
        }
      />

      {stage === 'summary' ? (
        <View style={styles.board}>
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
        </View>
      ) : (
        <AppText variant="caption" style={styles.hint}>
          Unique answers are +2. Matching answers are +1. Blanks and off-letter answers stay at 0.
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
            <Button label={last ? 'Skip to summary' : 'Next category'} variant="secondary" onPress={skip} />
            {!last ? <Button label="Skip to summary" variant="ghost" onPress={skipToSummary} /> : null}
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
    maxWidth: 160,
  },
  category: {
    color: colors.gold,
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
  },
  board: {
    backgroundColor: colors.inkElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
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
