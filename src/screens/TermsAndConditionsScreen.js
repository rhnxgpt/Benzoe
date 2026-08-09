import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function TermsAndConditionsScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8F9FA' }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border || '#EFEFEF' }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: isDarkMode ? '#222' : '#FFF' }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Terms & Conditions</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.lastUpdated, { color: theme.textSecondary || '#666' }]}>
          Last Updated: August 9, 2026
        </Text>

        <Text style={[styles.paragraph, { color: theme.text }]}>
          Welcome to Benzoe Healthcare ("Benzoe", "we", "us", or "our"). By accessing or using our mobile application and services, you agree to be bound by these Terms and Conditions. Please read them carefully before using our platform.
        </Text>

        <Text style={styles.sectionTitle}>1. Medical & Emergency Disclaimer</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          Benzoe provides a technology platform connecting users with verified healthcare providers, doctors, and diagnostic services. BENZOE IS NOT AN EMERGENCY MEDICAL SERVICE. IF YOU ARE EXPERIENCING A MEDICAL EMERGENCY, CALL YOUR LOCAL EMERGENCY SERVICES IMMEDIATELY (e.g., 911 / 112).
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          Information provided on the platform is for general informational purposes only and does not constitute medical advice or diagnosis. Always consult a qualified physician regarding any medical condition.
        </Text>

        <Text style={styles.sectionTitle}>2. Account Creation & Eligibility</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          You must be at least 18 years old or the legal age of majority in your jurisdiction to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities conducted through your account. You agree to provide accurate, current, and complete personal and medical details.
        </Text>

        <Text style={styles.sectionTitle}>3. Doctor Appointments & Telehealth Services</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          Teleconsultations and clinic bookings are provided by independent licensed doctors. Benzoe facilitates appointment scheduling, video/audio communications, and digital prescriptions. Doctors are solely responsible for their clinical judgments, diagnoses, and treatment recommendations.
        </Text>

        <Text style={styles.sectionTitle}>4. Payments, Refunds & Wallet</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Payment for consultations, lab tests, and health packages must be completed through supported payment gateways or Benzoe Wallet balance.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Refunds: Cancellations made at least 2 hours prior to a scheduled consultation are eligible for a 100% refund credited to your Benzoe Wallet or original payment method within 3-5 business days.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - If a doctor fails to attend a scheduled appointment, a full refund will be automatically processed.
        </Text>

        <Text style={styles.sectionTitle}>5. Refer & Earn & Promotional Rewards</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          Referral rewards and promotional discounts are subject to verification. Benzoe reserves the right to modify, revoke, or restrict rewards in cases of suspected fraudulent behavior, multiple account creations, or terms violations.
        </Text>

        <Text style={styles.sectionTitle}>6. Intellectual Property</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          All trademarks, logos, content, code, and design elements within the application are the exclusive property of Benzoe. Unauthorised reproduction or distribution is strictly prohibited.
        </Text>

        <Text style={styles.sectionTitle}>7. Limitation of Liability</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          To the maximum extent permitted by applicable law, Benzoe and its affiliates shall not be liable for indirect, incidental, special, or consequential damages resulting from your use of the app, service interruptions, or third-party provider actions.
        </Text>

        <Text style={styles.sectionTitle}>8. Store Policy Compliance & Amendments</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          These terms comply with Apple App Store Guidelines and Google Play Store Developer Policies. We reserve the right to update these terms at any time. Continued use of the application constitutes acceptance of updated terms.
        </Text>

        <Text style={styles.sectionTitle}>9. Contact Us</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          If you have any questions regarding these Terms & Conditions, please contact us at support@benzoehealth.com.
        </Text>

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
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  lastUpdated: {
    fontSize: 13,
    marginBottom: 16,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
    color: '#0066FF',
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 10,
  },
});
