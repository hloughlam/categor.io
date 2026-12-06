import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextStyle } from 'react-native';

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
    <View style={styles.board}>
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
                  <AppText variant="label" style={styles.label} numberOfLines={1}>
                    {category.label}
                  </AppText>
                  <View style={[styles.pip, filled && styles.pipOn]} />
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
                  style={[styles.input, Platform.OS === 'web' ? webInput : undefined]}
                />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    backgroundColor: colors.hud,
    borderRadius: radius.md,
    padding: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    padding: 6,
  },
  tile: {
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
    padding: spacing.sm,
    gap: spacing.sm,
    minHeight: 104,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tileActive: {
    backgroundColor: colors.inkSoft,
    borderColor: colors.gold,
  },
  tileFilled: {
    backgroundColor: colors.inkElevated,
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
  },
  pip: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.line,
  },
  pipOn: {
    backgroundColor: colors.gold,
  },
  input: {
    minHeight: 44,
    backgroundColor: 'transparent',
    borderWidth: 0,
    color: colors.cream,
    fontFamily: fonts.medium,
    fontSize: 18,
    paddingHorizontal: 0,
  },
});

const webInput = {
  outlineWidth: 0,
} as TextStyle;
