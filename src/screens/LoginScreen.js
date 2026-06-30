import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Alert
} from 'react-native';
import BASE_URL from "./config/api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/parent/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ PEmail: email, PPassword: password })
      });

      const data = await response.json();

      if (data && data.ParentID) {
        // Navigate to ChildProfiles and pass parentId
        navigation.navigate('ChildProfiles', { parentId: data.ParentID });
      } else {
        Alert.alert('Login Failed', 'Invalid email or password');
      }

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.card}>
        <Text style={styles.title}>Parent Login</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#777"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Password"
            placeholderTextColor="#777"
            secureTextEntry={!showPassword}
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Text style={styles.eye}>{showPassword ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.signInBtn}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.signInText}>{loading ? 'Signing In...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate('SignUp')}
        >
          <Text style={styles.createText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', height: '100%' },
  card: { backgroundColor: 'rgba(166,241,245,0.95)', marginHorizontal: 30, borderRadius: 20, padding: 22, elevation: 6, marginTop: 120 },
  title: { alignSelf: 'center', backgroundColor: '#3CB371', color: '#fff', paddingVertical: 6, paddingHorizontal: 22, borderRadius: 20, fontWeight: 'bold', marginBottom: 18 },
  input: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, paddingVertical: 11, marginBottom: 14 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, marginBottom: 14 },
  passwordInput: { flex: 1, paddingVertical: 11 ,color:'#000'},
  eye: { fontSize: 18 },
  signInBtn: { backgroundColor: '#FFD93D', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 10 },
  signInText: { fontWeight: 'bold', fontSize: 16 },
  createBtn: { backgroundColor: '#4CAF50', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  createText: { color: '#fff', fontWeight: 'bold' },
  settingsButton: { position: 'absolute', bottom: 20, left: 20, backgroundColor: '#4CAF50', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, elevation: 4 },
  settingsText: { color: '#fff', fontWeight: 'bold' }
});