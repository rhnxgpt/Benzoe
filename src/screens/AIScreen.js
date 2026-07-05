import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';

export default function AIScreen() {
  const { theme, isDarkMode } = useTheme();
  const styles = useMemo(() => makeStyles(theme, isDarkMode), [theme, isDarkMode]);
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/bgvdo.gif')}
        style={{
          position: 'absolute',
          top: (height - width) / 2,
          left: (width - height) / 2,
          width: height,
          height: width,
          transform: [{ rotate: '-90deg' }],
        }}
        resizeMode="cover"
      />
      <BlurView intensity={100} tint={isDarkMode ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={theme.icon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Assistant</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="edit" size={20} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.chatContainer} 
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeContainer}>
          <View style={styles.iconWrapper}>
            <Feather name="cpu" size={48} color={theme.primary} />
          </View>
          <Text style={styles.welcomeTitle}>How can I help you today?</Text>
          <Text style={styles.welcomeSubtitle}>Ask anything about doctors, booking processes, or medical specialties.</Text>
        </View>
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (theme, isDarkMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 20,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: 24,
    paddingBottom: 150, // Leave space for the dock/prompt box
    flexGrow: 1,
    justifyContent: 'center',
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: isDarkMode ? 'rgba(32, 138, 239, 0.15)' : 'rgba(32, 138, 239, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
