import { Redirect } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Panel } from '@/components/Panel';
import { PlayerHud } from '@/components/PlayerHud';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { useGame } from '@/game/GameContext';
import { packSummary } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { colors, fonts, spacing } from '@/theme';

const endCopy = {
  first: 'First finish ends the round',
  plus5: '+5s after the first finish',
  plus10: '+10s after the first finish',
};

export default function LobbyScreen() {
  const { game, startRound, leaveGame } = useGame();
  const { width } = useWindowDimensions();
  const you = game?.players.find((player) => player.isYou);

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'lobby') return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen wide scene="grove">
      <PlayerHud players={game.players} compact={width < 700} />

      <Stage style={styles.stage}>
        <AppText variant="label">Room code</AppText>
        <AppText style={styles.code}>{game.code}</AppText>
        <AppText variant="caption" style={styles.caption}>
          {game.players.length}/{game.settings.playerLimit} players ·{' '}
          {you?.isHost
            ? 'You are hosting.'
            : `${game.players.find((player) => player.isHost)?.name ?? 'Host'} is hosting.`}
        </AppText>
      </Stage>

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
        <Button label="Leave game" variant="ghost" onPress={leaveGame} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
  },
  code: {
    fontFamily: fonts.display,
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: 6,
    color: colors.cream,
  },
  caption: {
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
  },
  wait: {
    textAlign: 'center',
  },
});
