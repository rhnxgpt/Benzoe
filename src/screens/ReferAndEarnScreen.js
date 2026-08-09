import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Share,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function ReferAndEarnScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const [copied, setCopied] = useState(false);

  const referralCode = 'BENZOE-ROHAN250';

  const handleCopyCode = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Use my code ${referralCode} on Benzoe Healthcare app to get ₹250 cashback on your first doctor queue! Download Benzoe: https://benzoe.health/invite/${referralCode}`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Refer & Earn
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* TOP GRAPHIC */}
        <View style={styles.topGraphicContainer}>
          <View style={[styles.graphicCircle, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}>
            <MaterialCommunityIcons name="gift-outline" size={48} color="#FF3D00" />
          </View>
        </View>

        {/* TITLE & SUBTITLE */}
        <View style={styles.titleSection}>
          <Text style={[styles.mainTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            Invite Friends, Earn ₹250
          </Text>
          <Text style={styles.subTitle}>
            Share your unique code with friends. When they join their first queue, you both get ₹250 cashback added to your wallet.
          </Text>
        </View>

        {/* 3 SIMPLE STEPS */}
        <View style={styles.stepsSection}>
          <Text style={styles.sectionHeaderLabel}>HOW IT WORKS</Text>

          <View style={[styles.stepRow, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepTextWrapper}>
              <Text style={[styles.stepTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                Share Code or Link
              </Text>
              <Text style={styles.stepSub}>Send your referral code to your friends and family.</Text>
            </View>
          </View>

          <View style={[styles.stepRow, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepTextWrapper}>
              <Text style={[styles.stepTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                Friend Joins Doctor Queue
              </Text>
              <Text style={styles.stepSub}>Your friend downloads the app and joins a doctor queue.</Text>
            </View>
          </View>

          <View style={[styles.stepRow, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepTextWrapper}>
              <Text style={[styles.stepTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                Get Instant Cashback
              </Text>
              <Text style={styles.stepSub}>₹250 cashback is credited directly to your wallet.</Text>
            </View>
          </View>
        </View>

        {/* REFERRAL CODE BOX */}
        <View style={[styles.codeContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.codeLabel}>YOUR REFERRAL CODE</Text>
          <View style={styles.codeDisplayRow}>
            <Text style={styles.codeText}>{referralCode}</Text>
            <TouchableOpacity
              style={[styles.copyBtn, copied && styles.copyBtnSuccess]}
              onPress={handleCopyCode}
              activeOpacity={0.8}
            >
              <Text style={styles.copyBtnText}>{copied ? "Copied" : "Copy Code"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* MAIN CTA BUTTON */}
        <TouchableOpacity style={styles.shareCtaBtn} onPress={handleShare} activeOpacity={0.85}>
          <Feather name="share-2" size={18} color="#FFFFFF" />
          <Text style={styles.shareCtaText}>Share via Link</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },

  /* GRAPHIC */
  topGraphicContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  graphicCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* TITLE */
  titleSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 19,
  },

  /* STEPS */
  stepsSection: {
    marginBottom: 28,
    gap: 12,
  },
  sectionHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 14,
  },
  stepNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF0EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF3D00',
  },
  stepTextWrapper: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  stepSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },

  /* CODE BOX */
  codeContainer: {
    padding: 18,
    borderRadius: 16,
    marginBottom: 24,
  },
  codeLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  codeDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF3D00',
    letterSpacing: 1,
  },
  copyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#121212',
  },
  copyBtnSuccess: {
    backgroundColor: '#2ECC71',
  },
  copyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },

  /* CTA BUTTON */
  shareCtaBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  shareCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
