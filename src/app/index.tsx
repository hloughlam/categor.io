import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { TextField } from '@/components/TextField';
import { brand } from '@/config/brand';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import { colors, fonts, spacing } from '@/theme';

export default function HomeScreen() {
  const { playerName, setPlayerName, game } = useGame();
  const ready = playerName.trim().length >= 2;

  if (game) return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen scene="home">
      <Stage style={styles.hero}>
        <View style={styles.heroTop}>
          <LetterTile letter={(playerName.trim()[0] ?? 'A').toUpperCase()} size={108} />
          <AppText variant="label" style={styles.eyebrow}>
            {brand.eyebrow}
          </AppText>
          <AppText style={styles.tagline}>{brand.tagline}</AppText>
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
      </Stage>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'stretch',
    gap: spacing.md,
  },
  heroTop: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.gold,
  },
  tagline: {
    textAlign: 'center',
    maxWidth: 360,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.cream,
  },
  actions: {
    gap: spacing.sm,
  },
});
