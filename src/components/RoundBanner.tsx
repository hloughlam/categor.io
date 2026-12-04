import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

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
  },
  text: {
    color: colors.gold,
    letterSpacing: 1.4,
    paddingVertical: spacing.xs,
  },
});
