import { Redirect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Panel } from '@/components/Panel';
import { PlayerHud } from '@/components/PlayerHud';
import { RoundBanner } from '@/components/RoundBanner';
import { Screen } from '@/components/Screen';
import { revealColumns, SpotlightAnswers, type SpotlightRow } from '@/components/SpotlightAnswers';
import { Stage } from '@/components/Stage';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game } from '@/game/types';
import { colors, fonts, motion, spacing } from '@/theme';

type StageName = 'intro' | 'answers' | 'classify' | 'read' | 'award' | 'summary';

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
  const [stage, setStage] = useState<StageName>('intro');
  const [awarded, setAwarded] = useState<Record<string, number>>({ ...game.totals });
  const [pops, setPops] = useState<Record<string, { points: number; token: number }>>({});
  const tokenRef = useRef(0);
  const awardedCategories = useRef(new Set<number>());
  const compact = width < 700;
  const category = game.categories[index];
  const last = index >= game.categories.length - 1;
  const finalRound = game.roundNumber >= game.settings.roundCount;
  const columns = revealColumns(width, game.players.length);

  const applyCategory = useCallback(
    (categoryIndex: number) => {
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
    },
    [game],
  );

  const rows = useMemo(() => {
    const next: Record<string, SpotlightRow> = {};
    for (const player of game.players) {
      const row = game.score?.breakdown.find(
        (item) => item.categoryId === category.id && item.playerId === player.id,
      );
      next[player.id] = {
        text: row?.answer ?? '',
        points: row?.points ?? 0,
        reason: row?.reason ?? 'empty',
        confirmed: row?.confirmed,
      };
    }
    return next;
  }, [category.id, game]);

  useEffect(() => {
    if (stage === 'summary' || stage === 'award') return undefined;

    if (stage === 'intro') {
      const timer = setTimeout(() => setStage('answers'), motion.intro);
      return () => clearTimeout(timer);
    }

    if (stage === 'answers') {
      const timer = setTimeout(() => setStage('classify'), 420);
      return () => clearTimeout(timer);
    }

    if (stage === 'classify') {
      const timer = setTimeout(() => setStage('read'), 400);
      return () => clearTimeout(timer);
    }

    const readTimer = setTimeout(() => {
      applyCategory(index);
      setStage('award');
    }, 2500);

    return () => clearTimeout(readTimer);
  }, [applyCategory, index, stage]);

  const skipToSummary = () => {
    for (let categoryIndex = index; categoryIndex < game.categories.length; categoryIndex += 1) {
      applyCategory(categoryIndex);
    }
    setStage('summary');
  };

  const nextCategory = () => {
    applyCategory(index);
    if (last) {
      setStage('summary');
      return;
    }
    setIndex((current) => current + 1);
    setPops({});
    setStage('intro');
  };

  const ranked = [...game.players].sort((a, b) => (awarded[b.id] ?? 0) - (awarded[a.id] ?? 0));
  const readyToAdvance = stage === 'award' || stage === 'read';
  const showAnswers = stage !== 'intro' && stage !== 'summary';
  const classified = stage === 'classify' || stage === 'read' || stage === 'award';

  return (
    <Screen wide scene="play" contentStyle={styles.screen}>
      <PlayerHud players={game.players} scores={awarded} pops={pops} compact={compact} />

      <Stage>
        <RoundBanner round={game.roundNumber} total={game.settings.roundCount} />
        <View style={styles.headline}>
          <LetterTile letter={game.letter} size={width >= 820 ? 96 : 72} />
          {stage === 'summary' ? (
            <View style={styles.headlineCopy}>
              <AppText variant="label">Round locked</AppText>
              <AppText style={styles.category}>Round {game.roundNumber} scores</AppText>
            </View>
          ) : (
            <View style={styles.headlineCopy}>
              <AppText variant="label">
                Category {index + 1} of {game.categories.length}
              </AppText>
              <AppText style={styles.category}>{category.label}</AppText>
            </View>
          )}
        </View>

        {stage === 'summary' ? (
          <Panel style={styles.summary}>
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
        ) : stage === 'intro' ? (
          <AppText style={styles.intro}>Get ready to read the board.</AppText>
        ) : (
          <SpotlightAnswers
            players={game.players}
            rows={rows}
            visible={showAnswers}
            classified={classified}
            columns={columns}
          />
        )}
      </Stage>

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
        <Button label="Leave game" variant="ghost" onPress={leaveGame} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headlineCopy: {
    flex: 1,
    gap: 4,
  },
  category: {
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    color: colors.cream,
  },
  intro: {
    fontFamily: fonts.medium,
    fontSize: 18,
    textAlign: 'center',
    color: colors.creamMuted,
    paddingVertical: spacing.xl,
  },
  summary: {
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
