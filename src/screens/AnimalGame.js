import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  Alert
} from "react-native";

import Sound from "react-native-sound";
import resolveAssetSource from "react-native/Libraries/Image/resolveAssetSource";

import BASE_URL from "./config/api";
import { gameAudioMap } from "./imageMap";
import { imageMap } from "./imageMap";

Sound.setCategory("Playback");

export default function AnimalGame({ route, navigation }) {

  const { childId, selectedLevel } = route.params;

  const [question, setQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  // ✅ GAME LIMIT
  const [questionCount, setQuestionCount] = useState(0);
  const totalQuestions = 10;

  const level = selectedLevel === "Level 1" ? 1 : 2;

  const folderKey =
    selectedLevel === "Level 1"
      ? "EasyAnimals"
      : "DifficultAnimals";

  // ✅ FETCH QUESTION
  const fetchQuestion = async () => {
    try {

      const res = await fetch(
        `${BASE_URL}/game/animal/${childId}/${level}`
      );

      const data = await res.json();

      console.log("GAME DATA:", data);

      setQuestion(data.question);
      setOptions(data.options);

      // ✅ AUTO PLAY SOUND
      const correctOption = data.options.find(o => o.correct);

      if (correctOption) {
        playSound(correctOption.letter);
      }

    } catch (err) {
      console.log("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  // ✅ PLAY SOUND
  const playSound = (letter) => {

    try {

      const source = gameAudioMap[folderKey]?.[letter];

      if (!source) {
        console.log("Sound not found:", letter);
        return;
      }

      const asset = resolveAssetSource(source);

      const sound = new Sound(asset.uri, null, (error) => {

        if (error) {
          console.log("Sound error:", error);
          return;
        }

        sound.play(() => {
          sound.release();
        });

      });

    } catch (err) {
      console.log("Play sound crash:", err);
    }
  };

  // ✅ SAVE GAME PROGRESS
const saveGameProgress = async (
  finalScore,
  correct,
  wrong
) => {

  try {

    const response = await fetch(
      `${BASE_URL}/attempts/add`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ChildID: childId,
          GameID: 6,
          Date: new Date()
            .toISOString()
            .split("T")[0],

          Score: finalScore,

          CorrectAnswers: correct,
          WrongAnswers: wrong,

          ScreenTime: 120
        })
      }
    );

    const data = await response.text();

    console.log(data);

  } catch (err) {

    console.log(err);
  }
};
  // ✅ HANDLE ANSWER
const handleAnswer = async (item) => {

  let updatedScore = score;
  let updatedCorrect = correctAnswers;
  let updatedWrong = wrongAnswers;

  // ✅ CORRECT ANSWER
  if (item.correct) {

    updatedScore = score + 1;
    updatedCorrect = correctAnswers + 1;

    setScore(updatedScore);
    setCorrectAnswers(updatedCorrect);

    Alert.alert("✅ Correct!");

  } else {

    // ✅ WRONG ANSWER
    updatedWrong = wrongAnswers + 1;

    setScore(updatedScore);
    setWrongAnswers(updatedWrong);

    Alert.alert("❌ Wrong!");

  }

  const updatedCount = questionCount + 1;

  setQuestionCount(updatedCount);

  // ✅ GAME FINISH
  if (updatedCount === totalQuestions) {

    Alert.alert(
      "🎉 Game Finished",
      `Correct Answers: ${updatedCorrect}
Wrong Answers: ${updatedWrong}

Final Score: ${updatedScore}/${totalQuestions}`
    );

    await saveGameProgress(
      updatedScore,
      updatedCorrect,
      updatedWrong
    );

    navigation.goBack();

    return;
  }

  setTimeout(() => {
    fetchQuestion();
  }, 1000);
};

  // ✅ GET IMAGE
  const getImage = (name) => {

    const letter = name?.charAt(0)?.toUpperCase();

    return imageMap[folderKey]?.[letter];
  };

  return (
    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.container}
      resizeMode="cover"
    >

      {/* SCORE */}
      <View style={styles.scoreBox}>
        <Text style={styles.scoreText}>
          ⭐ {score}/{totalQuestions}
        </Text>
      </View>

      {/* TITLE */}
      <View style={styles.titleBox}>
        <Text style={styles.title}>Animal Game</Text>
      </View>

      {/* QUESTION */}
      <View style={styles.questionBox}>
        <Text style={styles.questionText}>
          {question || "Loading..."}
        </Text>
      </View>

      {/* OPTIONS */}
      <View style={styles.optionsContainer}>

        {options.map((item, index) => (

          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => handleAnswer(item)}
          >

            <Image
              source={getImage(item.name)}
              style={styles.image}
            />

            <Text style={styles.cardText}>
              {item.name}
            </Text>

          </TouchableOpacity>

        ))}

      </View>

    </ImageBackground>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1
  },

  titleBox: {
    marginTop: 80,
    alignSelf: "center",
    backgroundColor: "#28a745",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold"
  },

  questionBox: {
    marginTop: 30,
    alignSelf: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    width: "80%"
  },

  questionText: {
    color: "#000",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold"
  },

  optionsContainer: {
    marginTop: 40,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center"
  },

  card: {
    width: 140,
    height: 140,
    backgroundColor: "#fff",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    margin: 10,
    elevation: 5
  },

  image: {
    width: 80,
    height: 80,
    resizeMode: "contain"
  },

  cardText: {
    marginTop: 5,
    fontWeight: "bold",
    color: "#1e3a8a"
  },

  scoreBox: {
    position: "absolute",
    top: 110,
    right: 20,
    backgroundColor: "#d172c0",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 5
  },

  scoreText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16
  }

});