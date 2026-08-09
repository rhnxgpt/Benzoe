import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      <SafeAreaView style={styles.overlayContainer}>
        {/* Top Header with Skip Icon & Button */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            style={[styles.skipButton, { backgroundColor: isDarkMode ? '#222' : '#F5F7FA' }]}
            onPress={() => navigation.navigate('MainTabs')}
            activeOpacity={0.7}
          >
            <Text style={[styles.skipText, { color: isDarkMode ? '#FFF' : '#121212' }]}>Skip</Text>
            <Feather name="chevron-right" size={16} color="#FF3D00" />
          </TouchableOpacity>
        </View>

        {/* Center Hero Branding Section */}
        <View style={styles.centerHero}>
          <View style={styles.brandIconCircle}>
            <MaterialCommunityIcons name="stethoscope" size={38} color="#FF3D00" />
          </View>
          <Text style={[styles.brandTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            Benzoe Healthcare
          </Text>
          <Text style={[styles.brandSubtitle, { color: isDarkMode ? '#AAA' : '#666' }]}>
            Connect with top verified medical specialists, instant queues & diagnostic care.
          </Text>
        </View>

        {/* Buttons container at the bottom (No Blur, No Image Background) */}
        <View style={styles.buttonsWrapper}>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: '#FF3D00' }]}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: isDarkMode ? '#222' : '#F5F7FA' }]}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}
          >
            <Text style={[styles.secondaryButtonText, { color: isDarkMode ? '#FFF' : '#121212' }]}>Log In</Text>
          </TouchableOpacity>

          {/* Legal Footer Disclaimer */}
          <View style={styles.disclaimerContainer}>
            <Text style={[styles.disclaimerText, { color: isDarkMode ? '#AAA' : '#666' }]}>
              By proceeding, you agree to our{' '}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('TermsAndConditions')}
              >
                Terms & Conditions
              </Text>
              {' '}and{' '}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('PrivacyPolicy')}
              >
                Privacy Policy
              </Text>
              .
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  topHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 10,
    zIndex: 10,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    gap: 4,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  centerHero: {
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 40,
  },
  brandIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF0EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFE0D8',
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    maxWidth: 290,
  },
  buttonsWrapper: {
    width: '100%',
    gap: 14,
    paddingBottom: 10,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF3D00',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  secondaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  disclaimerContainer: {
    marginTop: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  disclaimerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    fontWeight: '700',
    color: '#FF3D00',
    textDecorationLine: 'underline',
  },
});
