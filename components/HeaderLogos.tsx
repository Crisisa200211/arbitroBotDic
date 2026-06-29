import { Image, StyleSheet, View } from 'react-native';

export function HeaderLogos() {
  return (
    <View style={styles.container}>
      <View style={styles.logoFrame}>
        <Image
          resizeMode="contain"
          source={require('../assets/images/dteam.png')}
          style={styles.logoImage}
        />
      </View>
      <View style={styles.logoFrame}>
        <Image
          resizeMode="contain"
          source={require('../assets/images/utn.png')}
          style={styles.logoImage}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    width: '100%',
  },
  logoFrame: {
    alignItems: 'center',
    borderColor: 'none',
    borderRadius: 40,
    borderWidth: 2,
    height: 80,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 80,
  },
  logoImage: {
    height: 100,
    width: 95,
  },
});
