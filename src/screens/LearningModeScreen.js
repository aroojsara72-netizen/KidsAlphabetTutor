import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert } from 'react-native';

export default function LearningModeScreen({ route, navigation }) {
  const { childId, childName, selectedLevel, level1Completed } = route.params;

  const categories = [
    { name: 'Phonics', color: '#A855F7', emoji: '🔊', id: 4 },
    { name: 'Animals', color: '#EF4444', emoji: '🦁', id: 1 },
    { name: 'Fruits', color: '#22C55E', emoji: '🍎', id: 2 },
    { name: 'Things', color: '#F59E0B', emoji: '⚽', id: 3 },
  ];

  const handleCategoryPress = (category) => {
    if (category.id === 4) {
      // PHONICS always unlocked
      navigation.navigate('PhonicsScreen', {
        childId,
        childName,
      });
    } else {
      // Other categories follow Level logic
      if (selectedLevel === 'Level 2' && !level1Completed) {
        Alert.alert(
          'Locked',
          'You must complete Level 1 before accessing Level 2 categories.'
        );
        return;
      }

      // Navigate to category's cards screen
      navigation.navigate('CategoryScreen', { // or CardsScreen if you call it that
        childId,
        childName,
        categoryName: category.name,
        categoryId: category.id,
        selectedLevel,
      });
    }
  };

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
       
        <Text style={styles.title}>Learning Mode - {selectedLevel}</Text>
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        {categories.map((cat, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.categoryBtn, { backgroundColor: cat.color }]}
            onPress={() => handleCategoryPress(cat)}
          >
            <Text style={styles.categoryText}>
              {cat.emoji} {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', height: '100%' },
  topBar: {
     alignItems: 'center',
     justifyContent: 'center',
     paddingTop: 60,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    backgroundColor: '#34D399',
    paddingHorizontal: 15,
    paddingVertical: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    color: '#fff',
  },
  categoriesContainer: {
    marginTop: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBtn: {
    width: 250,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
    elevation: 5,
  },
  categoryText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
});