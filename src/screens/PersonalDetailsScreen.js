import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { supabase, AuthStore } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';

export default function PersonalDetailsScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadExistingName = async () => {
      await AuthStore.init();
      const stored = AuthStore.getItem('user_name');
      if (stored && stored !== 'Rohan') {
        setFullName(stored);
      }
    };
    loadExistingName();
  }, []);

  const handleSave = async () => {
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      Alert.alert('Name Required', 'Please enter your name so we know what to call you.');
      return;
    }

    setLoading(true);

    try {
      await AuthStore.init();
      // Store in local AuthStore
      AuthStore.setItem('user_name', trimmedName);

      const userId = AuthStore.getItem('user_id');
      if (userId) {
        const parts = trimmedName.split(' ');
        const firstName = parts[0] || trimmedName;
        const lastName = parts.slice(1).join(' ') || '';

        await supabase
          .from('app_users')
          .update({
            first_name: firstName,
            last_name: lastName,
            name: trimmedName,
          })
          .eq('id', userId);
      }
    } catch (error) {
      console.log('Error saving user details:', error);
    } finally {
      setLoading(false);
      // Navigate to Main App Flow
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* TOP GRAPHIC ICON */}
          <View style={styles.iconCircle}>
            <Feather name="smile" size={36} color="#FF3D00" />
          </View>

          {/* MAIN QUESTION TITLE */}
          <Text style={[styles.title, { color: isDarkMode ? '#FFFFFF' : '#121212' }]}>
            What should we call you?
          </Text>
          <Text style={styles.subtitle}>
            Enter your full name so we can personalize your experience across appointments & live queue tracking.
          </Text>

          {/* INPUT FIELD */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>YOUR FULL NAME</Text>
            <View style={[styles.inputWrapper, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}>
              <Feather name="user" size={20} color="#FF3D00" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: isDarkMode ? '#FFFFFF' : '#121212' }]}
                placeholder="e.g. Rohan Gupta"
                placeholderTextColor="#999999"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoFocus
              />
            </View>
          </View>

          <View style={{ flex: 1, minHeight: 60 }} />

          {/* SUBMIT BUTTON */}
          <TouchableOpacity
            style={styles.ctaBtn}
            activeOpacity={0.85}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.btnRow}>
                <Text style={styles.ctaText}>Continue to App</Text>
                <Feather name="arrow-right" size={18} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingTop: 40,
      paddingBottom: 24,
    },
    iconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: '#FFF0EC',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    title: {
      fontSize: 26,
      fontWeight: '700',
      marginBottom: 8,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: 13.5,
      fontWeight: '500',
      color: '#777777',
      lineHeight: 20,
      marginBottom: 36,
    },
    inputContainer: {
      marginBottom: 20,
    },
    inputLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: '#999999',
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 16,
      paddingHorizontal: 16,
      height: 56,
      borderWidth: 1.5,
      borderColor: '#EEF2F6',
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
    },
    ctaBtn: {
      backgroundColor: '#FF3D00',
      height: 54,
      borderRadius: 27,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    btnRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    ctaText: {
      fontSize: 15,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
