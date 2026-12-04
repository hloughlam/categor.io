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
    <View style={[styles.tile, { width: size, height: size }]}>
      <Image
        source={plaque}
        resizeMode="cover"
        style={[styles.plaque, Platform.OS === 'web' ? pixelated : undefined]}
      />
      <AppText
        style={[
          styles.letter,
          {
            fontSize: size * 0.52,
            lineHeight: size * 0.62,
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
    borderWidth: 3,
    borderColor: colors.barkDeep,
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
