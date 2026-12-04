import { Redirect } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Panel } from '@/components/Panel';
import { PlayerRing } from '@/components/PlayerRing';
import { Screen } from '@/components/Screen';
import { conferenceTableSize } from '@/components/tableLayout';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import { colors, fonts, spacing } from '@/theme';

export default function FinalsScreen() {
  const { game, playAgain, leaveGame } = useGame();
  const { width, height } = useWindowDimensions();
  const table = conferenceTableSize(width, height, 'finale');

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'finals') return <Redirect href={hrefForPhase(game.phase)} />;

  const ranked = [...game.players].sort((a, b) => (game.totals[b.id] ?? 0) - (game.totals[a.id] ?? 0));
  const winner = ranked[0];
  const winnerScore = winner ? game.totals[winner.id] ?? 0 : 0;

  return (
    <Screen wide scene="finale">
      <View style={styles.header}>
        <AppText variant="label">The clearing goes quiet</AppText>
        <AppText variant="title" style={styles.title}>
          {winner?.name ?? 'Someone'} takes the letter
        </AppText>
        <AppText variant="subtitle" style={styles.sub}>
          {winnerScore} points after {game.settings.roundCount} rounds.
        </AppText>
      </View>

      <PlayerRing
        players={game.players}
        width={table.width}
        height={table.height}
        avatarSize={table.wide ? 64 : 48}
        scores={game.totals}
        center={<LetterTile letter={winner?.name?.[0]?.toUpperCase() ?? 'C'} size={table.wide ? 128 : 92} />}
      />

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
        <Button label="Play again" onPress={playAgain} />
        <Button label="Back home" variant="secondary" onPress={leaveGame} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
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
