import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LetterTile } from '@/components/LetterTile';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { Stage } from '@/components/Stage';
import { useGame } from '@/game/GameContext';
import { PACKS } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { type GameSettings, type RoundEndMode } from '@/game/types';
import { colors, spacing } from '@/theme';

export default function CreateScreen() {
  const { playerName, createGame, game, lastSettings, roomError, busy } = useGame();
  const [settings, setSettings] = useState<GameSettings>(lastSettings);

  if (game) return <Redirect href={hrefForPhase(game.phase)} />;

  const togglePack = (id: string) => {
    setSettings((current) => {
      const has = current.packIds.includes(id);
      const packIds = has ? current.packIds.filter((packId) => packId !== id) : [...current.packIds, id];
      return { ...current, packIds: packIds.length ? packIds : ['general'] };
    });
  };

  return (
    <Screen scene="home">
      <Stage style={styles.hero}>
        <LetterTile letter={(playerName.trim()[0] ?? '?').toUpperCase()} size={88} />
        <AppText variant="label">New game</AppText>
        <AppText variant="title">Set the house rules</AppText>
        <AppText variant="caption" style={styles.center}>
          Hosting as {playerName.trim() || '…'}. House rules stay on this device.
        </AppText>
      </Stage>

      <Stage>
        <AppText variant="label">Table</AppText>
        <View style={styles.section}>
          <AppText variant="caption">Players</AppText>
          <View style={styles.row}>
            {([4, 6, 8] as const).map((limit) => (
              <Pill
                key={limit}
                label={`${limit}`}
                selected={settings.playerLimit === limit}
                onPress={() => setSettings((current) => ({ ...current, playerLimit: limit }))}
              />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <AppText variant="caption">Rounds</AppText>
          <View style={styles.row}>
            {([3, 5, 7] as const).map((count) => (
              <Pill
                key={count}
                label={`${count}`}
                selected={settings.roundCount === count}
                onPress={() => setSettings((current) => ({ ...current, roundCount: count }))}
              />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <AppText variant="caption">Round timer</AppText>
          <View style={styles.row}>
            {([45, 60, 90] as const).map((seconds) => (
              <Pill
                key={seconds}
                label={`${seconds}s`}
                selected={settings.roundSeconds === seconds}
                onPress={() => setSettings((current) => ({ ...current, roundSeconds: seconds }))}
              />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <AppText variant="caption">When someone finishes</AppText>
          <View style={styles.stack}>
            {(
              [
                ['first', 'End the round immediately'],
                ['plus5', 'Give everyone 5 more seconds'],
                ['plus10', 'Give everyone 10 more seconds'],
              ] as [RoundEndMode, string][]
            ).map(([mode, label]) => (
              <Pill
                key={mode}
                label={label}
                selected={settings.roundEndMode === mode}
                onPress={() => setSettings((current) => ({ ...current, roundEndMode: mode }))}
              />
            ))}
          </View>
        </View>
      </Stage>

      <Stage>
        <AppText variant="label">Category packs</AppText>
        <AppText variant="caption">We will deal 6 categories from the packs you pick.</AppText>
        <View style={styles.packs}>
          {PACKS.map((pack) => {
            const selected = settings.packIds.includes(pack.id);
            return (
              <Pressable
                key={pack.id}
                onPress={() => togglePack(pack.id)}
                style={[styles.pack, selected && styles.packOn]}>
                <AppText style={styles.packName}>{pack.name}</AppText>
                <AppText variant="caption">{pack.description}</AppText>
              </Pressable>
            );
          })}
        </View>
      </Stage>

      {roomError ? <AppText style={styles.error}>{roomError}</AppText> : null}

      <View style={styles.actions}>
        <Button
          label={busy ? 'Opening…' : 'Open the lobby'}
          disabled={busy || playerName.trim().length < 2}
          onPress={() => void createGame(settings)}
        />
        <Button label="Back" variant="ghost" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
  },
  center: {
    textAlign: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stack: {
    gap: spacing.sm,
  },
  packs: {
    gap: spacing.sm,
  },
  pack: {
    backgroundColor: colors.hud,
    borderRadius: 12,
    padding: spacing.md,
    gap: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  packOn: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(212, 180, 90, 0.12)',
  },
  packName: {
    fontSize: 16,
    color: colors.cream,
  },
  actions: {
    gap: spacing.sm,
  },
  error: {
    color: colors.coral,
    textAlign: 'center',
  },
});
