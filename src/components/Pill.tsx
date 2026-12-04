import { Pressable, StyleSheet } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';

type PillProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
};

export function Pill({ label, selected, onPress, disabled }: PillProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.pill, selected && styles.selected, disabled && styles.disabled]}>
      <AppText style={[styles.label, selected && styles.selectedLabel]}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.inkElevated,
  },
  selected: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    color: colors.cream,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  selectedLabel: {
    color: colors.ink,
    fontFamily: fonts.semibold,
  },
});
