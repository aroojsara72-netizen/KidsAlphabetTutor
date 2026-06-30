import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import BASE_URL from "./config/api";

export default function ChooseModeScreen({ route, navigation }) {

  const {
  childId,
  childName,
  avatar,
  parentId
} = route.params;
  const [selectedLevel, setSelectedLevel] = useState('Level 1');
  const [showPinModal, setShowPinModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [parentPin, setParentPin] = useState("");

  const checkAndOpenLevel2 = async () => {
    try {

      console.log("Checking Level 2...");

      const categoryId = 1; 

      const res = await fetch(`${BASE_URL}/progress/check-level-complete/${childId}/${categoryId}`);
      const data = await res.json();

      console.log("LEVEL CHECK:", data);

      if (data && data.IsComplete === true) {

        // ✅ OPEN LEARNING MODE (NOT CATEGORY)
        navigation.navigate("LearningMode", {
          childId,
          childName,
          selectedLevel: "Level 2",
          level1Completed: true
        });

      } else {
        Alert.alert("Locked", "Complete Level 1 first");
      }

    } catch (err) {
      console.log("ERROR:", err);
    }
  };
  const openParentSettings =
  async () => {

  try {

    const res =
      await fetch(
        `${BASE_URL}/parent/${parentId}`
      );

    const data =
      await res.json();

    setParentPin(data.PIN);

    setShowPinModal(true);

  } catch (err) {

    console.log(err);

    Alert.alert(
      "Error",
      "Failed to load PIN"
    );
  }
};

  // ✅ BUTTON CLICK HANDLER
  const handleNavigation = (mode) => {

    console.log("Clicked:", selectedLevel);
    if (mode === "GamingMode") {

    navigation.navigate("GamingMode", {
      childId,
      childName,
      avatar,
      selectedLevel
    });

    return;
  }

    // 🔥 LEVEL 2 CHECK
    if (selectedLevel === "Level 2") {
      checkAndOpenLevel2();
      return;
    }

    // ✅ LEVEL 1 DIRECT OPEN
    navigation.navigate("LearningMode", {
      childId,
      childName,
      selectedLevel,
      level1Completed: true
    });
  };

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >

      {/* HEADER */}
      <View style={styles.chooseModeBox}>
        <Text style={styles.title}>Choose Mode</Text>
      </View>

      {/* LEVEL PICKER */}
      <View style={styles.levelContainer}>
        <Picker
          selectedValue={selectedLevel}
          onValueChange={(itemValue) => setSelectedLevel(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Level 1" value="Level 1" />
          <Picker.Item label="Level 2" value="Level 2" />
        </Picker>
      </View>

      {/* MODES */}
      <View style={styles.modesContainer}>

        {/* LEARNING MODE */}
        <TouchableOpacity
          style={[styles.modeBtn, { backgroundColor: '#A78BFA' }]}
          onPress={() => handleNavigation("LearningMode")}
        >
          <Text style={styles.modeText}>📖 Learning Mode</Text>
        </TouchableOpacity>

        {/* GAMING MODE (optional) */}
        <TouchableOpacity
          style={[styles.modeBtn, { backgroundColor: '#FFD93D' }]}
          onPress={() => handleNavigation("GamingMode")}
        >
          <Text style={styles.modeText}>🎮 Gaming Mode</Text>
        </TouchableOpacity>

      </View>

      {/* BOTTOM PROFILE */}
      <View style={styles.bottomContainer}>

        <TouchableOpacity
          style={styles.parentBtn}
          onPress={openParentSettings }
        >
          <Text style={styles.parentText}>⚙️ Parent Settings</Text>
        </TouchableOpacity>

        <View style={styles.childCircle}>
          {avatar ? (
            <Image
              source={{ uri: `data:image/jpeg;base64,${avatar}` }}
              style={styles.childImage}
            />
          ) : (
            <Text style={styles.emoji}>👶</Text>
          )}
        </View>

      </View>
      <Modal
  visible={showPinModal}
  transparent={true}
  animationType="slide"
>

  <View style={styles.modalContainer}>

    <View style={styles.modalBox}>

      <Text style={styles.modalTitle}>
        Enter Parent PIN 🔐
      </Text>

      <TextInput
        style={styles.pinInput}
        keyboardType="number-pad"
        maxLength={4}
        value={enteredPin}
        onChangeText={setEnteredPin}
        placeholder="****"
      />

      <TouchableOpacity
        style={styles.verifyBtn}
        onPress={() => {

          if (
            enteredPin === parentPin
          ) {

            setShowPinModal(false);

            setEnteredPin("");

            navigation.navigate(
              "ParentSettings",
              {
                parentId,
                childId,
                childName,
                profileImage: avatar
              }
            );

          } else {

            Alert.alert(
              "Wrong PIN ❌"
            );
          }
        }}
      >

        <Text style={styles.verifyText}>
          Verify
        </Text>

      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setShowPinModal(false);
          setEnteredPin("");
        }}
      >

        <Text
          style={{
            marginTop: 15,
            color: "red"
          }}
        >
          Cancel
        </Text>

      </TouchableOpacity>

    </View>

  </View>

</Modal>

    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  chooseModeBox: {
    marginTop: 60,
    backgroundColor: '#1a9a3c',
    alignSelf: 'center',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff'
  },

  levelContainer: {
    marginTop: 25,
    marginHorizontal: 40,
    backgroundColor: '#b0beda',
    borderRadius: 15
  },

  picker: { height: 50 },

  modesContainer: {
    marginTop: 40,
    alignItems: 'center'
  },

  modeBtn: {
    width: 250,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 15
  },

  modeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },

  bottomContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },

  parentBtn: {
   backgroundColor: '#0c6c0b',
   paddingHorizontal: 16,
   paddingVertical: 10,
   borderRadius: 20,
   alignSelf: "flex-start"
  },

  parentText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#fff'
  },

  childCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4D96FF',
    justifyContent: 'center',
    alignItems: 'center'
  },

  childImage: {
    width: 70,
    height: 70,
    borderRadius: 35
  },

  emoji: { fontSize: 35 },
  modalContainer: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center"
},

modalBox: {
  width: "80%",
  backgroundColor: "#fff",
  borderRadius: 20,
  padding: 25,
  alignItems: "center"
},

modalTitle: {
  fontSize: 20,
  fontWeight: "bold",
  marginBottom: 20
},

pinInput: {
  width: "100%",
  borderWidth: 1,
  borderColor: "#ccc",
  borderRadius: 12,
  padding: 12,
  fontSize: 20,
  textAlign: "center"
},

verifyBtn: {
  backgroundColor: "#4CAF50",
  marginTop: 20,
  paddingHorizontal: 30,
  paddingVertical: 12,
  borderRadius: 12
},

verifyText: {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 16
},
});