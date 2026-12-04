import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { PlayerRing } from '@/components/PlayerRing';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Player } from '@/game/types';
import { avatarPalette, colors, spacing } from '@/theme';

const previewPlayers: Player[] = [
  { id: 'p1', name: 'Maya', color: avatarPalette[1], isHost: true, isYou: false, isNpc: true },
  { id: 'p2', name: 'Jules', color: avatarPalette[2], isHost: false, isYou: false, isNpc: true },
  { id: 'p3', name: 'Theo', color: avatarPalette[3], isHost: false, isYou: false, isNpc: true },
  { id: 'p4', name: 'Noor', color: avatarPalette[0], isHost: false, isYou: false, isNpc: true },
];

export default function HomeScreen() {
  const { playerName, setPlayerName, game } = useGame();
  const ready = playerName.trim().length >= 2;

  if (game) return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen scene="home">
      <PlayerRing
        players={previewPlayers}
        width={360}
        height={210}
        avatarSize={36}
        center={<LetterTile letter="C" size={88} />}
      />

      <View style={styles.brand}>
        <AppText variant="label" style={styles.eyebrow}>
          A word game in the woods
        </AppText>
        <AppText variant="display" style={styles.wordmark}>
          categor
          <AppText variant="display" style={styles.dot}>
            .
          </AppText>
          io
        </AppText>
        <AppText variant="subtitle" style={styles.tagline}>
          A letter falls. Write what no one else will.
        </AppText>
      </View>

      <TextField
        label="Your name"
        placeholder="Maya, Jules, you..."
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={16}
        value={playerName}
        onChangeText={setPlayerName}
        hint="Kept on this device for now. No accounts yet."
      />

      <View style={styles.actions}>
        <Button label="Create game" disabled={!ready} onPress={() => router.push('/create')} />
        <Button label="Join game" variant="secondary" disabled={!ready} onPress={() => router.push('/join')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: 'center',
    gap: 6,
  },
  eyebrow: {
    color: colors.gold,
  },
  wordmark: {
    textAlign: 'center',
  },
  dot: {
    color: colors.coral,
  },
  tagline: {
    textAlign: 'center',
    maxWidth: 360,
  },
  actions: {
    gap: spacing.sm,
  },
});
