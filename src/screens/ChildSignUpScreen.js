import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  PermissionsAndroid,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import BASE_URL from './config/api';

export default function ChildSignUpScreen({ navigation, route }) {
  const parentId = route.params?.parentId;

  const [name, setName] = useState('');
  const [dob, setDob] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  // ✅ Calculate Age from DOB
  const calculateAge = (birthDate) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const onDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setDob(selectedDate);
    }
  };

  // ✅ Image Picker
  

const pickImage = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your photos to select a profile image',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        alert('Permission denied');
        return;
      }
    }

    const result = await launchImageLibrary({
      mediaType: 'photo',
      includeBase64: true,
      quality: 0.6,
    });

    if (!result.didCancel && result.assets) {
      setProfileImage(result.assets[0].base64);
    }
  } catch (err) {
    console.log('pickImage error:', err);
    alert('Something went wrong while selecting image');
  }
};
  // ✅ Create Profile
  const createProfile = async () => {
    if (!name || !dob) {
      alert('Please fill all fields');
      return;
    }

    const age = calculateAge(dob);

    try {
      const response = await fetch(
        `${BASE_URL}/child/signup`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ParentID: parentId,
            CName: name,
            ChildAge: age,
            ProfilePicture: profileImage
          }) // ✅ NOT sending gender
        }
      );

      if (response.ok) {
        alert('Child Profile Created');
        navigation.goBack();
      } else {
        alert('Something went wrong');
      }
    } catch (error) {
      alert('Server connection failed');
    }
  };

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>

        {/* Title */}
        <View style={styles.header}>
          <Text style={styles.headerText}>Child SignUP</Text>
        </View>

        {/* Full Name */}
        <TextInput
          placeholder="👤  Full Name"
          placeholderTextColor="#777"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        {/* Date of Birth */}
        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowPicker(true)}
        >
          <Text style={{ color: dob ? '#000' : '#777' }}>
            📅 {dob ? dob.toDateString() : 'Date of Birth'}
          </Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={dob || new Date()}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={onDateChange}
          />
        )}

        {/* Profile Picture */}
        <View style={styles.imageRow}>
          <View style={styles.dashedBox}>
            {profileImage && (
              <Image
                source={{ uri: `data:image/jpeg;base64,${profileImage}` }}
                style={styles.profileImage}
              />
            )}
          </View>

          <TouchableOpacity style={styles.browseBtn} onPress={pickImage}>
            <Text>Browse</Text>
          </TouchableOpacity>
        </View>

        {/* Button */}
        <TouchableOpacity style={styles.createBtn} onPress={createProfile}>
          <Text style={styles.createText}>Create Profile</Text>
        </TouchableOpacity>
        </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center'
  },
  header: {
    backgroundColor: '#3CB371',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 25
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 15
  },
  genderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  genderBtn: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5
  },
  selected: {
    backgroundColor: '#d0f0ff'
  },
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  dashedBox: {
    flex: 1,
    height: 70,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#aaa',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  browseBtn: {
    backgroundColor: '#eee',
    padding: 15,
    borderRadius: 10,
    marginLeft: 10
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30
  },
  createBtn: {
    backgroundColor: '#FFD700',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center'
  },
  createText: {
    fontWeight: 'bold'
  }
});