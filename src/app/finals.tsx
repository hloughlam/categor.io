import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Panel } from '@/components/Panel';
import { PlayerHud } from '@/components/PlayerHud';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game } from '@/game/types';
import { colors, fonts, spacing } from '@/theme';

export default function FinalsScreen() {
  const { game, playAgain, leaveGame } = useGame();
  const { width } = useWindowDimensions();

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'finals') return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <FinalsView
      game={game}
      compact={width < 700}
      onPlayAgain={playAgain}
      onHome={leaveGame}
    />
  );
}

function FinalsView({
  game,
  compact,
  onPlayAgain,
  onHome,
}: {
  game: Game;
  compact: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
}) {
  const [pop] = useState(() => new Animated.Value(0.86));
  const ranked = [...game.players].sort((a, b) => (game.totals[b.id] ?? 0) - (game.totals[a.id] ?? 0));
  const winner = ranked[0];
  const winnerScore = winner ? game.totals[winner.id] ?? 0 : 0;
  const tied = ranked.filter((player) => (game.totals[player.id] ?? 0) === winnerScore);
  const winnerName =
    tied.length > 1 ? tied.map((player) => player.name).join(' & ') : (winner?.name ?? 'Someone');
  const winLabel = tied.length > 1 ? 'tie' : 'wins';

  useEffect(() => {
    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [pop]);

  return (
    <Screen wide scene="finale" contentStyle={styles.screen}>
      <PlayerHud players={game.players} scores={game.totals} compact={compact} />

      <Stage style={styles.stage}>
        <AppText variant="label">Winner</AppText>
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <LetterTile letter={(winner?.name?.[0] ?? 'A').toUpperCase()} size={compact ? 96 : 128} />
        </Animated.View>
        <AppText style={styles.title}>
          {winnerName} {winLabel}
        </AppText>
        <AppText variant="subtitle" style={styles.sub}>
          {winnerScore} points after {game.settings.roundCount} rounds.
        </AppText>
      </Stage>

      <Panel>
        {ranked.map((player, index) => (
          <View key={player.id} style={styles.row}>
            <AppText variant="stat" style={[styles.place, index === 0 && styles.gold]}>
              {index + 1}
            </AppText>
            <AppText style={styles.name} numberOfLines={1}>
              {player.name}
              {player.isYou ? ' · you' : ''}
              {index === 0 ? ' · winner' : ''}
            </AppText>
            <AppText variant="stat" style={index === 0 ? styles.gold : undefined}>
              {game.totals[player.id] ?? 0}
            </AppText>
          </View>
        ))}
      </Panel>

      <View style={styles.actions}>
        <Button label="Play again" onPress={onPlayAgain} />
        <Button label="Back home" variant="secondary" onPress={onHome} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
  },
  stage: {
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 42,
    textAlign: 'center',
    color: colors.cream,
  },
  sub: {
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  place: {
    width: 28,
    color: colors.muted,
    fontFamily: fonts.bold,
  },
  gold: {
    color: colors.gold,
  },
  name: {
    flex: 1,
  },
  actions: {
    gap: spacing.sm,
  },
});
