import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStore } from '../lib/supabase';

import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PersonalDetailsScreen from '../screens/PersonalDetailsScreen';

import MainTabNavigator from './MainTabNavigator';

import EditProfileScreen from '../screens/EditProfileScreen';
import CategoryScreen from '../screens/CategoryScreen';
import DoctorDetailsScreen from '../screens/DoctorDetailsScreen';
import ProblemDescriptionScreen from '../screens/ProblemDescriptionScreen';
import OrderSummaryScreen from '../screens/OrderSummaryScreen';

import LocationScreen from '../screens/LocationScreen';
import AddressesScreen from '../screens/AddressesScreen';
import NotificationScreen from '../screens/NotificationScreen';
import ReferAndEarnScreen from '../screens/ReferAndEarnScreen';
import WalletScreen from '../screens/WalletScreen';
import FavouriteDoctorScreen from '../screens/FavouriteDoctorScreen';
import TermsAndConditionsScreen from '../screens/TermsAndConditionsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import SearchScreen from '../screens/SearchScreen';
import QueueScreen from '../screens/QueueScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      // Initialize AuthStore with persisted data
      await AuthStore.init();
      
      // Small timeout to allow splash screen to show
      setTimeout(() => {
        const userId = AuthStore.getItem('user_id');
        if (userId) {
          setInitialRoute('MainTabs');
        } else {
          setInitialRoute('Welcome');
        }
      }, 1000);
    };
    checkAuth();
  }, []);

  if (!initialRoute) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer independent={true}>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false, animationEnabled: false }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
        <Stack.Screen name="Location" component={LocationScreen} />
        
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Addresses" component={AddressesScreen} />
        <Stack.Screen name="Category" component={CategoryScreen} />
        <Stack.Screen name="DoctorDetails" component={DoctorDetailsScreen} />
        <Stack.Screen name="ProblemDescription" component={ProblemDescriptionScreen} />
        <Stack.Screen name="OrderSummary" component={OrderSummaryScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen name="ReferAndEarn" component={ReferAndEarnScreen} />
        <Stack.Screen name="Wallet" component={WalletScreen} />
        <Stack.Screen name="FavouriteDoctor" component={FavouriteDoctorScreen} />
        <Stack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Queue" component={QueueScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
