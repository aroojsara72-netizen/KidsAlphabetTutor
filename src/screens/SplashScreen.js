import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground
} from 'react-native';

export default function SplashScreen({ navigation }) {

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.logoRow}>
          <Text style={styles.icon}>🐱</Text>
          <Text style={styles.abc}>A B</Text>
          <Text style={styles.icon}>🦁</Text>
        </View>

        <Text style={styles.title}>
          Kids <Text style={styles.highlight}>Alphabet</Text> Tutor
        </Text>

        <View style={styles.letterRow}>
          <View style={[styles.letterBox, { backgroundColor: '#FF6B81' }]}>
            <Text style={styles.letter}>A</Text>
          </View>

          <View style={[styles.letterBox, { backgroundColor: '#FFD93D' }]}>
            <Text style={styles.letter}>B</Text>
          </View>

          <View style={[styles.letterBox, { backgroundColor: '#2e9133' }]}>
            <Text style={styles.letter}>C</Text>
          </View>
        </View>

      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },

  overlay: {
    alignItems: 'center',
    justifyContent: 'center'
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },

  icon: {
    fontSize: 45
  },

  abc: {
    fontSize: 38,
    fontWeight: 'bold',
    marginHorizontal: 10,
    color: '#000'
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#000'
  },

  highlight: {
    color: '#FFD700'
  },

  letterRow: {
    flexDirection: 'row'
  },

  letterBox: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5
  },

  letter: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold'
  }
});
