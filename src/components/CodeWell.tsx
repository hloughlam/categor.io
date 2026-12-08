import { Platform, StyleSheet, TextInput, useWindowDimensions, View, type TextStyle } from 'react-native';

import { layout, spacing } from '@/theme';

import { LetterTile } from './LetterTile';

type CodeWellProps = {
  value: string;
  onChange?: (code: string) => void;
  size?: number;
  editable?: boolean;
};

export function CodeWell({ value, onChange, size, editable = true }: CodeWellProps) {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, layout.maxWidth) - spacing.lg * 4;
  const tileSize = size ?? Math.min(76, Math.max(48, Math.floor((inner - spacing.sm * 3) / 4)));
  const letters = [0, 1, 2, 3].map((index) => value[index] ?? '');

  const tiles = (
    <View style={styles.row}>
      {letters.map((letter, index) => (
        <LetterTile key={index} letter={letter} size={tileSize} />
      ))}
    </View>
  );

  if (!editable) return tiles;

  return (
    <View style={styles.wrap}>
      {tiles}
      <TextInput
        value={value}
        onChangeText={(next) => onChange?.(next.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        maxLength={4}
        caretHidden
        accessibilityLabel="Room code"
        style={[styles.input, Platform.OS === 'web' ? webInput : undefined]}
      />
    </View>
  );
}

const webInput = {
  outlineWidth: 0,
} as TextStyle;

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    gap: spacing.sm,
  },
  input: {
    ...StyleSheet.absoluteFill,
    opacity: 0.02,
    color: 'transparent',
  },
});
