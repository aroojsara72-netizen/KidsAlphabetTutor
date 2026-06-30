import React, {
  useEffect,
  useState
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground
} from "react-native";

import BASE_URL
from "./config/api";

export default function ParentSettingsScreen({
  navigation,
  route
}) {

  const parentId =
    route.params?.parentId;

  // ✅ CURRENT CHILD
  const routeChildId =
    route.params?.childId;

  const routeChildName =
    route.params?.childName;

  const routeProfileImage =
    route.params?.profileImage;

  const [child, setChild] =
    useState(null);

  useEffect(() => {

    loadChild();

  }, []);

  const loadChild =
    async () => {

    try {

      const res =
        await fetch(
          `${BASE_URL}/child/parent/${parentId}`
        );

      const data =
        await res.json();

      // ✅ FIND CURRENT CHILD
      const selectedChild =
        data.find(
          c =>
            c.ChildID ===
            routeChildId
        );

      // ✅ FALLBACK
      if (selectedChild) {

        setChild(
          selectedChild
        );

      } else if (
        data.length > 0
      ) {

        setChild(data[0]);
      }

    } catch (err) {

      console.log(err);
    }
  };

  return (

    <ImageBackground
      source={require(
        "../assests/background.png"
      )}
      style={
        styles.container
      }
    >

      <Text style={styles.title}>
        Parent Settings
      </Text>

      {/* ✅ PROGRESS TRACKER */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => {

          if (!child) {

            alert(
              "No child found"
            );

            return;
          }

          navigation.navigate(
            "ProgressTracker",
            {

              childId:
                child.ChildID,

              profileImage:
                child.ProfilePicture,

              childName:
                child.CName
            }
          );
        }}
      >

        <Text style={styles.text}>
          📊 Progress Tracker
        </Text>

      </TouchableOpacity>

      {/* ✅ SCREEN TIME */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => {

          if (!child) {

            alert(
              "No child found"
            );

            return;
          }

          navigation.navigate(
            "ScreenTime",
            {
              childId:
                child.ChildID
            }
          );
        }}
      >

        <Text style={styles.text}>
          ⏱ Screen Time Limit
        </Text>

      </TouchableOpacity>

       {/* ✅ SCREEN TIME */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => {

          if (!child) {

            alert(
              "No child found"
            );

            return;
          }

          navigation.navigate(
            "GameLock",
            {
              childId:
                child.ChildID
            }
          );
        }}
      >

        <Text style={styles.text}>
          GAME LOCK
        </Text>

      </TouchableOpacity>

    </ImageBackground>
  );
}

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      alignItems:
        "center",
      justifyContent:
        "center"
    },

    title: {
      fontSize: 22,
      fontWeight: "bold",
      backgroundColor:
        "#4CAF50",
      color: "#fff",
      padding: 10,
      borderRadius: 20,
      marginBottom: 40
    },

    card: {
      backgroundColor:
        "#fff",
      width: "80%",
      padding: 20,
      borderRadius: 15,
      elevation: 5,
      marginBottom: 20,
      alignItems:
        "center"
    },

    text: {
      fontSize: 18,
      fontWeight: "bold"
    }

});