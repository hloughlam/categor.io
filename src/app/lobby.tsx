import { Redirect } from 'expo-router';
import { useWindowDimensions, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PlayerRing } from '@/components/PlayerRing';
import { Screen } from '@/components/Screen';
import { useGame } from '@/game/GameContext';
import { packSummary } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { colors, layout, radius, spacing } from '@/theme';

const endCopy = {
  first: 'First finish ends the round',
  plus5: '+5s after the first finish',
  plus10: '+10s after the first finish',
};

export default function LobbyScreen() {
  const { game, startRound, leaveGame } = useGame();
  const { width } = useWindowDimensions();
  const you = game?.players.find((player) => player.isYou);
  const ringSize = Math.min(width - 48, width >= layout.wideBreakpoint ? 420 : 320);

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'lobby') return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen wide>
      <View style={styles.header}>
        <AppText variant="label">Room {game.code}</AppText>
        <AppText variant="title">The table is set</AppText>
        <AppText variant="caption">
          {game.players.length}/{game.settings.playerLimit} players ·{' '}
          {you?.isHost ? 'You are hosting.' : `${game.players.find((player) => player.isHost)?.name ?? 'Host'} is hosting.`}
        </AppText>
      </View>

      <PlayerRing
        players={game.players}
        size={ringSize}
        avatarSize={width >= layout.wideBreakpoint ? 56 : 46}
        center={
          <View style={styles.code}>
            <AppText variant="label">Room</AppText>
            <AppText variant="title">{game.code}</AppText>
          </View>
        }
      />

      <View style={styles.panel}>
        <AppText variant="label">House rules</AppText>
        <AppText>
          {game.settings.roundCount} rounds · {game.settings.roundSeconds}s · {endCopy[game.settings.roundEndMode]}
        </AppText>
        <AppText variant="caption">{packSummary(game.settings.packIds)}</AppText>
        <AppText variant="caption">{game.categories.map((category) => category.label).join(' · ')}</AppText>
      </View>

      <View style={styles.actions}>
        {you?.isHost ? (
          <Button label="Start game" onPress={startRound} />
        ) : (
          <AppText variant="caption" style={styles.wait}>
            Waiting for the host to start the round.
          </AppText>
        )}
        <Button label="Leave table" variant="ghost" onPress={leaveGame} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  code: {
    alignItems: 'center',
    gap: 2,
  },
  panel: {
    gap: spacing.sm,
    backgroundColor: colors.inkElevated,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  wait: {
    textAlign: 'center',
  },
});
