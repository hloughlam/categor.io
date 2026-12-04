import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme';

import { ForestBackground, type ForestScene } from './ForestBackground';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  wide?: boolean;
  scene?: ForestScene;
  contentStyle?: ViewStyle;
};

export function Screen({
  children,
  scroll = true,
  wide = false,
  scene = 'grove',
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddedStyle = [
    styles.content,
    wide && styles.wide,
    {
      paddingTop: Math.max(insets.top, 20) + spacing.md,
      paddingBottom: Math.max(insets.bottom, 16) + spacing.lg,
    },
    contentStyle,
  ];

  if (!scroll) {
    return (
      <View style={styles.root}>
        <ForestBackground scene={scene} />
        <View style={[paddedStyle, styles.fill]}>{children}</View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ForestBackground scene={scene} />
      <ScrollView
        contentContainerStyle={paddedStyle}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  fill: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  wide: {
    maxWidth: layout.wideMax,
  },
});
