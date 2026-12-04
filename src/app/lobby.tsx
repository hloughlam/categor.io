import { Redirect } from 'expo-router';
import { useWindowDimensions, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Panel } from '@/components/Panel';
import { PlayerRing } from '@/components/PlayerRing';
import { Screen } from '@/components/Screen';
import { conferenceTableSize } from '@/components/tableLayout';
import { useGame } from '@/game/GameContext';
import { packSummary } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { spacing } from '@/theme';

const endCopy = {
  first: 'First finish ends the round',
  plus5: '+5s after the first finish',
  plus10: '+10s after the first finish',
};

export default function LobbyScreen() {
  const { game, startRound, leaveGame } = useGame();
  const { width, height } = useWindowDimensions();
  const you = game?.players.find((player) => player.isYou);
  const table = conferenceTableSize(width, height, 'lobby');

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'lobby') return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen wide scene="grove">
      <View style={styles.header}>
        <AppText variant="label">Room {game.code}</AppText>
        <AppText variant="title">The clearing is set</AppText>
        <AppText variant="caption">
          {game.players.length}/{game.settings.playerLimit} players ·{' '}
          {you?.isHost ? 'You are hosting.' : `${game.players.find((player) => player.isHost)?.name ?? 'Host'} is hosting.`}
        </AppText>
      </View>

      <PlayerRing
        players={game.players}
        width={table.width}
        height={table.height}
        avatarSize={table.wide ? 64 : 48}
        center={
          <View style={styles.code}>
            <AppText variant="label">Room</AppText>
            <AppText variant="title">{game.code}</AppText>
          </View>
        }
      />

      <Panel>
        <AppText variant="label">House rules</AppText>
        <AppText>
          {game.settings.roundCount} rounds · {game.settings.roundSeconds}s · {endCopy[game.settings.roundEndMode]}
        </AppText>
        <AppText variant="caption">{packSummary(game.settings.packIds)}</AppText>
        <AppText variant="caption">{game.categories.map((category) => category.label).join(' · ')}</AppText>
      </Panel>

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
  actions: {
    gap: spacing.sm,
  },
  wait: {
    textAlign: 'center',
  },
});
