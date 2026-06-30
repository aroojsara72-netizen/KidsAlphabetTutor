import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ImageBackground,
  ScrollView,
  SafeAreaView,
} from "react-native";
import Sound from "react-native-sound";
import resolveAssetSource from "react-native/Libraries/Image/resolveAssetSource";
import BASE_URL from "./config/api";
import { gameAudioMap } from "./imageMap";

Sound.setCategory("Playback");

const { height, width } = Dimensions.get("window");

const ALPHABETS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const COLORS = [
  { body: "#E74C3C", fin: "#C0392B", window: "#FADBD8" },
  { body: "#3498DB", fin: "#2980B9", window: "#D6EAF8" },
  { body: "#9B59B6", fin: "#8E44AD", window: "#E8DAEF" },
  { body: "#1ABC9C", fin: "#17A589", window: "#D1F2EB" },
];

// ── helpers ──────────────────────────────────────────────────────────────────

function randomLetter(exclude = []) {
  let l;
  do {
    l = ALPHABETS[Math.floor(Math.random() * 26)];
  } while (exclude.includes(l));
  return l;
}

function generateRound(target) {
  const distractors = [];
  while (distractors.length < 3) {
    const l = randomLetter([target, ...distractors]);
    distractors.push(l);
  }
  const letters = [target, ...distractors].sort(() => Math.random() - 0.5);
  return letters.map((letter, i) => ({
    id: Math.random().toString(),
    letter,
    isTarget: letter === target,
    color: COLORS[i],
    slot: i,
    state: "idle", // idle | shooting | wrong | gone
  }));
}

// ── Rocket drawn with Views ───────────────────────────────────────────────────

function RocketView({ color, letter }) {
  return (
    <View style={{ alignItems: "center" }}>
      {/* Pointy nose cone — triangle using border trick */}
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 26,
          borderRightWidth: 26,
          borderBottomWidth: 48,
          borderLeftColor: "transparent",
          borderRightColor: "transparent",
          borderBottomColor: color.body,
          marginBottom: -2,
          zIndex: 2,
        }}
      />
      {/* Body */}
      <View
        style={{
          width: 52,
          height: 70,
          backgroundColor: color.body,
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
        }}
      >
        {/* Window */}
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: color.window,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 3,
            borderColor: "white",
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "bold", color: color.body }}>
            {letter}
          </Text>
        </View>
      </View>

      {/* Fins row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          marginTop: -6,
          zIndex: 1,
        }}
      >
        <View
          style={{
            width: 18,
            height: 28,
            backgroundColor: color.fin,
            borderBottomLeftRadius: 10,
            marginRight: -4,
          }}
        />
        <View
          style={{
            width: 28,
            height: 16,
            backgroundColor: color.fin,
            borderBottomLeftRadius: 6,
            borderBottomRightRadius: 6,
          }}
        />
        <View
          style={{
            width: 18,
            height: 28,
            backgroundColor: color.fin,
            borderBottomRightRadius: 10,
            marginLeft: -4,
          }}
        />
      </View>

      {/* Flame */}
      <View style={{ alignItems: "center", marginTop: -2 }}>
        <View
          style={{
            width: 16,
            height: 22,
            borderRadius: 8,
            backgroundColor: "#FFA500",
          }}
        />
        <View
          style={{
            width: 9,
            height: 12,
            borderRadius: 5,
            backgroundColor: "#FFD700",
            marginTop: -14,
          }}
        />
      </View>
    </View>
  );
}

// ── Animated rocket slot ──────────────────────────────────────────────────────

function RocketSlot({ rocket, onPress, disabled }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity    = useRef(new Animated.Value(1)).current;
  const shakeX     = useRef(new Animated.Value(0)).current;
  const handledState = useRef("idle");

  useEffect(() => {
    if (rocket.state === "shooting" && handledState.current !== "shooting") {
      handledState.current = "shooting";
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -(height + 200),
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }

    if (rocket.state === "wrong" && handledState.current !== "wrong") {
      handledState.current = "wrong";
      Animated.sequence([
        Animated.timing(shakeX, { toValue: -10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue:  10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue:  -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue:   8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue:   0, duration: 60, useNativeDriver: true }),
      ]).start(() => {
        handledState.current = "idle";
      });
    }

    if (rocket.state === "gone") {
      opacity.setValue(0);
    }
  }, [rocket.state]);

  const isDisabled =
    disabled ||
    rocket.state === "shooting" ||
    rocket.state === "gone";

  return (
    <Animated.View
      style={{
        transform: [{ translateY }, { translateX: shakeX }],
        opacity,
        alignItems: "center",
      }}
    >
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => !isDisabled && onPress(rocket)}
        disabled={isDisabled}
      >
        <RocketView color={rocket.color} letter={rocket.letter} />
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Main Game ─────────────────────────────────────────────────────────────────

export default function RocketGame({ route }) {
  const childId = route?.params?.childId ?? null;

  const [targetLetter, setTargetLetter] = useState(() => randomLetter());
  const [rockets,      setRockets]      = useState([]);
  const [score,        setScore]        = useState(0);
  const [lives,        setLives]        = useState(3);
  const [gameOver,     setGameOver]     = useState(false);
  const [letterStats,  setLetterStats]  = useState({});
  const [roundLocked,  setRoundLocked]  = useState(false);
  const [feedbackMsg,  setFeedbackMsg]  = useState("");
  const feedbackOpacity = useRef(new Animated.Value(0)).current;

  const soundRef   = useRef(null);
  const livesRef   = useRef(3);
  const scoreRef   = useRef(0);
  const correctRef = useRef(0);
  const wrongRef   = useRef(0);
  const statsRef   = useRef({});
  const gameOverRef = useRef(false);
  const targetRef  = useRef(targetLetter);

  // ── sound ──────────────────────────────────────────────────────────────────
  const playSound = useCallback((letter) => {
    try {
      const source = gameAudioMap?.BalloonGame?.[letter];
      if (!source) return;
      const asset = resolveAssetSource(source);
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
        soundRef.current = null;
      }
      const snd = new Sound(asset.uri, null, (err) => {
        if (err) return;
        soundRef.current = snd;
        snd.play(() => {
          snd.release();
          soundRef.current = null;
        });
      });
    } catch (e) {
      console.log(e);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
      }
    };
  }, []);

  // ── feedback flash ──────────────────────────────────────────────────────────
  const showFeedback = (msg) => {
    setFeedbackMsg(msg);
    feedbackOpacity.setValue(1);
    Animated.timing(feedbackOpacity, {
      toValue: 0,
      duration: 900,
      delay: 300,
      useNativeDriver: true,
    }).start();
  };

  // ── start round ────────────────────────────────────────────────────────────
  const startRound = useCallback((target) => {
    setRockets(generateRound(target));
    setRoundLocked(false);
    playSound(target);
  }, [playSound]);

  useEffect(() => {
    startRound(targetLetter);
  }, []);

  // ── stat helper ────────────────────────────────────────────────────────────
  const updateStat = (letter, type) => {
    setLetterStats((prev) => {
      const ex = prev[letter] || { correct: 0, wrong: 0 };
      const updated = {
        ...prev,
        [letter]: {
          correct: type === "correct" ? ex.correct + 1 : ex.correct,
          wrong:   type === "wrong"   ? ex.wrong   + 1 : ex.wrong,
        },
      };
      statsRef.current = updated;
      return updated;
    });
  };

  // ── press handler ──────────────────────────────────────────────────────────
  const handlePress = useCallback((rocket) => {
    if (roundLocked || gameOverRef.current) return;
    if (rocket.state !== "idle") return;

    if (rocket.isTarget) {
      // ✅ Correct — shoot it up, hide others, start next round
      setRoundLocked(true);
      showFeedback("🎉 Correct!");

      setRockets((prev) =>
        prev.map((r) =>
          r.id === rocket.id
            ? { ...r, state: "shooting" }
            : { ...r, state: "gone" }
        )
      );

      scoreRef.current   += 1;
      correctRef.current += 1;
      setScore(scoreRef.current);
      updateStat(rocket.letter, "correct");

      setTimeout(() => {
        const next = randomLetter([rocket.letter]);
        targetRef.current = next;
        setTargetLetter(next);
        startRound(next);
      }, 850);

    } else {
      // ❌ Wrong — shake, lose a life, keep playing
      showFeedback("❌ Wrong!");

      setRockets((prev) =>
        prev.map((r) =>
          r.id === rocket.id ? { ...r, state: "wrong" } : r
        )
      );

      // reset shake state back to idle
      setTimeout(() => {
        setRockets((prev) =>
          prev.map((r) =>
            r.id === rocket.id && r.state === "wrong"
              ? { ...r, state: "idle" }
              : r
          )
        );
      }, 420);

      livesRef.current -= 1;
      wrongRef.current += 1;
      setLives(livesRef.current);
      updateStat(rocket.letter, "wrong");

      if (livesRef.current <= 0) {
        gameOverRef.current = true;
        setGameOver(true);
        saveGameProgress(
          scoreRef.current,
          correctRef.current,
          wrongRef.current,
          statsRef.current
        );
      }
    }
  }, [roundLocked, startRound]);

  // ── save progress ──────────────────────────────────────────────────────────
  const saveGameProgress = async (finalScore, correct, wrong, stats) => {
    try {
      const res = await fetch(`${BASE_URL}/attempts/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ChildID: childId,
          GameID: 8,
          Date: new Date().toISOString().split("T")[0],
          Score: finalScore,
          CorrectAnswers: correct,
          WrongAnswers: wrong,
          ScreenTime: 120,
        }),
      });
      const data = await res.json();
      if (data?.AttemptID) {
        const payload = Object.keys(stats).map((l) => ({
          AttemptID: data.AttemptID,
          ChildID: childId,
          GameID: 8,
          Alphabet: l,
          CorrectCount: stats[l].correct,
          WrongCount:   stats[l].wrong,
        }));
        await fetch(`${BASE_URL}/gameresult/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
    } catch (e) {
      console.log("SAVE ERROR:", e);
    }
  };

  // ── restart ────────────────────────────────────────────────────────────────
  const restartGame = () => {
    const first = randomLetter();
    scoreRef.current   = 0;
    correctRef.current = 0;
    wrongRef.current   = 0;
    livesRef.current   = 3;
    gameOverRef.current = false;
    targetRef.current  = first;
    statsRef.current   = {};
    setScore(0);
    setLives(3);
    setGameOver(false);
    setLetterStats({});
    setRoundLocked(false);
    setTargetLetter(first);
    startRound(first);
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────

  const livesDisplay = "❤️".repeat(lives) + "🖤".repeat(Math.max(0, 3 - lives));

  return (
    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.container}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>

        {/* TOP BAR */}
        <View style={styles.topBar}>
          <View style={styles.livesBox}>
            <Text style={styles.livesText}>{livesDisplay}</Text>
          </View>

          <View style={styles.titleBox}>
            <Text style={styles.titleText}>🚀 Rocket Game</Text>
          </View>

          <View style={styles.scoreBox}>
            <Text style={styles.scoreText}>🏆 {score}</Text>
          </View>
        </View>

        {/* FIND TARGET */}
        {!gameOver && (
          <View style={styles.targetBox}>
            <Text style={styles.targetLabel}>Find: </Text>
            <Text style={styles.targetLetter}>{targetLetter}</Text>
          </View>
        )}

        {/* FEEDBACK */}
        <Animated.Text style={[styles.feedbackText, { opacity: feedbackOpacity }]}>
          {feedbackMsg}
        </Animated.Text>

        {/* ROCKETS — 4 side by side at the bottom */}
        {!gameOver && (
          <View style={styles.rocketsRow}>
            {rockets.map((rocket) => (
              <RocketSlot
                key={rocket.id}
                rocket={rocket}
                onPress={handlePress}
                disabled={roundLocked && rocket.state === "idle"}
              />
            ))}
          </View>
        )}

        {/* GAME OVER */}
        {gameOver && (
          <View style={styles.gameOverOverlay}>
            <View style={styles.gameOverBox}>
              <Text style={styles.gameOverEmoji}>😢</Text>
              <Text style={styles.gameOverTitle}>Game Over!</Text>
              <Text style={styles.starsText}>
                {score >= 10 ? "⭐⭐⭐" : score >= 5 ? "⭐⭐" : "⭐"}
              </Text>
              <Text style={styles.finalScore}>Score: {score}</Text>

              {Object.keys(letterStats).length > 0 && (
                <>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeadCell, { flex: 1 }]}>Letter</Text>
                    <Text style={[styles.tableHeadCell, { flex: 2, textAlign: "center", color: "#27AE60" }]}>✓ Correct</Text>
                    <Text style={[styles.tableHeadCell, { flex: 2, textAlign: "center", color: "#E74C3C" }]}>✗ Wrong</Text>
                  </View>
                  <View style={styles.divider} />
                  <ScrollView style={styles.tableScroll} showsVerticalScrollIndicator={false}>
                    {Object.keys(letterStats).sort().map((letter) => {
                      const st = letterStats[letter];
                      return (
                        <View key={letter} style={styles.tableRow}>
                          <Text style={[styles.tableCell, { flex: 1, fontWeight: "bold" }]}>{letter}</Text>
                          <Text style={[styles.tableCell, { flex: 2, textAlign: "center", color: "#27AE60", fontWeight: "bold" }]}>
                            {st.correct}
                          </Text>
                          <Text style={[styles.tableCell, {
                            flex: 2, textAlign: "center",
                            color: st.wrong > 0 ? "#E74C3C" : "#aaa",
                            fontStyle: st.wrong === 0 ? "italic" : "normal",
                            fontWeight: st.wrong > 0 ? "bold" : "normal",
                          }]}>
                            {st.wrong === 0 ? "–" : st.wrong}
                          </Text>
                        </View>
                      );
                    })}
                  </ScrollView>
                </>
              )}

              <TouchableOpacity style={styles.retryBtn} onPress={restartGame}>
                <Text style={styles.retryText}>Play Again ▶</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </SafeAreaView>
    </ImageBackground>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:  { flex: 1 },
  safeArea:   { flex: 1 },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 12,
  },

  livesBox: {
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  livesText: { fontSize: 15 },

  titleBox: {
    backgroundColor: "#7B3FD8",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    elevation: 4,
  },
  titleText: { color: "white", fontWeight: "bold", fontSize: 15 },

  scoreBox: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
  },
  scoreText: { fontWeight: "bold", fontSize: 15, color: "#333" },

  targetBox: {
    flexDirection: "row",
    alignSelf: "center",
    backgroundColor: "white",
    paddingHorizontal: 26,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 14,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    alignItems: "center",
  },
  targetLabel:  { fontSize: 20, fontWeight: "bold", color: "#333" },
  targetLetter: { fontSize: 26, fontWeight: "bold", color: "#E74C3C" },

  feedbackText: {
    alignSelf: "center",
    marginTop: 10,
    fontSize: 22,
    fontWeight: "bold",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    minHeight: 32,
  },

  rocketsRow: {
    position: "absolute",
    bottom: 90,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "flex-end",
    paddingHorizontal: 8,
  },

  // Game Over
  gameOverOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  gameOverBox: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 24,
    width: width * 0.88,
    maxHeight: height * 0.82,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  gameOverEmoji: { fontSize: 44, marginBottom: 4 },
  gameOverTitle: { fontSize: 26, fontWeight: "bold", marginBottom: 4 },
  starsText:     { fontSize: 32, marginBottom: 8 },
  finalScore:    { fontSize: 18, fontWeight: "bold", color: "#555", marginBottom: 14 },

  tableHeader: {
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  tableHeadCell: { fontSize: 14, fontWeight: "bold", color: "#333" },
  divider:       { width: "100%", height: 1, backgroundColor: "#DDD", marginBottom: 4 },
  tableScroll:   { width: "100%", maxHeight: height * 0.28, marginBottom: 16 },
  tableRow: {
    flexDirection: "row",
    width: "100%",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  tableCell: { fontSize: 14 },

  retryBtn: {
    backgroundColor: "#27AE60",
    paddingHorizontal: 40,
    paddingVertical: 13,
    borderRadius: 30,
    elevation: 3,
  },
  retryText: { color: "white", fontWeight: "bold", fontSize: 17 },
});