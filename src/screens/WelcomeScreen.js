import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useVideoPlayer, VideoView } from 'expo-video';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();

  const videoSource = require('../../assets/mainvdo.mp4');
  const player = useVideoPlayer(videoSource, (playerInstance) => {
    playerInstance.loop = false;
    playerInstance.muted = false; // Play with audio
    playerInstance.play();
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background Video */}
      <VideoView
        style={StyleSheet.absoluteFill}
        player={player}
        allowsFullscreen={false}
        allowsPictureInPicture={false}
        showsPlaybackControls={false}
        contentFit="cover"
        nativeResizeMode="cover"
      />

      {/* Dark overlay to ensure readability */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255, 255, 255, 0)' }]} />

      <SafeAreaView style={styles.overlayContainer}>
        {/* Spacer to push buttons to the bottom */}
        <View style={styles.topSpacer} />

        {/* Buttons container at the bottom with a blur of 25 */}
        <View style={styles.bottomContainer}>
          <BlurView intensity={50} tint="light" style={styles.blurWrapper}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: '#5c1010' }]}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.8}
            >
              <Text style={[styles.primaryButtonText, { color: '#FFF' }]}>Get Started</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryButton, { borderColor: 'rgba(255, 255, 255, 0)', backgroundColor: 'rgba(255, 255, 255, 1)' }]}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.8}
            >
              <Text style={[styles.secondaryButtonText, { color: '#000000' }]}>Log In</Text>
            </TouchableOpacity>
          </BlurView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,

    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 24,
  },
  topSpacer: {
    flex: 1,
  },
  bottomContainer: {
    width: '100%',
    marginBottom: -800,

  },
  blurWrapper: {
    paddingHorizontal: 24,
    paddingVertical: 50,

    gap: 16,
    overflow: 'hidden',
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  secondaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
});
