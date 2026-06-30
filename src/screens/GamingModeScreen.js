import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  Alert
} from 'react-native';

import BASE_URL from "./config/api";

export default function GamingModeScreen({ route, navigation }) {

  const { childId, childName, avatar } = route.params;

  // ==========================
  // CHECK GAME LOCK
  // ==========================
  const openGame = async (gameName, screenName) => {

    try {

      const response = await fetch(
        `${BASE_URL}/GameLock/${childId}`
      );

      const data = await response.json();

      const game = data.find(
        item => item.GameName === gameName
      );

      if (game && game.IsLocked) {

        Alert.alert(
          "🔒 Game Locked",
          "This game has been locked by your parent."
        );

        return;
      }

      navigation.navigate(screenName, {
        childId,
        childName,
        avatar
      });

    }

    catch (err) {

      console.log(err);

      Alert.alert(
        "Error",
        "Unable to connect to server."
      );

    }

  };

  return (

    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >

      {/* BACK BUTTON */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>⬅</Text>
      </TouchableOpacity>

      {/* TITLE */}
      <View style={styles.titleBox}>
        <Text style={styles.title}>
          Game Mode
        </Text>
      </View>

      {/* GAMES */}

      <View style={styles.gamesContainer}>

        {/* ANIMAL GAME */}

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            openGame(
              "Animal Game",
              "AnimalGame"
            )
          }
        >

          <Image
            source={require('../assests/animal.png')}
            style={styles.icon}
          />

          <Text style={styles.cardText}>
            Animal Game
          </Text>

        </TouchableOpacity>

        {/* BALLOON GAME */}

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            openGame(
              "Balloon Game",
              "BalloonGame"
            )
          }
        >

          <Image
            source={require('../assests/ballon.png')}
            style={styles.icon}
          />

          <Text style={styles.cardText}>
            Balloon Game
          </Text>

        </TouchableOpacity>

        {/* POINTER GAME */}

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            openGame(
              "Pointer Game",
              "PointerGame"
            )
          }
        >

          <Image
            source={require('../assests/pointer.png')}
            style={styles.icon}
          />

          <Text style={styles.cardText}>
            Pointer Game
          </Text>

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            openGame(
              "Rocket Game",
              "RocketGame"
            )
          }
        >

          <Image
            source={require('../assests/rocket.png')}
            style={styles.icon}
          />

          <Text style={styles.cardText}>
            Rocket Game
          </Text>

        </TouchableOpacity>

      </View>

    </ImageBackground>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1
  },

  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: '#FFA500',
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 10
  },

  backText: {
    color: '#fff',
    fontSize: 20
  },

  titleBox: {
    marginTop: 80,
    alignSelf: 'center',
    backgroundColor: '#28a745',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25
  },

  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  },

  gamesContainer: {
    marginTop: 40,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    paddingHorizontal: 10
  },

  card: {
    width: 150,
    height: 160,
    backgroundColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 5
  },

  icon: {
    width: 90,
    height: 90,
    resizeMode: 'contain'
  },

  cardText: {
    marginTop: 8,
    fontWeight: 'bold',
    color: '#1e3a8a',
    textAlign: 'center'
  }

});