import React, {
  useEffect,
  useState,
  useRef
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ImageBackground,
  ScrollView,
} from "react-native";

import Sound from "react-native-sound";

import resolveAssetSource from
"react-native/Libraries/Image/resolveAssetSource";

import BASE_URL from "./config/api";

import {
  gameAudioMap
} from "./imageMap";

Sound.setCategory("Playback");

const {
  height,
  width
} = Dimensions.get("window");

const ALPHABETS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#FFD93D",
  "#6C5CE7",
  "#FF8C42",
];

export default function BalloonGame({
  route,
}) {

  const { childId } =
    route.params;

  // ✅ STATES
  const [
    targetLetter,
    setTargetLetter
  ] = useState("A");

  const [
    score,
    setScore
  ] = useState(0);

  const [
    correctAnswers,
    setCorrectAnswers
  ] = useState(0);

  const [
    wrongAnswers,
    setWrongAnswers
  ] = useState(0);

  const [
    lives,
    setLives
  ] = useState(3);

  const [
    balloons,
    setBalloons
  ] = useState([]);

  const [
    gameOver,
    setGameOver
  ] = useState(false);

  const [
    showConfetti,
    setShowConfetti
  ] = useState(false);

  // ✅ PER-LETTER TRACKING
  const [
    letterStats,
    setLetterStats
  ] = useState({});

  // ✅ SOUND REF
  const soundRef =
    useRef(null);

  // ✅ RANDOM LETTER
  const randomLetter =
    () => {

    return ALPHABETS[
      Math.floor(
        Math.random() *
        ALPHABETS.length
      )
    ];
  };

  const playSound =
    (letter) => {

    try {

      const source =
        gameAudioMap
          .BalloonGame?.[
            letter
          ];

      if (!source) {
        return;
      }

      const asset =
        resolveAssetSource(
          source
        );
      if (
        soundRef.current
      ) {

        soundRef.current
          .stop();

        soundRef.current
          .release();

        soundRef.current =
          null;
      }

      const newSound =
        new Sound(
          asset.uri,
          null,
          (error) => {

            if (error) {
              console.log(
                "Sound Error:",
                error
              );

              return;
            }

            soundRef.current =
              newSound;

            newSound.play(
              () => {

              if (
                soundRef.current
              ) {

                soundRef.current
                  .release();

                soundRef.current =
                  null;
              }
            });
          }
        );

    } catch (err) {

      console.log(
        "PLAY SOUND ERROR:",
        err
      );
    }
  };

  useEffect(() => {

    playSound("A");

  }, []);

  const changeTargetLetter =
    () => {

    let nextLetter;

    do {

      nextLetter =
        randomLetter();

    } while (
      nextLetter ===
      targetLetter
    );

    playSound(
      nextLetter
    );

    setTargetLetter(
      nextLetter
    );
  };


  const updateLetterStat =
    (letter, type) => {

    setLetterStats(
      prev => {

      const existing =
        prev[letter] || {
          correct: 0,
          wrong: 0,
        };

      return {
        ...prev,
        [letter]: {
          correct:
            type === "correct"
              ? existing.correct + 1
              : existing.correct,

          wrong:
            type === "wrong"
              ? existing.wrong + 1
              : existing.wrong,
        },
      };
    });
  };

  const createBalloon =
    () => {

    if (gameOver)
      return;

    setBalloons(
      prev => {
      if (
        prev.length >= 7
      ) {
        return prev;
      }
      const targetExists =
        prev.some(
          b =>
            b.isTarget
        );

      let letter;

      let isTarget =
        false;

      if (
        !targetExists
      ) {

        letter =
          targetLetter;

        isTarget =
          true;
      }
      else {

        do {

          letter =
            randomLetter();

        } while (
          letter ===
          targetLetter
        );
      }

      const balloon = {

        id:
          Date.now() +
          Math.random(),

        letter,

        isTarget,

        left:
          Math.random() *
          (width - 80),

        color:
          COLORS[
            Math.floor(
              Math.random() *
              COLORS.length
            )
          ],

        position:
          new Animated
            .Value(
              height
            ),

        scale:
          new Animated
            .Value(1),

        opacity:
          new Animated
            .Value(1),

        popped: false,
      };

      animateBalloon(
        balloon
      );

      return [
        ...prev,
        balloon
      ];
    });
  };


  const animateBalloon =
    (balloon) => {

    Animated.timing(
      balloon.position,
      {
        toValue: -120,

        duration: 5000,

        useNativeDriver: true,
      }
    ).start(() => {
      setBalloons(
        prev =>
          prev.filter(
            b =>
              b.id !==
              balloon.id
          )
      );
      if (
        balloon.isTarget &&
        !balloon.popped &&
        !gameOver
      ) {

        const newLives =
          lives - 1;

        setLives(
          newLives
        );
        setWrongAnswers(
          prev =>
            prev + 1
        );
        updateLetterStat(
          balloon.letter,
          "wrong"
        );
        if (
          newLives <= 0
        ) {

          saveGameProgress(
            score,
            correctAnswers,
            wrongAnswers +
              1,
            letterStats  
          );

          setGameOver(
            true
          );

          return;
        }

        changeTargetLetter();
      }
    });
  };

  useEffect(() => {

    if (gameOver)
      return;

    const interval =
      setInterval(() => {

        createBalloon();

      }, 1200);

    return () =>
      clearInterval(
        interval
      );

  }, [
    targetLetter,
    gameOver
  ]);


  const popBalloon =
    (balloon) => {

    if (gameOver)
      return;

    const correct =
      balloon.isTarget;

    balloon.popped =
      true;

    Animated.parallel([

      Animated.timing(
        balloon.scale,
        {
          toValue: 1.8,
          duration: 200,
          useNativeDriver: true,
        }
      ),

      Animated.timing(
        balloon.opacity,
        {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }
      ),

    ]).start(() => {
      setBalloons(
        prev =>
          prev.filter(
            b =>
              b.id !==
              balloon.id
          )
      );

      // ✅ CORRECT
      if (correct) {

        setScore(
          prev =>
            prev + 1
        );

        setCorrectAnswers(
          prev =>
            prev + 1
        );

        updateLetterStat(
          balloon.letter,
          "correct"
        );

        setShowConfetti(
          true
        );

        setTimeout(
          () => {

          setShowConfetti(
            false
          );

        }, 700);
        setBalloons(
          prev =>
            prev.filter(
              b =>
                !b.isTarget
            )
        );

        changeTargetLetter();
      }

      else {

        const newLives =
          lives - 1;

        setLives(
          newLives
        );
        setWrongAnswers(
          prev =>
            prev + 1
        );
        updateLetterStat(
          balloon.letter,
          "wrong"
        );

        if (
          newLives <= 0
        ) {

          saveGameProgress(
            score,
            correctAnswers,
            wrongAnswers +
              1,
            letterStats

          );

          setGameOver(
            true
          );
        }
      }
    });
  };

const saveGameProgress = async (
  finalScore,
  correct,
  wrong,
  stats        
) => {
  try {
    const response = await fetch(
      `${BASE_URL}/attempts/add`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ChildID:       childId,
          GameID:        7,
          Date:          new Date()
                           .toISOString()
                           .split("T")[0],
          Score:         finalScore,
          CorrectAnswers: correct,
          WrongAnswers:  wrong,
          ScreenTime:    120,
        }),
      }
    );

    const data = await response.json();
    if (data?.AttemptID) {
      await saveLetterStats(
        data.AttemptID,
        stats
      );
    }

  } catch (err) {
    console.log("SAVE ERROR:", err);
  }
};
const saveLetterStats = async (
  attemptId,
  stats
) => {
  try {
    const payload = Object.keys(stats).map(
      letter => ({
        AttemptID:    attemptId,
        ChildID:      childId,
        GameID:       7,
        Alphabet:     letter,
        CorrectCount: stats[letter].correct,
        WrongCount:   stats[letter].wrong,
      })
    );

    await fetch(
      `${BASE_URL}/gameresult/save`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

  } catch (err) {
    console.log("LETTER STATS ERROR:", err);
  }
};


  const restartGame =
    () => {

    setScore(0);

    setCorrectAnswers(
      0
    );

    setWrongAnswers(
      0
    );

    setLives(3);

    setBalloons([]);

    setGameOver(
      false
    );

    setTargetLetter(
      "A"
    );

    // ✅ RESET LETTER STATS
    setLetterStats({});
  };

  return (

    <ImageBackground
      source={require(
        "../assests/background.png"
      )}
      style={
        styles.container
      }
      resizeMode="cover"
    >

      {/* TITLE */}
      <View
        style={
          styles.titleBox
        }
      >

        <Text
          style={
            styles.title
          }
        >
          Balloon Game
        </Text>

      </View>

      {/* SCORE */}
      <View
        style={
          styles.scoreBox
        }
      >

        <Text
          style={
            styles.score
          }
        >
          ⭐ {score}
        </Text>

      </View>

      {/* LIVES */}
      <View
        style={
          styles.livesBox
        }
      >

        <Text
          style={
            styles.livesText
          }
        >
          ❤️ {lives}
        </Text>

      </View>

      {/* TARGET */}
      <View
        style={
          styles.targetBox
        }
      >

        <Text
          style={
            styles.targetText
          }
        >
          Pop "
          {
            targetLetter
          }
          " Balloon
        </Text>

      </View>

      {/* CONFETTI */}
      {showConfetti && (

        <Text
          style={
            styles.confetti
          }
        >
          🎉✨🎉
        </Text>
      )}

      {/* BALLOONS */}
      {!gameOver &&
        balloons.map(
          balloon => (

          <Animated.View
            key={
              balloon.id
            }
            style={[
              styles.balloon,
              {
                left:
                  balloon.left,

                transform: [
                  {
                    translateY:
                      balloon.position,
                  },
                  {
                    scale:
                      balloon.scale,
                  },
                ],

                opacity:
                  balloon.opacity,
              },
            ]}
          >

            <TouchableOpacity
              style={[
                styles.circle,
                {
                  backgroundColor:
                    balloon.color,
                },
              ]}
              onPress={() =>
                popBalloon(
                  balloon
                )
              }
            >

              <Text
                style={
                  styles.letter
                }
              >
                {
                  balloon.letter
                }
              </Text>

            </TouchableOpacity>

            <View
              style={
                styles.string
              }
            />

          </Animated.View>
        ))}

      {/* GAME OVER */}
      {gameOver && (

        <View
          style={
            styles.gameOverBox
          }
        >

          <Text
            style={
              styles.gameOverTitle
            }
          >
            Game Over 😢
          </Text>

          {/* STARS */}
          <Text
            style={
              styles.starsText
            }
          >
            {score >= 10
              ? "⭐⭐⭐"
              : score >= 5
              ? "⭐⭐"
              : "⭐"}
          </Text>

          <Text
            style={
              styles.finalScore
            }
          >
            Score: {score}
          </Text>

          {/* TABLE HEADER */}
          <View
            style={
              styles.tableHeader
            }
          >

            <Text
              style={[
                styles.tableHeadCell,
                styles.colLetter,
              ]}
            >
              Letter
            </Text>

            <Text
              style={[
                styles.tableHeadCell,
                styles.colCorrect,
              ]}
            >
              ✓ Correct
            </Text>

            <Text
              style={[
                styles.tableHeadCell,
                styles.colWrong,
              ]}
            >
              ✗ Wrong
            </Text>

          </View>

          <View
            style={
              styles.divider
            }
          />

          {/* TABLE ROWS */}
          <ScrollView
            style={
              styles.tableScroll
            }
            showsVerticalScrollIndicator={
              true
            }
          >

            {Object.keys(
              letterStats
            )
              .sort()
              .map(letter => {

              const stat =
                letterStats[
                  letter
                ];

              return (

                <View
                  key={letter}
                  style={
                    styles.tableRow
                  }
                >

                  <Text
                    style={[
                      styles.tableCell,
                      styles.colLetter,
                      styles.letterLabel,
                    ]}
                  >
                    {letter}
                  </Text>

                  <Text
                    style={[
                      styles.tableCell,
                      styles.colCorrect,
                      styles.correctValue,
                    ]}
                  >
                    {stat.correct}
                  </Text>

                  <Text
                    style={[
                      styles.tableCell,
                      styles.colWrong,
                      stat.wrong === 0
                        ? styles.noValue
                        : styles.wrongValue,
                    ]}
                  >
                    {stat.wrong === 0
                      ? "No wrong"
                      : stat.wrong}
                  </Text>

                </View>
              );
            })}

          </ScrollView>

          <TouchableOpacity
            style={
              styles.retryBtn
            }
            onPress={
              restartGame
            }
          >

            <Text
              style={
                styles.retryText
              }
            >
              Play Again ▶
            </Text>

          </TouchableOpacity>

        </View>
      )}

    </ImageBackground>
  );
}

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
    },

    titleBox: {
      marginTop: 60,

      alignSelf:
        "center",

      backgroundColor:
        "#28a745",

      padding: 10,

      borderRadius: 20,
    },

    title: {
      color: "#fff",

      fontWeight: "bold",

      fontSize: 18,
    },

    scoreBox: {
      position:
        "absolute",

      top: 60,

      right: 20,

      backgroundColor:
        "#FFD700",

      padding: 10,

      borderRadius: 20,
    },

    score: {
      fontWeight: "bold",
    },

    livesBox: {
      position:
        "absolute",

      top: 60,

      left: 20,

      backgroundColor:
        "#fff",

      padding: 10,

      borderRadius: 20,
    },

    livesText: {
      fontWeight: "bold",
    },

    targetBox: {
      position:
        "absolute",

      bottom: 60,

      alignSelf:
        "center",

      backgroundColor:
        "#fff",

      padding: 15,

      borderRadius: 15,
    },

    targetText: {
      fontWeight: "bold",

      fontSize: 18,
    },

    confetti: {
      position:
        "absolute",

      top: 150,

      alignSelf:
        "center",

      fontSize: 30,
    },

    balloon: {
      position:
        "absolute",

      alignItems:
        "center",
    },

    circle: {
      width: 60,

      height: 80,

      borderRadius: 40,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    string: {
      width: 2,

      height: 40,

      backgroundColor:
        "#333",
    },

    letter: {
      color: "#fff",

      fontWeight: "bold",

      fontSize: 18,
    },

    gameOverBox: {
      position:
        "absolute",

      top: "10%",

      alignSelf:
        "center",

      backgroundColor:
        "#fff",

      padding: 25,

      borderRadius: 20,

      alignItems:
        "center",

      elevation: 10,

      width: width * 0.85,

      maxHeight:
        height * 0.78,
    },

    gameOverTitle: {
      fontSize: 22,

      fontWeight: "bold",

      marginBottom: 6,
    },

    starsText: {
      fontSize: 28,

      marginBottom: 6,
    },

    finalScore: {
      fontSize: 16,

      fontWeight: "bold",

      marginBottom: 12,

      color: "#333",
    },

    tableHeader: {
      flexDirection:
        "row",

      width: "100%",

      paddingHorizontal: 4,

      marginBottom: 4,
    },

    tableHeadCell: {
      fontWeight: "bold",

      fontSize: 14,

      color: "#333",
    },

    divider: {
      width: "100%",

      height: 1,

      backgroundColor:
        "#ccc",

      marginBottom: 4,
    },

    tableScroll: {
      width: "100%",

      maxHeight:
        height * 0.35,

      marginBottom: 14,
    },

    tableRow: {
      flexDirection:
        "row",

      width: "100%",

      paddingVertical: 6,

      paddingHorizontal: 4,

      borderBottomWidth: 1,

      borderBottomColor:
        "#eee",
    },

    tableCell: {
      fontSize: 14,
    },

    colLetter: {
      flex: 1,
    },

    colCorrect: {
      flex: 2,

      textAlign:
        "center",
    },

    colWrong: {
      flex: 2,

      textAlign:
        "center",
    },

    letterLabel: {
      fontWeight: "bold",

      color: "#333",

      fontSize: 15,
    },

    correctValue: {
      color: "#28a745",

      fontWeight: "bold",
    },

    wrongValue: {
      color: "#dc3545",

      fontWeight: "bold",
    },

    noValue: {
      color: "#999",

      fontStyle: "italic",
    },

    retryBtn: {
      backgroundColor:
        "#28a745",

      paddingHorizontal: 30,

      paddingVertical: 12,

      borderRadius: 25,
    },

    retryText: {
      color: "#fff",

      fontWeight: "bold",

      fontSize: 16,
    },

});