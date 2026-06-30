import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  ScrollView
} from "react-native";

import { Picker } from "@react-native-picker/picker";

import BASE_URL from "./config/api";
import { imageMap,wordMap }from "./imageMap";

export default function ProgressTrackerScreen({ route }) {

  const { childId, profileImage, childName } = route.params;

  // ✅ STATES
  const [categories, setCategories] = useState({});
  const [lastLearned, setLastLearned] = useState(null);
  const [games, setGames] = useState([]);
  const [weakAreas, setWeakAreas] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  // ✅ ADD THIS STATE at top with other states
  const [letterResults, setLetterResults] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState(7);  

  // ✅ LEVEL DROPDOWN
  const [selectedLevel, setSelectedLevel] = useState(1);

  // ✅ LOAD DATA
  useEffect(() => {
    loadData();
  }, [selectedLevel]);

  const loadData = async () => {

    try {

      const results = await Promise.all([

        // ✅ ANIMALS
      fetch(
        `${BASE_URL}/progress/get/${childId}/1/${selectedLevel }`
      ).then(r => r.json()),

// ✅ FRUITS
      fetch(
       `${BASE_URL}/progress/get/${childId}/2/${selectedLevel }`
      ).then(r => r.json()),

// ✅ THINGS
      fetch(
       `${BASE_URL}/progress/get/${childId}/3/${selectedLevel}`
      ).then(r => r.json()),

        // ✅ PHONICS (NO LEVEL SYSTEM)
        fetch(
          `${BASE_URL}/progress/get/${childId}/4/0`
        ).then(r => r.json()),

        // ✅ GAME DATA
        fetch(
          `${BASE_URL}/attempts/gameprogress/${childId}`
        ).then(r => r.json()),
        fetch(
          `${BASE_URL}/attempts/history/${childId}`
        ).then(r => r.json()),
        fetch(
         `${BASE_URL}/attempts/weak-areas/${childId}`
       ).then(r => r.json()),
       

      ]);

      console.log("TRACKER DATA:", results);

      const names = [
        "Animals",
        "Fruits",
        "Things",
        "Phonics"
      ];

      let categoryData = {};
      let allLearned = [];

      // ✅ CATEGORY DATA
      results.slice(0, 4).forEach((data, i) => {

        const learned = data.filter(
          x => x.SoundClicked === 1 ||
               x.SoundClicked === true
        );

        const unique = [
          ...new Set(
            learned.map(x => x.AlphabetID)
          )
        ];

        // ✅ COUNT
        categoryData[names[i]] = unique.length;

        // ✅ LETTERS
        categoryData[`${names[i]}Letters`] =
          [...new Set(
            learned.map(x => x.Letter)
          )];

        learned.forEach(item => {

          allLearned.push({
            ...item,
            category: names[i]
          });

        });

      });

      setCategories(categoryData);

      // ✅ GAME DATA
      setGames(results[4]);
      setGameHistory(results[5]);
      setWeakAreas(results[6]);
// Inside loadData(), after setWeakAreas(results[6]):
const letterRes = await fetch(
  `${BASE_URL}/gameresult/get/${childId}/${selectedGameId}`
).then(r => r.json());

setLetterResults(letterRes);
      // ✅ LAST LEARNED
      if (allLearned.length > 0) {

     const sortedLearned =
      allLearned.sort(
        (a, b) =>
        b.ProgressID -
        a.ProgressID
  );


const last =
  sortedLearned[0];

        setLastLearned(last);

      } else {

        setLastLearned(null);
      }

    } catch (err) {

      console.log("TRACKER ERROR:", err);
    }
  };

  // ✅ PROGRESS BAR
  const renderBar = (
    label,
    value,
    color,
    learnedLetters = []
  ) => (
    

    <View style={styles.card}>

      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.bar}>

        <View
          style={[
            styles.fill,
            {
              width: `${(value / 26) * 100}%`,
              backgroundColor: color
            }
          ]}
        />

      </View>
      

      {/* ✅ COUNT + LETTERS */}
      <View style={styles.bottomRow}>

        <Text style={styles.count}>
          {value}/26
        </Text>

        <Text style={styles.lettersText}>
          {
            learnedLetters.length > 0
              ? learnedLetters[learnedLetters.length-1]
              : "No Letters"
          }
        </Text>

      </View>
      

    </View>
  );
  const getLastLearnedWord =
  () => {

  if (!lastLearned)
    return "";

  const level =
    selectedLevel === 1
      ? "Easy"
      : "Difficult";

  const category =
    lastLearned.category;

  let key = "";

  if (category === "Animals") {

    key =
      `${level}Animals`;
  }

  else if (
    category === "Fruits"
  ) {

    key =
      `${level}Fruits`;
  }

  else if (
    category === "Things"
  ) {

    key =
      `${level}Things`;
  }

  else if (
    category === "Phonics"
  ) {

    key =
      "EasyAnimals";
  }

  return wordMap?.[
    key
  ]?.[
    lastLearned.Letter
  ] || "";
};
const getLastLearnedImage =
  () => {

  if (!lastLearned)
    return null;

  const level =
    selectedLevel === 1
      ? "Easy"
      : "Difficult";

  const category =
    lastLearned.category;

  let key = "";

  if (category === "Animals") {

    key =
      `${level}Animals`;
  }

  else if (
    category === "Fruits"
  ) {

    key =
      `${level}Fruits`;
  }

  else if (
    category === "Things"
  ) {

    key =
      `${level}Things`;
  }

  else if (
    category === "Phonics"
  ) {

    key =
      "EasyAnimals";
  }

  return imageMap?.[
    key
  ]?.[
    lastLearned.Letter
  ];
};

  return (

    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.container}
      resizeMode="cover"
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
      >

        {/* ✅ HEADER */}
        <View style={styles.headerBox}>

          <Text style={styles.header}>
            Progress Tracker
          </Text>

        </View>

        {/* ✅ PROFILE CARD */}
        <View style={styles.profileCard}>

          <View style={styles.row}>

            {profileImage ? (

              <Image
                source={{
                  uri:
                    `data:image/jpeg;base64,${profileImage}`
                }}
                style={styles.avatar}
              />

            ) : (

              <View style={styles.avatarPlaceholder}>
                <Text>👶</Text>
              </View>

            )}

            <Text style={styles.name}>
              {childName}
            </Text>

          </View>

          {/* ✅ DROPDOWN */}
          <View style={styles.dropdownBox}>

            <Text style={styles.levelLabel}>
              Select Level
            </Text>

            <View style={styles.pickerContainer}>

              <Picker
                selectedValue={selectedLevel}
                style={styles.picker}
                dropdownIconColor="#fff"
                onValueChange={(itemValue) =>
                  setSelectedLevel(itemValue)
                }
              >

                <Picker.Item
                  label="Level 1"
                  value={1}
                />

                <Picker.Item
                  label="Level 2"
                  value={2}
                />

              </Picker>

            </View>

          </View>

        </View>

        {/* ✅ LEARNING PROGRESS */}

        {renderBar(
          "🐻 Animals",
          categories.Animals || 0,
          "#FF6B6B",
          categories.AnimalsLetters || []
        )}

        {renderBar(
          "🍎 Fruits",
          categories.Fruits || 0,
          "#4CAF50",
          categories.FruitsLetters || []
        )}

        {renderBar(
          "📦 Things",
          categories.Things || 0,
          "#4D96FF",
          categories.ThingsLetters || []
        )}

        {renderBar(
          "🔤 Phonics",
          categories.Phonics || 0,
          "#9C27B0",
          categories.PhonicsLetters || []
        )}

{/* ✅ LAST LEARNED */}
<View style={styles.learnMainCard}>

  <Text style={styles.learnHeading}>
    📚 Last Learned
  </Text>

  {lastLearned ? (

    <View style={styles.learnInnerCard}>

      {/* LETTER */}
      <View style={styles.learnCircle}>

        <Text style={styles.learnLetter}>
          {lastLearned.Letter}
        </Text>

      </View>

      {/* FOR TEXT */}
      <Text style={styles.forText}>
        FOR
      </Text>

      {/* WORD */}
      <Text style={styles.learnWord}>
        {
          getLastLearnedWord()
        }
      </Text>

      {/* IMAGE */}
      <Image
        source={
          getLastLearnedImage()
        }
        style={styles.learnImage}
        resizeMode="contain"
      />

      {/* CATEGORY */}
      <Text style={styles.learnCategory}>
        {
          lastLearned.category
        }
      </Text>

    </View>

  ) : (

    <Text>
      No learning data
    </Text>

  )}

</View>
{/* ✅ WEAK AREAS */}
<View style={styles.card}>

  <Text style={styles.label}>
    wrong attempts
  </Text>

  {weakAreas.length > 0 ? (

    weakAreas.map((item, index) => (

      <View
        key={index}
        style={styles.weakCard}
      >

        {/* LETTER */}
        <View style={styles.weakCircle}>

          <Text style={styles.weakLetter}>
            {item.letter}
          </Text>

        </View>

        <View style={{ flex: 1 }}>

          <Text style={styles.weakGame}>
            {item.game}
          </Text>

          <Text style={styles.weakText}>
            Wrong Attempts:
            {" "}
            {item.wrong}
          </Text>

        </View>

      </View>

    ))

  ) : (

    <Text style={{ marginTop: 10 }}>
      No weak areas 🎉
    </Text>

  )}

</View>
{/* ✅ PER-LETTER GAME RESULT */}
<View style={styles.card}>

  <Text style={styles.label}>
    🎯 Letter Results (Balloon Game)
  </Text>

  {letterResults.length > 0 ? (

    <View>

      {/* TABLE HEADER */}
      <View style={letterStyles.headerRow}>

        <Text style={[
          letterStyles.headerCell,
          letterStyles.colA
        ]}>
          Letter
        </Text>

        <Text style={[
          letterStyles.headerCell,
          letterStyles.colB
        ]}>
          ✓ Correct
        </Text>

        <Text style={[
          letterStyles.headerCell,
          letterStyles.colC
        ]}>
          ✗ Wrong
        </Text>

      </View>

      <View style={letterStyles.divider} />

      {letterResults.map((item, index) => (

        <View
          key={index}
          style={letterStyles.row}
        >

          <Text style={[
            letterStyles.cell,
            letterStyles.colA,
            letterStyles.letterLabel
          ]}>
            {item.Alphabet}
          </Text>

          <Text style={[
            letterStyles.cell,
            letterStyles.colB,
            item.TotalCorrect === 0
              ? letterStyles.noVal
              : letterStyles.correctVal
          ]}>
            {item.TotalCorrect === 0
              ? "No right"
              : item.TotalCorrect}
          </Text>

          <Text style={[
            letterStyles.cell,
            letterStyles.colC,
            item.TotalWrong === 0
              ? letterStyles.noVal
              : letterStyles.wrongVal
          ]}>
            {item.TotalWrong === 0
              ? "No wrong"
              : item.TotalWrong}
          </Text>

        </View>

      ))}

    </View>

  ) : (

    <Text style={{ marginTop: 10 }}>
      No letter data yet 🎈
    </Text>

  )}

</View>

        {/* ✅ GAME PROGRESS */}
        <View style={styles.card}>

          <Text style={styles.label}>
            🎮 Game Progress
          </Text>

          {games.length > 0 ? (

            games.map((g, index) => (

              <View
                key={index}
                style={styles.gameCard}
              >

                <Text style={styles.gameTitle}>
                  {g.GameName}
                </Text>

                <Text style={styles.gameText}>
                  Attempts: {g.TotalAttempts}
                </Text>

                <Text style={styles.gameText}>
                  Highest Score: {g.HighestScore}
                </Text>

                <Text style={styles.gameText}>
                  Average Score:
                  {" "}
                  {Math.round(g.AverageScore)}
                </Text>

              </View>

            ))

          ) : (

            <Text>
              No game progress
            </Text>

          )}

        </View>

      </ScrollView>
      <View style={styles.card}>

  <Text style={styles.label}>
    📅 Game History
  </Text>

  <View style={styles.pickerContainer}>

    <Picker
      selectedValue={selectedDate}
      style={styles.picker}
      dropdownIconColor="#fff"
      onValueChange={(itemValue) =>
        setSelectedDate(itemValue)
      }
    >

      <Picker.Item
        label="Select Date"
        value=""
      />

      {gameHistory.map((item, index) => (

        <Picker.Item
          key={index}
          label={`${item.GameName} - ${item.Date}`}
          value={index}
        />

      ))}

    </Picker>

  </View>

  {selectedDate !== "" && (

    <View style={styles.gameCard}>

      <Text style={styles.gameTitle}>
        {
          gameHistory[selectedDate]
            ?.GameName
        }
      </Text>

      <Text style={styles.gameText}>
        Score:
        {" "}
        {
          gameHistory[selectedDate]
            ?.Score
        }
      </Text>

      <Text style={styles.gameText}>
        Correct:
        {" "}
        {
          gameHistory[selectedDate]
            ?.CorrectAnswers
        }
      </Text>

      <Text style={styles.gameText}>
        Wrong:
        {" "}
        {
          gameHistory[selectedDate]
            ?.WrongAnswers
        }
      </Text>

    </View>

  )}

</View>

    </ImageBackground>
  );
}

const letterStyles = StyleSheet.create({

  headerRow: {
    flexDirection: "row",
    paddingHorizontal: 4,
    marginBottom: 4,
  },

  headerCell: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#333",
  },

  divider: {
    height: 1,
    backgroundColor: "#ccc",
    marginBottom: 4,
  },

  row: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  cell: {
    fontSize: 14,
  },

  colA: { flex: 1 },
  colB: { flex: 2, textAlign: "center" },
  colC: { flex: 2, textAlign: "center" },

  letterLabel: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#333",
  },

  correctVal: {
    color: "#28a745",
    fontWeight: "bold",
  },

  wrongVal: {
    color: "#dc3545",
    fontWeight: "bold",
  },

  noVal: {
    color: "#999",
    fontStyle: "italic",
  },

});

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 15
  },

  headerBox: {
    alignItems: "center",
    marginTop: 30
  },

  header: {
    backgroundColor: "#4CAF50",
    color: "#fff",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25,
    fontWeight: "bold",
    fontSize: 18,
    elevation: 5
  },

  profileCard: {
    backgroundColor: "#fff",
    marginTop: 20,
    padding: 15,
    borderRadius: 15,
    elevation: 6
  },
  // Add inside StyleSheet.create
letterStyles: {},  // placeholder — use separate object below

  row: {
    flexDirection: "row",
    alignItems: "center"
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 10
  },

  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10
  },

  name: {
    fontSize: 18,
    fontWeight: "bold"
  },

  // ✅ DROPDOWN

  dropdownBox: {
    marginTop: 15
  },

  levelLabel: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 5
  },

  pickerContainer: {
    backgroundColor: "#555",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 5
  },

  picker: {
    color: "#fff"
  },

  // ✅ CARDS

  card: {
    backgroundColor: "#fff",
    marginTop: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 5
  },

  label: {
    fontWeight: "bold",
    marginBottom: 5,
    fontSize: 16
  },

  // ✅ BAR

  bar: {
    height: 12,
    backgroundColor: "#eee",
    borderRadius: 10,
    overflow: "hidden"
  },

  fill: {
    height: 12,
    borderRadius: 10
  },

  bottomRow: {
    marginTop: 8
  },

  count: {
    alignSelf: "flex-end",
    fontSize: 12,
    fontWeight: "bold"
  },



  // ✅ LAST LEARNED

  // ✅ GAME

  gameCard: {
    marginTop: 10,
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 10
  },

  gameTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#1e3a8a"
  },

  gameText: {
    marginTop: 3,
    fontSize: 14
  },
/* =========================
   📚 LAST LEARNED CARD
========================= */

learnMainCard: {
  backgroundColor: "#fff",
  marginTop: 18,
  borderRadius: 28,
  padding: 18,
  elevation: 8,
},

learnHeading: {
  fontSize: 18,
  fontWeight: "bold",
  color: "#111",
  marginBottom: 15,
},

learnInnerCard: {
  backgroundColor: "#F8FAFC",
  borderRadius: 30,
  paddingVertical: 25,
  paddingHorizontal: 20,
  alignItems: "center",
  overflow: "hidden",
},

learnCircle: {
  width: 90,
  height: 90,
  borderRadius: 45,
  backgroundColor: "#FFD166",
  justifyContent: "center",
  alignItems: "center",
  elevation: 6,
  marginBottom: 15,
},

learnLetter: {
  color: "#fff",
  fontSize: 44,
  fontWeight: "bold",
},

forText: {
  fontSize: 18,
  fontWeight: "700",
  color: "#666",
  letterSpacing: 2,
},

learnWord: {
  fontSize: 42,
  fontWeight: "bold",
  color: "#111827",
  marginTop: 8,
  textAlign: "center",
},

learnImage: {
  width: 220,
  height: 220,
  marginTop: 20,
},

learnCategory: {
  marginTop: 10,
  backgroundColor: "#4CAF50",
  color: "#fff",
  paddingHorizontal: 18,
  paddingVertical: 8,
  borderRadius: 20,
  fontWeight: "bold",
  fontSize: 15,
  overflow: "hidden",
},
/* =========================
   ⚠️ WEAK AREAS
========================= */

weakCard: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#FFF4F4",
  padding: 15,
  borderRadius: 18,
  marginTop: 12,
  borderWidth: 1,
  borderColor: "#FFD6D6"
},

weakCircle: {
  width: 60,
  height: 60,
  borderRadius: 30,
  backgroundColor: "#FF6B6B",
  justifyContent: "center",
  alignItems: "center",
  marginRight: 15
},

weakLetter: {
  color: "#fff",
  fontSize: 28,
  fontWeight: "bold"
},

weakGame: {
  fontSize: 17,
  fontWeight: "bold",
  color: "#B00020"
},

weakText: {
  marginTop: 4,
  fontSize: 14,
  color: "#333"
},

weakHint: {
  marginTop: 5,
  color: "#777",
  fontStyle: "italic"
},


});