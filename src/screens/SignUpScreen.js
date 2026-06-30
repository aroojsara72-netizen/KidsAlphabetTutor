import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground
} from 'react-native';
import BASE_URL from "./config/api";

export default function SignUpScreen({ navigation }) {

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // ✅ EMAIL VALIDATION
  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSignUp = async () => {

    // ✅ EMPTY CHECK
    if (!fullName.trim() || !email.trim() || !password || !pin) {
      alert('Please fill all fields');
      return;
    }

    // ✅ EMAIL FORMAT
    if (!isValidEmail(email.trim())) {
      alert('Enter valid email (e.g. abc@gmail.com)');
      return;
    }

    // 🔒 PASSWORD RULE
    if (password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    // 🔢 PIN RULE (ONLY 4 DIGITS)
    if (!/^\d{4}$/.test(pin)) {
      alert('PIN must be exactly 4 digits');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/parent/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          PName: fullName.trim(),
          PEmail: email.trim(),
          PPassword: password,
          PIN: pin
        })
      });

      const text = await response.text();

      console.log('STATUS:', response.status);
      console.log('RESPONSE:', text);

      if (response.ok) {
        alert('Signup Successful ✅');
        navigation.goBack();
      } else {

        // 📧 EMAIL EXISTS CHECK (BACKEND MESSAGE)
        if (text.toLowerCase().includes("email")) {
          alert("Email already exists ❌");
        } else {
          alert(text);
        }

      }

    } catch (error) {
      console.log(error);
      alert('Signup Failed: ' + error.message);
    }
  };

  return (
    <ImageBackground
      source={require('../assests/background.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.card}>
        <Text style={styles.title}>Parent SignUp</Text>

        <TextInput
          placeholder="👤 Full Name"
          placeholderTextColor="#777"
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
        />

        <TextInput
          placeholder="📧 Email"
          placeholderTextColor="#777"
          style={styles.input}
          value={email}
          onChangeText={(text) => setEmail(text.replace(/\s/g, ""))}
          keyboardType="email-address"
        />

        <TextInput
          placeholder="🔢 PIN (4 digits)"
          placeholderTextColor="#777"
          style={styles.input}
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          maxLength={4}
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="🔒 Password"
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

        <TouchableOpacity style={styles.signUpBtn} onPress={handleSignUp}>
          <Text style={styles.signUpText}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.loginText}>Already have an Account? Login</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  card: {
    backgroundColor: 'rgba(166,241,245,0.95)',
    marginHorizontal: 30,
    borderRadius: 20,
    padding: 22,
    elevation: 6,
    marginTop: 120
  },

  title: {
    alignSelf: 'center',
    backgroundColor: '#3CB371',
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 22,
    borderRadius: 20,
    fontWeight: 'bold',
    marginBottom: 18
  },

  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 11,
    marginBottom: 14
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 14
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 11
  },

  eye: { fontSize: 18 },

  signUpBtn: {
    backgroundColor: '#FFD93D',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center'
  },

  signUpText: {
    fontWeight: 'bold',
    fontSize: 16
  },

  loginText: {
    alignSelf: 'center',
    marginTop: 10
  }
});