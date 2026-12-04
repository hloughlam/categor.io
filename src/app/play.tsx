import { Redirect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { PlayerRing } from '@/components/PlayerRing';
import { RoundBanner } from '@/components/RoundBanner';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { graceSeconds } from '@/game/catalog';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game } from '@/game/types';
import { colors, fonts, layout, spacing } from '@/theme';

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${mins}:${rest.toString().padStart(2, '0')}`;
}

export default function PlayScreen() {
  const { game } = useGame();

  if (!game) return <Redirect href="/" />;
  if (game.phase !== 'play') return <Redirect href={hrefForPhase(game.phase)} />;

  return <PlayRound key={`${game.code}-${game.roundNumber}`} game={game} />;
}

function PlayRound({ game }: { game: Game }) {
  const { setAnswer, finishRound } = useGame();
  const { width } = useWindowDimensions();
  const duration = game.settings.roundSeconds;
  const extra = graceSeconds(game.settings.roundEndMode);
  const [remaining, setRemaining] = useState<number>(duration);
  const [grace, setGrace] = useState<number | null>(null);
  const endingRef = useRef(false);
  const finishRoundRef = useRef(finishRound);
  const ringSize = Math.min(width - 48, width >= layout.wideBreakpoint ? 400 : 300);

  useEffect(() => {
    finishRoundRef.current = finishRound;
  }, [finishRound]);

  const endRound = useCallback(() => {
    if (endingRef.current) return;
    endingRef.current = true;
    finishRoundRef.current();
  }, []);

  const onFinish = () => {
    if (extra === 0 || remaining <= extra) {
      endRound();
      return;
    }
    setGrace(extra);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remaining === 0) endRound();
  }, [endRound, remaining]);

  useEffect(() => {
    if (grace == null) return undefined;
    const timer = setTimeout(() => {
      if (grace <= 1) {
        endRound();
        return;
      }
      setGrace(grace - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [endRound, grace]);

  const filled = useMemo(
    () => game.categories.filter((category) => (game.answers.you?.[category.id] ?? '').trim()).length,
    [game],
  );

  const locked = grace != null || remaining === 0;
  const clock = grace != null ? grace : remaining;
  const clockLabel = grace != null ? 'Pencils down' : 'Time';

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen wide scene="play">
        <RoundBanner round={game.roundNumber} total={game.settings.roundCount} />

        <PlayerRing
          players={game.players}
          size={ringSize}
          avatarSize={width >= layout.wideBreakpoint ? 52 : 42}
          center={
            <View style={styles.center}>
              <LetterTile letter={game.letter} size={width >= layout.wideBreakpoint ? 108 : 88} />
              <AppText style={[styles.clock, remaining <= 10 && grace == null && styles.clockHot]}>
                {clockLabel} {formatTime(clock)}
              </AppText>
            </View>
          }
        />

        <AppText variant="caption" style={styles.hint}>
          Every answer starts with {game.letter}. Unique is 2, similar is 1.
          {grace != null ? ` Everyone else has ${grace}s.` : ''}
        </AppText>

        <View style={styles.form}>
          {game.categories.map((category) => {
            const value = game.answers.you?.[category.id] ?? '';
            return (
              <TextField
                key={category.id}
                label={category.label}
                placeholder={`Starts with ${game.letter}`}
                autoCapitalize="words"
                editable={!locked}
                filled={value.trim().length > 0}
                value={value}
                onChangeText={(text) => setAnswer(category.id, text)}
              />
            );
          })}
        </View>

        <Button
          label={
            remaining === 0
              ? 'Time’s up · reveal'
              : grace != null
                ? `Waiting · ${grace}s`
                : `Finish · ${filled}/${game.categories.length}`
          }
          disabled={grace != null}
          onPress={onFinish}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  clock: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.cream,
    letterSpacing: 0.6,
  },
  clockHot: {
    color: colors.coral,
  },
  hint: {
    textAlign: 'center',
  },
  form: {
    gap: spacing.md,
  },
});
