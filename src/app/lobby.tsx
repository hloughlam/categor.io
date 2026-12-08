import * as Clipboard from 'expo-clipboard';
import { Redirect } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { CodeWell } from '@/components/CodeWell';
import { PlayerHud } from '@/components/PlayerHud';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { useGame } from '@/game/GameContext';
import { packSummary } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { colors, spacing } from '@/theme';

const endCopy = {
  first: 'First finish ends the round',
  plus5: '+5s after the first finish',
  plus10: '+10s after the first finish',
};

export default function LobbyScreen() {
  const { game, startRound, leaveGame } = useGame();
  const { width } = useWindowDimensions();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const you = game?.players.find((player) => player.isYou);

  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'lobby') return <Redirect href={hrefForPhase(game.phase)} />;

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(game.code);
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Screen wide scene="home">
      <PlayerHud players={game.players} compact={width < 700} />

      <Stage style={styles.stage}>
        <AppText variant="label">Room code</AppText>
        <Pressable
          onPress={() => void copyCode()}
          accessibilityRole="button"
          accessibilityLabel="Copy room code">
          <CodeWell value={game.code} editable={false} size={width < 700 ? 64 : 80} />
        </Pressable>
        <AppText variant="caption" style={styles.caption}>
          {copied ? 'Copied. Share it with the table.' : 'Tap the plaques to copy. Other devices join this code.'}
        </AppText>
        <AppText variant="caption" style={styles.caption}>
          {game.players.length}/{game.settings.playerLimit} players ·{' '}
          {you?.isHost
            ? 'You are hosting.'
            : `${game.players.find((player) => player.isHost)?.name ?? 'Host'} is hosting.`}
        </AppText>
      </Stage>

      <Stage>
        <AppText variant="label">House rules</AppText>
        <AppText>
          {game.settings.roundCount} rounds · {game.settings.roundSeconds}s · {endCopy[game.settings.roundEndMode]}
        </AppText>
        <AppText variant="caption">{packSummary(game.settings.packIds)}</AppText>
        <AppText variant="caption">{game.categories.map((category) => category.label).join(' · ')}</AppText>
      </Stage>

      <View style={styles.actions}>
        {you?.isHost ? (
          <Button label="Start game" onPress={startRound} />
        ) : (
          <AppText variant="caption" style={styles.wait}>
            Waiting for more players. Shared rounds come next — the host can still start a local game.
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
  caption: {
    textAlign: 'center',
    color: colors.creamMuted,
  },
  actions: {
    gap: spacing.sm,
  },
  wait: {
    textAlign: 'center',
  },
});
