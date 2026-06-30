import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ChildProfileScreen from '../screens/ChildProfileScreen';
import ChildSignUpScreen from '../screens/ChildSignUpScreen';
import ChooseModeScreen from '../screens/ChooseModeScreen';
import LearningModeScreen from '../screens/LearningModeScreen';
import GamingModeScreen from '../screens/GamingModeScreen';

import PhonicsScreen from '../screens/PhonicsScreen';
import CategoryScreen from '../screens/CategoryScreen';


import ParentSettingsScreen from '../screens/ParentSettingsScreen';
import ProgressTrackerScreen from '../screens/ProgressTrackerScreen';
import ScreenTimeScreen from '../screens/ScreenTimeScreen';
import AnimalGame from '../screens/AnimalGame';
import PointerGame from '../screens/PointerGame';
import BalloonGame from '../screens/BalloonGame';
import RocketGame from '../screens/RocketGame';
import GameLock from '../screens/GameLock';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>

      <Stack.Screen name="Splash" component={SplashScreen} />

      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />

      <Stack.Screen name="ChildProfiles" component={ChildProfileScreen} />
      <Stack.Screen name="ChildSignUp" component={ChildSignUpScreen} />

      <Stack.Screen name="ChooseMode" component={ChooseModeScreen} />
      <Stack.Screen name="LearningMode" component={LearningModeScreen} />
      <Stack.Screen name="GamingMode" component={GamingModeScreen} />

     
      <Stack.Screen name="PhonicsScreen" component={PhonicsScreen} />
      <Stack.Screen name="CategoryScreen" component={CategoryScreen} />

      <Stack.Screen name="ParentSettings" component={ParentSettingsScreen} />
      <Stack.Screen name="ProgressTracker" component={ProgressTrackerScreen} />
      <Stack.Screen name="ScreenTime" component={ScreenTimeScreen} />
      <Stack.Screen name="AnimalGame" component={AnimalGame}/>
      <Stack.Screen name="PointerGame" component={PointerGame} />
      <Stack.Screen name="BalloonGame" component={BalloonGame}/>
      <Stack.Screen name="RocketGame" component={RocketGame}/>
      <Stack.Screen name="GameLock" component={GameLock}/>


    </Stack.Navigator>
  );
}