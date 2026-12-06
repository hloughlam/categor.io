import { type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

export function Stage({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.stage, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: colors.stage,
    borderWidth: 3,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
