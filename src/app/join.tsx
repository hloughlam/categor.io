import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { CodeWell } from '@/components/CodeWell';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { TextField } from '@/components/TextField';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import { colors, spacing } from '@/theme';

export default function JoinScreen() {
  const { playerName, setPlayerName, joinGame, game, lastCode, roomError, busy } = useGame();
  const [code, setCode] = useState(lastCode);
  const [error, setError] = useState('');

  if (game) return <Redirect href={hrefForPhase(game.phase)} />;

  return (
    <Screen scene="home">
      <Stage style={styles.stage}>
        <AppText variant="label">Join a game</AppText>
        <AppText variant="title">Step into a room</AppText>
        <AppText variant="caption" style={styles.center}>
          Type the host’s four-letter code. Both devices will share this lobby.
        </AppText>
        <CodeWell
          value={code}
          onChange={(next) => {
            setCode(next);
            setError('');
          }}
        />
        <TextField
          label="Your name"
          placeholder="Maya, Jules, you..."
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={16}
          value={playerName}
          onChangeText={setPlayerName}
        />
        {error || roomError ? <AppText style={styles.error}>{error || roomError}</AppText> : null}
      </Stage>

      <View style={styles.actions}>
        <Button
          label={busy ? 'Entering…' : 'Enter the grove'}
          disabled={busy || code.length !== 4 || playerName.trim().length < 2}
          onPress={() => {
            setError('');
            void joinGame(code);
          }}
        />
        <Button label="Back" variant="ghost" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'stretch',
    gap: spacing.md,
  },
  center: {
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
  },
  error: {
    color: colors.coral,
    textAlign: 'center',
  },
});
