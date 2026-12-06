import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import type { Category } from '@/game/types';
import { colors, fonts, layout, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export function boardColumns(width: number, count: number) {
  if (width < 560) return 1;
  if (width < layout.wideBreakpoint) return 2;
  return count <= 6 ? 3 : 4;
}

type CategoryBoardProps = {
  categories: Category[];
  values: Record<string, string>;
  letter: string;
  locked?: boolean;
  columns: number;
  onChange: (categoryId: string, value: string) => void;
};

export function CategoryBoard({
  categories,
  values,
  letter,
  locked,
  columns,
  onChange,
}: CategoryBoardProps) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <View style={styles.grid}>
      {categories.map((category) => {
        const value = values[category.id] ?? '';
        const filled = value.trim().length > 0;
        const focused = active === category.id;

        return (
          <View key={category.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <View
              style={[
                styles.tile,
                filled && styles.tileFilled,
                focused && styles.tileActive,
                locked && styles.tileLocked,
              ]}>
              <View style={styles.header}>
                <AppText style={styles.label} numberOfLines={1}>
                  {category.label}
                </AppText>
                {filled ? <View style={styles.done} /> : <View style={styles.todo} />}
              </View>
              <TextInput
                value={value}
                editable={!locked}
                autoCapitalize="words"
                autoCorrect={false}
                placeholder={`${letter}…`}
                placeholderTextColor={colors.muted}
                onFocus={() => setActive(category.id)}
                onBlur={() => setActive((current) => (current === category.id ? null : current))}
                onChangeText={(text) => onChange(category.id, text)}
                style={styles.input}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  cell: {
    padding: 6,
  },
  tile: {
    backgroundColor: colors.hud,
    borderWidth: 3,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.sm,
    minHeight: 108,
  },
  tileActive: {
    borderColor: colors.gold,
    backgroundColor: colors.inkSoft,
  },
  tileFilled: {
    borderColor: colors.goldDeep,
  },
  tileLocked: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  todo: {
    width: 10,
    height: 10,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.ink,
  },
  done: {
    width: 10,
    height: 10,
    backgroundColor: colors.mint,
  },
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.inkElevated,
    backgroundColor: colors.ink,
    color: colors.cream,
    fontFamily: fonts.medium,
    fontSize: 18,
    paddingHorizontal: spacing.sm,
  },
});
