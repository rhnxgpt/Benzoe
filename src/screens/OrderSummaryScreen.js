import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
let RazorpayCheckout;
try {
  RazorpayCheckout = require('react-native-razorpay').default;
} catch (e) {
  console.warn('Razorpay native module not linked.');
}
import * as Supabase from '../lib/supabase';
export default function OrderSummaryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  
  // Destructure with fallbacks
  const { 
    doctor = {}, 
    category = 'Category', 
    date = '0', 
    problems = [], 
    customDescription = null 
  } = route.params || {};

  // Parse price and calculate billing
  const basePriceStr = doctor.price || '$300';
  const basePrice = parseFloat(basePriceStr.replace(/[^0-9.]/g, '')) || 300;
  const gst = basePrice * 0.18;
  const platformFee = 5.00;
  const grandTotal = basePrice + gst + platformFee;

  // Format date
  const today = new Date();
  const appointmentDate = new Date(today);
  appointmentDate.setDate(today.getDate() + parseInt(date));
  const dateString = appointmentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

  // Generate a mock queue number
  const queueNumber = Math.floor(Math.random() * 50) + 10;

const handleConfirm = async () => {
  // Fetch Razorpay public key from Supabase secrets
  const razorKey = await Supabase.getSecret('RAZORPAY_KEY_ID');
  if (!razorKey) {
    alert('Payment configuration missing');
    return;
  }
  // Guard: ensure Razorpay native module is available
  if (!RazorpayCheckout) {
    alert('Payment functionality not available on this device.');
    return;
  }
  const options = {
    description: 'Appointment Booking',
    currency: 'INR',
    key: razorKey,
    amount: Math.round(grandTotal * 100), // paise
    name: 'Benzoe Mobile',
    theme: { color: theme.primary },
  };
  try {
    const data = await RazorpayCheckout.open(options);
    // TODO: verify payment on backend in production
    navigation.navigate('Home');
    alert('Payment successful! Booking confirmed.');
  } catch (e) {
    alert(`Payment failed: ${e.description || e.message}`);
  }
};
    
  

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={theme.icon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Summary</Text>
        <View style={{ width: 60 }} /> {/* Placeholder for alignment */}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Doctor Overview Card */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Doctor Details</Text>
          <View style={styles.doctorRow}>
            <Image 
              source={{ uri: doctor.avatar || 'https://i.pravatar.cc/150?img=11' }} 
              style={styles.doctorAvatar} 
            />
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>{doctor.name || 'Dr. Koushik Sarkar'}</Text>
              <Text style={styles.doctorCategory}>{category}</Text>
              <View style={styles.hospitalRow}>
                <MaterialCommunityIcons name="hospital-building" size={14} color={theme.textSecondary} />
                <Text style={styles.hospitalText}>{doctor.hospital || 'Apollo Care Center'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Appointment Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Appointment Details</Text>
          
          <View style={styles.detailRow}>
            <Feather name="calendar" size={18} color={theme.textTertiary} />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{dateString}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Feather name="users" size={18} color={theme.textTertiary} />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Queue Status</Text>
              <Text style={styles.detailValue}>Number {queueNumber} in Queue</Text>
              <Text style={styles.detailSubValue}>Estimated wait: ~45 mins</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Feather name="activity" size={18} color={theme.textTertiary} />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Described Problems</Text>
              <Text style={styles.detailValue}>{problems.length > 0 ? problems.join(', ') : 'None specified'}</Text>
              {customDescription ? (
                <Text style={styles.customDescText}>"{customDescription}"</Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Location Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Location</Text>
          <View style={styles.detailRow}>
            <MaterialIcons name="location-pin" size={20} color="#4A85F6" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailValue}>{doctor.hospital || 'Apollo Care Center'}</Text>
              <Text style={styles.detailSubValue}>123 Medical Avenue, New York, NY</Text>
              <Text style={styles.distanceText}>📍 2.5 km away from your location</Text>
            </View>
          </View>
        </View>

        {/* Billing Summary Card */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Billing Details</Text>
          
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Consultation Fee</Text>
            <Text style={styles.billingValue}>${basePrice.toFixed(2)}</Text>
          </View>
          
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>GST (18%)</Text>
            <Text style={styles.billingValue}>${gst.toFixed(2)}</Text>
          </View>

          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Platform Fee</Text>
            <Text style={styles.billingValue}>${platformFee.toFixed(2)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billingRowTotal}>
            <Text style={styles.billingLabelTotal}>Grand Total</Text>
            <Text style={styles.billingValueTotal}>${grandTotal.toFixed(2)}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Fixed CTA Button */}
      <View style={styles.fixedCtaContainer}>
        <TouchableOpacity 
          style={styles.ctaBtn} 
          activeOpacity={0.8}
          onPress={handleConfirm}
        >
          <Text style={styles.ctaBtnText}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 10,
  },
  iconButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 16,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: theme.iconBackground,
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 16,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 2,
  },
  doctorCategory: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textSecondary,
    marginBottom: 4,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hospitalText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    marginLeft: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  detailSubValue: {
    fontSize: 12,
    fontWeight: '400',
    color: theme.textSecondary,
    marginTop: 2,
  },
  customDescText: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4A85F6',
    marginTop: 6,
    backgroundColor: theme.iconBackground,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  billingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billingLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textSecondary,
  },
  billingValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text,
  },
  divider: {
    height: 1,
    backgroundColor: theme.border,
    marginVertical: 12,
  },
  billingRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billingLabelTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  billingValueTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  fixedCtaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: theme.background,
  },
  ctaBtn: {
    width: '100%',
    height: 60,
    backgroundColor: theme.primary,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.primaryText,
  },
});
