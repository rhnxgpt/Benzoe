import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function PrivacyPolicyScreen() {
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
        <Text style={[styles.headerTitle, { color: theme.text }]}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.lastUpdated, { color: theme.textSecondary || '#666' }]}>
          Last Updated: August 9, 2026
        </Text>

        <Text style={[styles.paragraph, { color: theme.text }]}>
          At Benzoe Healthcare ("Benzoe", "we", "our"), protecting your privacy and confidential health information is our highest priority. This Privacy Policy explains how we collect, use, store, share, and safeguard your personal and health data in compliance with Apple App Store Guidelines, Google Play Store Policies, and applicable privacy regulations (including HIPAA & GDPR principles).
        </Text>

        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Personal Details: Name, email address, phone number, date of birth, gender, and delivery/home address.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Protected Health Information (PHI): Medical history, symptom records, consultation notes, prescriptions, and lab test results uploaded or shared during consultations.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Payment & Wallet Data: Payment transaction records, wallet balance history, refund records (processed securely via PCI-DSS compliant gateways; credit card numbers are never stored on our servers).
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Device & Usage Data: IP address, device model, OS version, app usage statistics, and notification tokens for security and service operation.
        </Text>

        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - To facilitate doctor consultations, video calls, e-prescriptions, and home lab bookings.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - To process payments, wallet refunds, and referral reward disbursements.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - To send critical appointment reminders, order updates, and security alerts.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - To improve app performance, customer support, and user security.
        </Text>

        <Text style={styles.sectionTitle}>3. Data Protection & Security</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          We utilize enterprise-grade 256-bit AES encryption for stored health data and TLS 1.3 encryption for all data transmission. Video consultations are conducted over end-to-end encrypted real-time streams to ensure confidential provider-patient communication.
        </Text>

        <Text style={styles.sectionTitle}>4. Sharing of Information</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          WE DO NOT SELL YOUR PERSONAL OR HEALTH DATA TO THIRD PARTIES OR ADVERTISERS. Your health details are shared only with:
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Verified doctors and medical specialists treating you.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Certified diagnostic laboratories to fulfill requested lab tests.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Law enforcement or regulatory authorities only when required by law or subpoena.
        </Text>

        <Text style={styles.sectionTitle}>5. Your Rights & Account Deletion</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          In full accordance with App Store & Google Play Store requirements:
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Access & Export: You may request a copy of your personal and health records stored in the app.
        </Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          - Account Deletion: You can request complete deletion of your account and personal data directly in the Profile settings or by emailing privacy@benzoehealth.com.
        </Text>

        <Text style={styles.sectionTitle}>6. Children's Privacy</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          Benzoe services for minors under 18 must be managed directly by a parent or legal guardian through a registered adult account.
        </Text>

        <Text style={styles.sectionTitle}>7. Contact Our Privacy Officer</Text>
        <Text style={[styles.paragraph, { color: theme.text }]}>
          For privacy concerns, data requests, or compliance inquiries, please contact our Data Protection Officer at privacy@benzoehealth.com.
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
