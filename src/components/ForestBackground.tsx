import { Image, StyleSheet, View } from 'react-native';

export type ForestScene = 'home' | 'grove' | 'play' | 'finale';

const art = {
  home: require('../../assets/forest/night-glade.jpg'),
  grove: require('../../assets/forest/night-glade.jpg'),
  play: require('../../assets/forest/night-glade.jpg'),
  finale: require('../../assets/forest/night-glade.jpg'),
};

const overlay = {
  home: 'rgba(4, 12, 9, 0.06)',
  grove: 'rgba(4, 12, 9, 0.10)',
  play: 'rgba(4, 10, 8, 0.04)',
  finale: 'rgba(4, 12, 9, 0.08)',
};

export function ForestBackground({ scene }: { scene: ForestScene }) {
  return (
    <View pointerEvents="none" style={styles.root}>
      <Image source={art[scene]} resizeMode="cover" style={styles.image} />
      <View style={[styles.wash, { backgroundColor: overlay[scene] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: '#163544',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  wash: {
    ...StyleSheet.absoluteFill,
  },
});
