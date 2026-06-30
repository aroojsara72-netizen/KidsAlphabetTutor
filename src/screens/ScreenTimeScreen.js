import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Switch,
  Alert,
} from "react-native";

import BASE_URL from "./config/api";

import {
  startScreenTimer,
} from "./ScreenTimeManager";

export default function ScreenTimeScreen({
  navigation,
  route,
}) {

  const childId =
    route?.params?.childId;

  const [hours, setHours] =
    useState("0");

  const [minutes, setMinutes] =
    useState("1");

  const [appLock, setAppLock] =
    useState(true);

  // LOAD SAVED SCREEN TIME
  useEffect(() => {

    if (!childId) {

      Alert.alert(
        "Error",
        "No child selected"
      );

      navigation.goBack();

      return;
    }

    loadScreenTime();

  }, []);

  // GET SAVED SCREEN TIME
  const loadScreenTime = async () => {

    try {

      const response = await fetch(
        `${BASE_URL}/screentime/${childId}`
      );

      const data =
        await response.json();

      const totalMinutes =
        Number(
          data.ScreenTimeLimit
        ) || 1;

      const savedHours =
        Math.floor(
          totalMinutes / 60
        );

      const savedMinutes =
        totalMinutes % 60;

      setHours(
        savedHours.toString()
      );

      setMinutes(
        savedMinutes.toString()
      );

      setAppLock(
        data.AppLockEnabled
      );

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Error",
        "Failed to load screen time"
      );
    }
  };

  // SAVE SCREEN TIME
  const saveLimit = async () => {

    const totalMinutes =

      parseInt(hours || 0) * 60 +

      parseInt(minutes || 0);

    if (totalMinutes < 1) {

      Alert.alert(
        "Error",
        "Please select at least 1 minute"
      );

      return;
    }

    try {

      const response = await fetch(
        `${BASE_URL}/screentime/save`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            ChildID: childId,

            ScreenTimeLimit:
              totalMinutes,

            AppLockEnabled:
              appLock,
          }),
        }
      );

      const text =
        await response.text();

      console.log(
        "SERVER RESPONSE:",
        text
      );

      if (response.ok) {

        Alert.alert(
          "Success",
          "Screen time saved successfully"
        );

        // START GLOBAL TIMER
        if (appLock) {

          startScreenTimer(
            totalMinutes,
            navigation
          );
        }

      } else {

        Alert.alert(
          "Server Error",
          text
        );
      }

    } catch (error) {

      console.log(
        "FETCH ERROR:",
        error
      );

      Alert.alert(
        "Error",
        error.toString()
      );
    }
  };

  return (

    <ImageBackground
      source={require("../assests/background.png")}
      style={styles.container}
      resizeMode="cover"
    >

      <View style={styles.overlay}>

        <View style={styles.card}>

          <Text style={styles.title}>
            Screen Time Control
          </Text>

          <Text style={styles.subtitle}>
            Parent can set daily usage limit
          </Text>

          {/* HOURS */}
          <Text style={styles.label}>
            Hours
          </Text>

          <TextInput
            style={styles.input}
            value={hours}
            onChangeText={setHours}
            keyboardType="numeric"
            placeholder="0"
            maxLength={2}
          />

          {/* MINUTES */}
          <Text style={styles.label}>
            Minutes
          </Text>

          <TextInput
            style={styles.input}
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="numeric"
            placeholder="1"
            maxLength={2}
          />

          {/* APP LOCK */}
          <View
            style={
              styles.switchContainer
            }
          >

            <Text
              style={
                styles.switchText
              }
            >
              Enable App Lock
            </Text>

            <Switch
              value={appLock}
              onValueChange={
                setAppLock
              }
            />

          </View>

          {/* SAVE BUTTON */}
          <TouchableOpacity
            style={styles.button}
            onPress={saveLimit}
          >

            <Text
              style={
                styles.buttonText
              }
            >
              Save Screen Time
            </Text>

          </TouchableOpacity>

        </View>

      </View>

    </ImageBackground>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,0,0,0.2)",
    padding: 20,
  },

  card: {
    width: "90%",
    backgroundColor:
      "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 25,
    elevation: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 25,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#444",
    marginBottom: 8,
    marginTop: 10,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 10,
  },

  switchContainer: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },

  switchText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },

  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
    elevation: 4,
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

});