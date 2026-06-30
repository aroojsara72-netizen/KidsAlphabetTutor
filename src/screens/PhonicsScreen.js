import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  FlatList,
} from "react-native";

import Sound from "react-native-sound";
import axios from "axios";

import BASE_URL from "./config/api";

Sound.setCategory("Playback");

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function PhonicsScreen({ route }) {

  const { childId } = route.params;

  const [unlockedIndex, setUnlockedIndex] = useState(0);
  const [playingIndex, setPlayingIndex] = useState(null);

  const soundRef = useRef(null);

  // ====================================
  // LOAD SAVED PHONICS PROGRESS
  // ====================================
  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {

    try {

      const response = await axios.get(
        `${BASE_URL}/progress/get/${childId}/4/0`
      );

      console.log("Saved Progress:", response.data);

      if (response.data.length > 0) {

        // LAST SAVED ALPHABET
        const lastAlphabetID =
          response.data[response.data.length - 1].AlphabetID;

        // NEXT LETTER UNLOCK
        setUnlockedIndex(lastAlphabetID);

      } else {

        // ONLY A unlocked initially
        setUnlockedIndex(0);
      }

    } catch (error) {

      console.log("Load Progress Error:", error);
    }
  };

  // ====================================
  // SAVE PROGRESS
  // ====================================
  const saveProgress = async (letter, index) => {

    try {

      await axios.post(`${BASE_URL}/progress/save`, {
        ChildID: childId,
        AlphabetID: index + 1,
        CategoryID: 4, // PHONICS
        LevelCompleted: 0, // NO LEVEL SYSTEM
        WordExample: letter,
      });

      console.log("Progress Saved");

    } catch (error) {

      console.log("Save Progress Error:", error);
    }
  };

  // ====================================
  // PLAY SOUND
  // ====================================
  const playSound = (letter, index) => {

    // LOCK CHECK
    if (index > unlockedIndex) return;

    // STOP PREVIOUS SOUND
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current.release();
    }

    const soundFile = letter.toLowerCase() + ".mp3";

    console.log("Loading:", soundFile);

    const sound = new Sound(
      soundFile,
      Sound.MAIN_BUNDLE,
      (error) => {

        if (error) {
          console.log("Error loading sound:", error);
          return;
        }

        sound.play(() => {

          sound.release();

          setPlayingIndex(null);

          // SAVE ONLY FIRST TIME
          if (index === unlockedIndex) {

            saveProgress(letter, index);

            // UNLOCK NEXT LETTER
            if (unlockedIndex < letters.length - 1) {

              setUnlockedIndex(unlockedIndex + 1);
            }
          }
        });
      }
    );

    soundRef.current = sound;

    setPlayingIndex(index);
  };

  // ====================================
  // RENDER EACH LETTER
  // ====================================
  const renderItem = ({ item, index }) => {

    const isLocked = index > unlockedIndex;

    return (

      <View style={styles.card}>

        <Text style={styles.letter}>
          {item}
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            isLocked && styles.lockedButton,
          ]}
          disabled={isLocked}
          onPress={() => playSound(item, index)}
        >

          <Text style={styles.buttonText}>

            {
              isLocked
                ? "🔒 Locked"
                : playingIndex === index
                  ? "Playing..."
                  : "Play"
            }

          </Text>

        </TouchableOpacity>

      </View>
    );
  };

  // ====================================
  // UI
  // ====================================
  return (

    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.background}
      resizeMode="cover"
    >

      <FlatList
        data={letters}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        numColumns={3}
        contentContainerStyle={styles.listContainer}
      />

    </ImageBackground>
  );
}

const styles = StyleSheet.create({

  background: {
    flex: 1,
  },

  listContainer: {
    paddingVertical: 20,
    paddingHorizontal: 10,
  },

  card: {
    flex: 1,
    margin: 8,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    elevation: 6,
    alignItems: "center",
    paddingVertical: 20,
  },

  letter: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 10,
  },

  button: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },

  lockedButton: {
    backgroundColor: "gray",
  },

  buttonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },

});