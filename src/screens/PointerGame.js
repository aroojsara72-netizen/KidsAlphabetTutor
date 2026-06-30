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
import { imageMap, gameAudioMap } from "./imageMap";

Sound.setCategory("Playback");

export default function PointerGame({ route, navigation }) {

  const { childId, selectedLevel } = route.params;

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  const [wrongAnswers, setWrongAnswers] = useState(0);

  const [questionCount, setQuestionCount] = useState(0);

  // ✅ TRACK CLICKED CORRECT OPTIONS
  const [selectedCorrect, setSelectedCorrect] = useState([]);

  const totalQuestions = 10;

  const level =
    selectedLevel === "Level 1"
      ? 1
      : 2;

  // ✅ FETCH QUESTION
  const fetchQuestion = async () => {

    try {

      const res = await fetch(
        `${BASE_URL}/game/pointer/${childId}/${level}`
      );

      const data = await res.json();

      console.log("POINTER DATA:", data);

      setQuestion(data?.question || "");

      setOptions(
        Array.isArray(data?.options)
          ? data.options
          : []
      );

      // ✅ RESET CLICKED ANSWERS
      setSelectedCorrect([]);

      // ✅ PLAY SOUND
      const correct = data?.options?.find(
        o => o.correct
      );

      const letter =
        correct?.name?.charAt(0)?.toUpperCase();

      if (letter) {
        playSound(letter);
      }

    } catch (err) {

      console.log("Fetch error:", err);

      setOptions([]);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  // ✅ PLAY SOUND
  const playSound = (letter) => {

    try {

      const source =
        gameAudioMap.PointerGame?.[letter];

      if (!source) {
        console.log("Sound not found:", letter);
        return;
      }

      const asset = resolveAssetSource(source);

      const sound = new Sound(
        asset.uri,
        null,
        (error) => {

          if (error) {
            console.log("Sound error:", error);
            return;
          }

          sound.play(() => {
            sound.release();
          });
        }
      );

    } catch (err) {

      console.log("Play sound crash:", err);
    }
  };

  // ✅ GET IMAGE
  const getImage = (item) => {

    if (!item) return null;

    const letter =
      item?.name?.charAt(0)?.toUpperCase();

    const path = item?.image || "";

    if (path.includes("EasyAnimals"))
      return imageMap.EasyAnimals?.[letter];

    if (path.includes("DifficultAnimals"))
      return imageMap.DifficultAnimals?.[letter];

    if (path.includes("EasyFruits"))
      return imageMap.EasyFruits?.[letter];

    if (path.includes("DifficultFruits"))
      return imageMap.DifficultFruits?.[letter];

    if (path.includes("EasyThings"))
      return imageMap.EasyThings?.[letter];

    if (path.includes("DifficultThings"))
      return imageMap.DifficultThings?.[letter];

    console.log("Image not found:", item.name);

    return null;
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
          GameID: 5,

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

  const targetLetter = question
    ?.split(":")[1]
    ?.trim()
    ?.charAt(0)
    ?.toUpperCase();

  const selectedLetter = item.name
    ?.charAt(0)
    ?.toUpperCase();

  // ✅ QUESTION COUNT
  const updatedCount =
    questionCount + 1;
    

  // ❌ WRONG ANSWER
  if (selectedLetter !== targetLetter) {

    const updatedWrong =
      wrongAnswers + 1;

    setWrongAnswers(updatedWrong);
    const updatedCount =questionCount + 1;

    setQuestionCount(updatedCount);

    Alert.alert("❌ Wrong!");

    // ✅ GAME FINISH
    if (
      updatedCount === totalQuestions
    ) {

      await saveGameProgress(
        score,
        correctAnswers,
        updatedWrong
      );

      Alert.alert(
        "🎉 Game Finished",

        `Correct Answers:
${correctAnswers}

Wrong Answers:
${updatedWrong}

Final Score:
${score}/${totalQuestions}`,

        [
          {
            text: "OK",
            onPress: () =>
              navigation.goBack()
          }
        ]
      );

      return;
    }

    // ✅ NEXT QUESTION
    setTimeout(() => {
      fetchQuestion();
    }, 1000);

    return;
  }

  // ✅ ALREADY CLICKED
  if (
    selectedCorrect.includes(
      item.name
    )
  ) {
    return;
  }

  // ✅ NEW CORRECT CLICK
  const updatedSelected = [
    ...selectedCorrect,
    item.name
  ];

  setSelectedCorrect(updatedSelected);

  Alert.alert("✅ Correct!");

  // ✅ TOTAL CORRECT OPTIONS
  const totalCorrectOptions =
    options.filter(
      o =>
        o.name
          ?.charAt(0)
          ?.toUpperCase() ===
        targetLetter
    );

  // ✅ ALL CORRECT CLICKED
  if (
    updatedSelected.length ===
    totalCorrectOptions.length
  ) {

    const updatedCorrect =
      correctAnswers + 1;

    const updatedScore =
      score + 1;

    setCorrectAnswers(
      updatedCorrect
    );

    setScore(updatedScore);

    setQuestionCount(
      updatedCount
    );

    setSelectedCorrect([]);

    // ✅ GAME FINISH
    if (
      updatedCount === totalQuestions
    ) {

      await saveGameProgress(
        updatedScore,
        updatedCorrect,
        wrongAnswers
      );

      Alert.alert(
        "🎉 Game Finished",

        `Correct Answers:
${updatedCorrect}

Wrong Answers:
${wrongAnswers}

Final Score:
${updatedScore}/${totalQuestions}`,

        [
          {
            text: "OK",
            onPress: () =>
              navigation.goBack()
          }
        ]
      );

      return;
    }

    // ✅ NEXT QUESTION
    setTimeout(() => {
      fetchQuestion();
    }, 1000);
  }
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
        <Text style={styles.title}>
          Pointer Game
        </Text>
      </View>

      {/* QUESTION */}
      <View style={styles.questionBox}>
        <Text style={styles.questionText}>
          {question || "Loading..."}
        </Text>
      </View>

      {/* OPTIONS */}
      <View style={styles.optionsContainer}>

        {Array.isArray(options) &&
        options.length > 0 ? (

          options.map((item, index) => {

            const isSelected =
              selectedCorrect.includes(item.name);

            return (

              <TouchableOpacity
                key={index}
                style={[
                  styles.card,
                  isSelected && styles.selectedCard
                ]}
                onPress={() => handleAnswer(item)}
              >

                <Image
                  source={getImage(item)}
                  style={styles.image}
                />

                <Text style={styles.cardText}>
                  {item.name}
                </Text>

              </TouchableOpacity>

            );
          })

        ) : (

          <Text style={{ color: "white" }}>
            No data available
          </Text>

        )}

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

  // ✅ HIGHLIGHT SELECTED CORRECT
  selectedCard: {
    backgroundColor: "#90EE90"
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