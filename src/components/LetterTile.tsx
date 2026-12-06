import { Image, Platform, StyleSheet, View, type ImageStyle } from 'react-native';

import { colors, fonts } from '@/theme';

import { AppText } from './AppText';

const plaque = require('../../assets/forest/plaque.jpg');

type LetterTileProps = {
  letter: string;
  size?: number;
};

export function LetterTile({ letter, size = 132 }: LetterTileProps) {
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          shadowRadius: size * 0.22,
        },
      ]}>
      <Image
        source={plaque}
        resizeMode="cover"
        style={[styles.plaque, Platform.OS === 'web' ? pixelated : undefined]}
      />
      <AppText
        style={[
          styles.letter,
          {
            fontSize: Math.round(size * 0.38),
            lineHeight: Math.round(size * 0.5),
          },
        ]}>
        {letter}
      </AppText>
    </View>
  );
}

const pixelated = {
  imageRendering: 'pixelated',
} as ImageStyle;

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.gold,
    shadowColor: colors.gold,
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  plaque: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  letter: {
    fontFamily: fonts.display,
    color: colors.cream,
    textShadowColor: colors.barkDeep,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
});
