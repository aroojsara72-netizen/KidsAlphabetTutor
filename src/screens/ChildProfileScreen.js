import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Image
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import BASE_URL from "./config/api";

const colors = ['#FFD93D', '#FF6B6B', '#6BCB77', '#4D96FF', '#B983FF'];

export default function ChildProfileScreen({ route, navigation }) {
  const { parentId } = route.params;
  const [children, setChildren] = useState([]);

  // Fetch children from API
  const fetchChildren = useCallback(async () => {
    if (!parentId) return;

    try {
      const response = await fetch(
        `${BASE_URL}/child/parent/${parentId}`
      );
      const data = await response.json();

      const updated = data.map(child => ({
        ...child,
        circleColor: colors[Math.floor(Math.random() * colors.length)]
      }));

      setChildren(updated);
    } catch (error) {
      console.log("Error fetching children:", error);
    }
  }, [parentId]);

  // Refresh whenever the screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchChildren();
    }, [fetchChildren])
  );

  // Render each child
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('ChooseMode', {
          childId: item.ChildID,
          childName: item.CName,
          avatar: item.ProfilePicture,
          parentId
        })
      }
      activeOpacity={0.8}
    >
      <View
        style={[styles.circle, { backgroundColor: item.circleColor }]}
      >
        {item.ProfilePicture && item.ProfilePicture !== 'default' ? (
          <Image
            source={{ uri: `data:image/jpeg;base64,${item.ProfilePicture}` }}
            style={styles.profileImage}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.emoji}>👶</Text> // default emoji
        )}
      </View>

      <Text style={styles.name}>{item.CName}</Text>
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <FlatList
        data={children}
        keyExtractor={(item) => item.ChildID.toString()}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        initialNumToRender={4}   // performance optimization
        windowSize={5}           // performance optimization
      />

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate('ChildSignUp', { parentId })}
      >
        <Text style={styles.addText}>+ Add New Profile</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', height: '100%' },
  listContainer: { paddingTop: 80, paddingBottom: 120, alignItems: 'center' },
  card: { alignItems: 'center', margin: 20 },
  circle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40
  },
  emoji: { fontSize: 50 },
  name: { marginTop: 10, fontSize: 17, fontWeight: 'bold', color: '#fff' },
  addBtn: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#FFD93D',
    paddingHorizontal: 35,
    paddingVertical: 14,
    borderRadius: 25,
    elevation: 6
  },
  addText: { fontSize: 16, fontWeight: 'bold' }
});