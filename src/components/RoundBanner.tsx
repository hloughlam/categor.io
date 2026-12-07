import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export function RoundBanner({ round, total }: { round: number; total: number }) {
  return (
    <View style={styles.wrap}>
      <AppText variant="label" style={styles.text}>
        Round {round} of {total}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.hud,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    color: colors.gold,
  },
});
