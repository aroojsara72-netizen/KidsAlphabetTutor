import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  FlatList,
  Alert,
  Modal
} from "react-native";

import Sound from "react-native-sound";
import resolveAssetSource from "react-native/Libraries/Image/resolveAssetSource";

import { imageMap, audioMap, wordMap } from "./imageMap";
import BASE_URL from "./config/api";

Sound.setCategory("Playback");

export default function CategoryScreen({ route }) {

  const { categoryName, selectedLevel, childId, categoryId } = route.params;

  const [unlockedIndex, setUnlockedIndex] = useState(0);
  const [playingIndex, setPlayingIndex] = useState(null);

  const [showCongrats, setShowCongrats] = useState(false);

  const soundRef = useRef(null);

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  // ✅ FOLDER SELECTION
  const getFolderKey = () => {

    if (categoryName === "Animals")
      return selectedLevel === "Level 1"
        ? "EasyAnimals"
        : "DifficultAnimals";

    if (categoryName === "Fruits")
      return selectedLevel === "Level 1"
        ? "EasyFruits"
        : "DifficultFruits";

    if (categoryName === "Things")
      return selectedLevel === "Level 1"
        ? "EasyThings"
        : "DifficultThings";

    return null;
  };

  const folderKey = getFolderKey();

  // ✅ LOAD SAVED PROGRESS
  useEffect(() => {
    loadProgress();
  }, [childId, categoryId]);

  const loadProgress = async () => {

    try {

      const levelNumber =
        selectedLevel === "Level 1" ? 1 : 2;

      const res = await fetch(
        `${BASE_URL}/progress/get/${childId}/${categoryId}/${levelNumber}`
      );

      const data = await res.json();

      console.log("DB DATA:", data);

      if (data && data.length > 0) {

        const completed = data.filter(
          x => x.SoundClicked === 1 || x.SoundClicked === true
        );

        if (completed.length > 0) {

          const max = Math.max(
            ...completed.map(x => x.AlphabetID)
          );

          setUnlockedIndex(max);

        } else {
          setUnlockedIndex(0);
        }

      } else {
        setUnlockedIndex(0);
      }

    } catch (err) {
      console.log("LOAD ERROR:", err);
    }
  };

  // ✅ PLAY SOUND + SAVE PROGRESS
  const playSound = (letter, index) => {

    if (index > unlockedIndex) {
      Alert.alert("Locked", "Complete previous card first!");
      return;
    }

    const audioSource = audioMap[folderKey]?.[letter];

    if (!audioSource) return;

    // STOP PREVIOUS SOUND
    if (soundRef.current) {
      soundRef.current.stop(() => {
        soundRef.current.release();
        soundRef.current = null;
      });
    }

    const asset = resolveAssetSource(audioSource);

    const sound = new Sound(asset.uri, null, error => {

      if (error) {
        console.log("SOUND ERROR:", error);
        return;
      }

      setPlayingIndex(index);

      sound.play(async () => {

        sound.release();

        setPlayingIndex(null);

        const word =
          wordMap[folderKey]?.[letter] || "Unknown";

        try {

          await fetch(`${BASE_URL}/progress/save`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              ChildID: childId,
              AlphabetID: index + 1,
              CategoryID: categoryId,
              IsUnlocked: true,
              WordExample: word,
              SoundClicked: true,
              LevelCompleted:
                selectedLevel === "Level 1" ? 1 : 2
            })
          });

          // ✅ NEXT CARD UNLOCK
          setUnlockedIndex(prev => {

            if (index === prev && prev < 25) {
              return prev + 1;
            }

            return prev;
          });

          // ✅ LEVEL COMPLETE MESSAGE
          if (
            index === 25 &&
            selectedLevel === "Level 1"
          ) {
            setShowCongrats(true);
          }

        } catch (err) {
          console.log("SAVE ERROR:", err);
        }

      });
    });

    soundRef.current = sound;
  };

  // ✅ CARD UI
  const renderItem = ({ item, index }) => {

    const isLocked = index > unlockedIndex;

    return (

      <TouchableOpacity
        style={[
          styles.card,
          isLocked && styles.lockedCard
        ]}
        disabled={isLocked}
        onPress={() => playSound(item, index)}
      >

        <Image
          source={imageMap[folderKey][item]}
          style={styles.image}
        />

        <Text style={styles.text}>
          {item}
        </Text>

        <Text style={styles.playText}>
          {isLocked
            ? "🔒 Locked"
            : playingIndex === index
            ? "🔊 Playing..."
            : "Tap to Play"}
        </Text>

      </TouchableOpacity>
    );
  };

  return (

    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.background}
    >

      <FlatList
        data={letters}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={{
          padding: 10,
          paddingBottom: 50
        }}
      />

      {/* ✅ CONGRATS POPUP */}
      <Modal
        visible={showCongrats}
        transparent
        animationType="fade"
      >

        <View style={styles.modalContainer}>

          <View style={styles.modalBox}>

            <Text style={styles.star}>
              ⭐ ⭐ ⭐
            </Text>

            <Text style={styles.congratsTitle}>
              Bravo!
            </Text>

            <Text style={styles.congratsText}>
              You completed Level 1 🎉
            </Text>

            <Text style={styles.unlockText}>
              Now you can unlock Level 2 🚀
            </Text>

            <TouchableOpacity
              style={styles.okButton}
              onPress={() => setShowCongrats(false)}
            >

              <Text style={styles.okText}>
                Awesome!
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

    </ImageBackground>
  );
}

const styles = StyleSheet.create({

  background: {
    flex: 1
  },

  card: {
    flex: 1,
    margin: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    elevation: 6,
    alignItems: "center",
    padding: 15
  },

  lockedCard: {
    opacity: 0.5
  },

  image: {
    width: 100,
    height: 100,
    resizeMode: "contain"
  },

  text: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10
  },

  playText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "bold",
    color: "#444"
  },

  // ✅ MODAL

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)"
  },

  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 25,
    padding: 30,
    alignItems: "center",
    elevation: 10
  },

  star: {
    fontSize: 40,
    marginBottom: 10
  },

  congratsTitle: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#ff9800"
  },

  congratsText: {
    fontSize: 22,
    marginTop: 12,
    fontWeight: "bold",
    textAlign: "center"
  },

  unlockText: {
    fontSize: 18,
    marginTop: 15,
    textAlign: "center",
    color: "#555"
  },

  okButton: {
    marginTop: 25,
    backgroundColor: "#4CAF50",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 15
  },

  okText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18
  }

});