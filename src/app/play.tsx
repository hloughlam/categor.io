import { Redirect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { boardColumns, CategoryBoard } from '@/components/CategoryBoard';
import { PlayerHud } from '@/components/PlayerHud';
import { RoundBanner } from '@/components/RoundBanner';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { TimerWell } from '@/components/TimerWell';
import { graceSeconds } from '@/game/catalog';
import { useGame } from '@/game/GameContext';
import { hrefForPhase } from '@/game/routes';
import type { Game, Player } from '@/game/types';
import { colors, fonts, spacing } from '@/theme';

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${mins}:${rest.toString().padStart(2, '0')}`;
}

function npcProgress(players: Player[], total: number, remaining: number, duration: number) {
  const elapsed = Math.max(0, duration - remaining);
  const t = duration <= 0 ? 1 : elapsed / duration;
  const progress: Record<string, number> = {};
  for (const player of players) {
    if (player.isYou) continue;
    const seed = player.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const pace = 0.52 + (seed % 38) / 100;
    progress[player.id] = Math.min(total, Math.floor(t * total * pace + (t > 0.12 ? 1 : 0)));
  }
  return progress;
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
  const [curtain, setCurtain] = useState<string | null>(null);
  const endingRef = useRef(false);
  const finishRoundRef = useRef(finishRound);
  const compact = width < 700;
  const columns = boardColumns(width, game.categories.length);
  const letterSize = width >= 820 ? 124 : compact ? 88 : 104;

  useEffect(() => {
    finishRoundRef.current = finishRound;
  }, [finishRound]);

  const beginEnd = useCallback((label: string) => {
    if (endingRef.current) return;
    endingRef.current = true;
    setCurtain(label);
    setTimeout(() => {
      setCurtain('Checking answers');
      void finishRoundRef.current();
    }, 780);
  }, []);

  const onFinish = () => {
    if (extra === 0 || remaining <= extra) {
      beginEnd('Time’s up');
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
    if (remaining === 0) beginEnd('Time’s up');
  }, [beginEnd, remaining]);

  useEffect(() => {
    if (grace == null) return undefined;
    const timer = setTimeout(() => {
      if (grace <= 1) {
        beginEnd('Pencils down');
        return;
      }
      setGrace(grace - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [beginEnd, grace]);

  const youId = game.players.find((player) => player.isYou)?.id;
  const yourAnswers = useMemo(
    () => (youId ? game.answers[youId] : undefined) ?? {},
    [game.answers, youId],
  );
  const filled = useMemo(
    () => game.categories.filter((category) => (yourAnswers[category.id] ?? '').trim()).length,
    [game.categories, yourAnswers],
  );

  const progress = useMemo(() => {
    const next = npcProgress(game.players, game.categories.length, remaining, duration);
    if (youId) next[youId] = filled;
    return next;
  }, [duration, filled, game.categories.length, game.players, remaining, youId]);

  const locked = grace != null || remaining === 0 || Boolean(curtain) || Boolean(game.checking);
  const clock = grace != null ? grace : remaining;
  const totalClock = grace != null ? extra || 1 : duration;
  const hot = remaining <= 10 && grace == null && !curtain;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen wide scene="play" contentStyle={styles.screen}>
        <PlayerHud
          players={game.players}
          scores={game.totals}
          progress={progress}
          totalCategories={game.categories.length}
          compact={compact}
        />

        <Stage>
          <RoundBanner round={game.roundNumber} total={game.settings.roundCount} />
          <TimerWell
            letter={game.letter}
            progress={clock / totalClock}
            clock={formatTime(clock)}
            hot={hot}
            letterSize={letterSize}
            caption={grace != null ? 'Pencils down' : `${filled}/${game.categories.length} filled`}
          />
          <AppText variant="caption" style={styles.hint}>
            Every answer starts with {game.letter}. Unique is +2. Matching is +1.
            {grace != null ? ` Everyone else has ${grace}s.` : ''}
          </AppText>
          <CategoryBoard
            categories={game.categories}
            values={yourAnswers}
            letter={game.letter}
            locked={locked}
            columns={columns}
            onChange={setAnswer}
          />
        </Stage>

        <Button
          label={
            curtain
              ? curtain
              : grace != null
                ? `Waiting · ${grace}s`
                : `Finish · ${filled}/${game.categories.length}`
          }
          disabled={grace != null || Boolean(curtain)}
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
  screen: {
    gap: spacing.md,
  },
  hint: {
    textAlign: 'center',
    color: colors.creamMuted,
    fontFamily: fonts.medium,
  },
});
