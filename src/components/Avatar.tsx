import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';
import type { Player } from '@/game/types';

import { AppText } from './AppText';

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

type AvatarProps = {
  player: Player;
  size?: number;
  highlighted?: boolean;
};

export function Avatar({ player, size = 56, highlighted }: AvatarProps) {
  const inner = Math.max(size - 8, 24);

  return (
    <View
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: highlighted ? colors.gold : colors.barkDeep,
          backgroundColor: colors.bark,
        },
      ]}>
      <View
        style={[
          styles.circle,
          {
            width: inner,
            height: inner,
            borderRadius: inner / 2,
            backgroundColor: player.color,
          },
        ]}>
        <AppText style={[styles.initials, { fontSize: inner * 0.36 }]}>{initials(player.name)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.bold,
    color: colors.ink,
  },
});
