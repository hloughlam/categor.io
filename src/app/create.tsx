import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { useGame } from '@/game/GameContext';
import { PACKS } from '@/game/packs';
import { hrefForPhase } from '@/game/routes';
import { defaultSettings, type GameSettings, type RoundEndMode } from '@/game/types';
import { colors, radius, spacing } from '@/theme';

export default function CreateScreen() {
  const { playerName, createGame, game } = useGame();
  const [settings, setSettings] = useState<GameSettings>(defaultSettings);

  if (game) return <Redirect href={hrefForPhase(game.phase)} />;

  const togglePack = (id: string) => {
    setSettings((current) => {
      const has = current.packIds.includes(id);
      const packIds = has ? current.packIds.filter((packId) => packId !== id) : [...current.packIds, id];
      return { ...current, packIds: packIds.length ? packIds : ['general'] };
    });
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label">New table</AppText>
        <AppText variant="title">Set the house rules</AppText>
        <AppText variant="caption">
          Hosting as {playerName.trim() || '…'}. Defaults are ready if you want to sit down fast.
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="label">Players</AppText>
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
        <AppText variant="label">Rounds</AppText>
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
        <AppText variant="label">Round timer</AppText>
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
        <AppText variant="label">When someone finishes</AppText>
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

      <View style={styles.section}>
        <AppText variant="label">Category packs</AppText>
        <AppText variant="caption">We will deal up to 8 categories from the packs you pick.</AppText>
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
      </View>

      <View style={styles.actions}>
        <Button
          label="Open the lobby"
          disabled={playerName.trim().length < 2}
          onPress={() => createGame(settings)}
        />
        <Button label="Back" variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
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
    backgroundColor: colors.inkElevated,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  packOn: {
    borderColor: colors.gold,
    backgroundColor: colors.inkSoft,
  },
  packName: {
    fontSize: 16,
  },
  actions: {
    gap: spacing.sm,
  },
});
