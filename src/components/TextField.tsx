import { Platform, StyleSheet, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';

type TextFieldProps = TextInputProps & {
  label?: string;
  hint?: string;
  filled?: boolean;
};

export function TextField({ label, hint, filled, style, ...props }: TextFieldProps) {
  return (
    <View style={styles.wrap}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <TextInput
        placeholderTextColor={colors.muted}
        {...props}
        style={[styles.input, filled && styles.filled, Platform.OS === 'web' ? webInput : undefined, style]}
      />
      {hint ? <AppText variant="caption">{hint}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.ink,
    borderWidth: 0,
    color: colors.cream,
    fontFamily: fonts.medium,
    fontSize: 16,
    paddingHorizontal: spacing.md,
  },
  filled: {
    backgroundColor: colors.inkSoft,
  },
});

const webInput = {
  outlineWidth: 0,
} as TextStyle;
