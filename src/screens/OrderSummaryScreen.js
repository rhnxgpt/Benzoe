import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useBooking } from '../context/BookingContext';

export default function OrderSummaryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isDarkMode } = useTheme();
  const { addBooking } = useBooking();

  const {
    doctor = {},
    category = 'General Medicine',
    date = 'Today',
    problems = [],
    customDescription = null,
  } = route.params || {};

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('idle');
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [appliedCoupon, setAppliedCoupon] = useState('NEW10'); // NEW10 applied by default

  const priceNum = parseFloat((doctor.price || '₹800').replace(/[^0-9.]/g, '')) || 800;
  const platformFee = 49;
  const gst = Math.round(priceNum * 0.05);

  const couponDiscount = appliedCoupon === 'NEW10' ? Math.round(priceNum * 0.1) : 0;
  const grandTotal = Math.max(0, priceNum + platformFee + gst - couponDiscount);

  const queueNo = '#14';
  const patientsAhead = 2;
  const estimatedTime = 'In 35 mins • 04:45 PM';

  const handleStartPayment = () => {
    Alert.alert(
      'Payment API Corrupted',
      'Razorpay payment gateway API integration keys have not been configured yet. Connection failed.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Retry', onPress: () => handleStartPayment() },
      ]
    );
  };

  const handleCompleteSuccess = () => {
    setPaymentModalVisible(false);

    const newBooking = addBooking({
      doctor: {
        name: doctor.name || 'Dr. Rajesh Sharma',
        specialty: doctor.specialty || category,
        hospital: doctor.hospital || 'Manipal Hospital, Indiranagar',
        hospital_address: doctor.hospital_address || doctor.location || 'Indiranagar 100ft Road, Bengaluru',
        avatar: doctor.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
        gender: doctor.gender || 'male',
        rating: doctor.rating || '4.9',
        price: doctor.price || '₹800',
      },
      queueNo,
      patientsAhead,
      estimatedTime,
      date,
      problems,
      customDescription,
      grandTotal: `₹${grandTotal}`,
    });

    navigation.navigate('Queue', { queueType: 'Queue Pass', booking: newBooking });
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
          Order & Payment Summary
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* LIVE QUEUE ESTIMATE SECTION */}
        <View style={[styles.queueHighlightSection, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFF0EC' }]}>
          <View style={styles.queueRowTop}>
            <View style={styles.pulseRow}>
              <View style={styles.greenPulse} />
              <Text style={styles.queueTitleTag}>LIVE QUEUE ESTIMATE</Text>
            </View>
            <Text style={styles.queueHighlightText}>Queue {queueNo}</Text>
          </View>
          <Text style={styles.queueAheadText}>{patientsAhead} Patients Ahead in Line</Text>
          <Text style={styles.estimatedTimeText}>Estimated Visit: {estimatedTime}</Text>
        </View>

        {/* DOCTOR DETAILS CARD */}
        <View style={[styles.sectionWrapper, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderTitle}>Doctor & Hospital Info</Text>
          <View style={styles.docRow}>
            <Image
              source={doctor.gender === 'female' ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
              style={styles.docAvatar}
              resizeMode="contain"
            />
            <View style={styles.docInfo}>
              <Text style={[styles.docName, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                {doctor.name || 'Dr. Rajesh Sharma'}
              </Text>
              <Text style={styles.docCategory}>{category} • {doctor.experience || '12 Yrs Exp'}</Text>
              <Text style={styles.hospitalText}>{doctor.hospital || 'Manipal Hospital, Indiranagar'}</Text>
            </View>
          </View>
        </View>

        {/* SELECTED SYMPTOMS CARD */}
        <View style={[styles.sectionWrapper, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderTitle}>Selected Symptoms</Text>
          {problems.length > 0 ? (
            <View style={styles.symptomsChipsRow}>
              {problems.map((p, idx) => (
                <View key={idx} style={styles.symptomPill}>
                  <Text style={styles.symptomPillText}>{p}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noneText}>General Consultation</Text>
          )}

          {customDescription ? (
            <View style={styles.customDescBox}>
              <Text style={styles.customDescLabel}>Note:</Text>
              <Text style={styles.customDescValue}>"{customDescription}"</Text>
            </View>
          ) : null}
        </View>

        {/* COUPON SECTION */}
        <View style={[styles.sectionWrapper, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.sectionHeaderBetween}>
            <Text style={styles.sectionHeaderTitle}>Coupons & Offers</Text>
            <TouchableOpacity onPress={() => setCouponModalVisible(true)}>
              <Text style={styles.viewCouponsBtnText}>View More Coupons</Text>
            </TouchableOpacity>
          </View>

          {appliedCoupon ? (
            <View style={styles.appliedCouponBox}>
              <View style={styles.couponIconCircle}>
                <MaterialCommunityIcons name="ticket-percent-outline" size={20} color="#FF3D00" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.appliedCouponCode}>'{appliedCoupon}' Applied</Text>
                <Text style={styles.appliedCouponSub}>10% Instant Discount Savings (₹{couponDiscount})</Text>
              </View>
              <TouchableOpacity onPress={() => setAppliedCoupon(null)}>
                <Text style={styles.removeCouponText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.noCouponBox} onPress={() => setCouponModalVisible(true)}>
              <MaterialCommunityIcons name="ticket-percent-outline" size={20} color="#999999" />
              <Text style={styles.noCouponText}>Apply a Coupon Code for extra discount</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* BILLING & TAXES BREAKDOWN CARD */}
        <View style={[styles.sectionWrapper, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderTitle}>Billing Breakdown</Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Consultation Fee</Text>
            <Text style={[styles.billValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹{priceNum}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Platform Fee</Text>
            <Text style={[styles.billValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹{platformFee}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST & Govt Taxes (5%)</Text>
            <Text style={[styles.billValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹{gst}</Text>
          </View>

          {couponDiscount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.couponDiscountLabel}>Coupon Savings (NEW10)</Text>
              <Text style={styles.couponDiscountValue}>-₹{couponDiscount}</Text>
            </View>
          )}

          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={[styles.totalLabel, { color: isDarkMode ? '#FFF' : '#121212' }]}>Grand Total</Text>
            <Text style={styles.totalValue}>₹{grandTotal}</Text>
          </View>
        </View>

        {/* PAYMENT METHOD SELECTOR */}
        <View style={[styles.sectionWrapper, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderTitle}>Select Payment Method</Text>

          {['UPI / Google Pay / PhonePe', 'Credit / Debit Card', 'Razorpay Wallet', 'Net Banking'].map((method) => {
            const isSelected = selectedMethod === method;
            return (
              <TouchableOpacity
                key={method}
                style={[styles.methodRow, isSelected && styles.selectedMethodRow]}
                onPress={() => setSelectedMethod(method)}
                activeOpacity={0.8}
              >
                <View style={[styles.radioCircle, isSelected && styles.selectedRadio]}>
                  {isSelected && <View style={styles.radioDot} />}
                </View>
                <Text style={[styles.methodName, { color: isDarkMode ? '#FFF' : '#121212' }, isSelected && styles.selectedMethodText]}>
                  {method}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FOOTER CTA */}
      <View style={[styles.fixedFooter, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderTopColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <View>
          <Text style={styles.payLabel}>Total Payable</Text>
          <Text style={[styles.payAmount, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹{grandTotal}</Text>
        </View>

        <TouchableOpacity style={styles.payCtaBtn} onPress={handleStartPayment} activeOpacity={0.85}>
          <MaterialCommunityIcons name="shield-check" size={18} color="#FFF" />
          <Text style={styles.payCtaText}>Pay via Razorpay</Text>
        </TouchableOpacity>
      </View>

      {/* VIEW MORE COUPONS MODAL */}
      <Modal visible={couponModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlayBottom}>
          <View style={[styles.couponSheet, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}>
            <View style={styles.sheetHeaderRow}>
              <Text style={[styles.sheetTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>Available Coupons</Text>
              <TouchableOpacity onPress={() => setCouponModalVisible(false)}>
                <Feather name="x" size={22} color={isDarkMode ? '#FFF' : '#121212'} />
              </TouchableOpacity>
            </View>

            {/* COUPON NEW10 */}
            <View style={[styles.couponCardItem, { backgroundColor: isDarkMode ? '#2A2A2A' : '#FAFAFA' }]}>
              <View style={styles.couponCardTop}>
                <View style={styles.couponTagBadge}>
                  <Text style={styles.couponTagText}>NEW10</Text>
                </View>
                <TouchableOpacity
                  style={[styles.applyCouponBtn, appliedCoupon === 'NEW10' && styles.appliedBtnState]}
                  onPress={() => {
                    setAppliedCoupon(appliedCoupon === 'NEW10' ? null : 'NEW10');
                    setCouponModalVisible(false);
                  }}
                >
                  <Text style={[styles.applyCouponBtnText, appliedCoupon === 'NEW10' && styles.appliedBtnTextState]}>
                    {appliedCoupon === 'NEW10' ? 'Applied' : 'Apply'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.couponOfferTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                10% OFF on First Doctor Queue Booking
              </Text>
              <Text style={styles.couponOfferSub}>Save up to ₹100 on your consultation fee.</Text>
            </View>

            {/* EMPTY NOTICE FOR OTHER COUPONS */}
            <View style={styles.noMoreCouponsNote}>
              <Text style={styles.noMoreText}>No other coupons available yet.</Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* SIMULATED RAZORPAY PAYMENT MODAL */}
      <Modal visible={paymentModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}>
            {paymentStatus === 'processing' && (
              <View style={styles.modalContentCenter}>
                <ActivityIndicator size="large" color="#FF3D00" />
                <Text style={[styles.processingTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  Processing Payment via Razorpay...
                </Text>
                <Text style={styles.processingSub}>Please wait while your queue position is confirmed</Text>
              </View>
            )}

            {paymentStatus === 'error' && (
              <View style={styles.modalContentCenter}>
                <View style={styles.errorIconCircle}>
                  <Feather name="alert-triangle" size={32} color="#FFF" />
                </View>
                <Text style={[styles.errorTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  Razorpay Gateway API Corrupted
                </Text>
                <Text style={styles.errorSub}>
                  Razorpay payment gateway API integration keys have not been configured yet. Connection failed.
                </Text>

                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={handleStartPayment}
                  activeOpacity={0.85}
                >
                  <Feather name="refresh-cw" size={15} color="#FFF" />
                  <Text style={styles.retryBtnText}>Retry Gateway Connection</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bypassBtn}
                  onPress={handleCompleteSuccess}
                  activeOpacity={0.8}
                >
                  <Text style={styles.bypassBtnText}>Simulate Test Pass (Dev Demo)</Text>
                </TouchableOpacity>
              </View>
            )}

            {paymentStatus === 'success' && (
              <View style={styles.modalContentCenter}>
                <View style={styles.successIconCircle}>
                  <Feather name="check" size={36} color="#FFF" />
                </View>
                <Text style={[styles.successTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  Payment Successful!
                </Text>
                <Text style={styles.successSub}>
                  ₹{grandTotal} paid successfully. Your Queue {queueNo} has been assigned.
                </Text>

                <TouchableOpacity style={styles.viewPassBtn} onPress={handleCompleteSuccess} activeOpacity={0.85}>
                  <Text style={styles.viewPassBtnText}>View Queue Pass</Text>
                  <Feather name="arrow-right" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  /* QUEUE HIGHLIGHT */
  queueHighlightSection: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  queueRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3D00',
  },
  queueTitleTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FF3D00',
    letterSpacing: 0.5,
  },
  queueHighlightText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF3D00',
  },
  queueAheadText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#121212',
    marginTop: 2,
  },
  estimatedTimeText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#666666',
    marginTop: 2,
  },

  /* SECTIONS */
  sectionWrapper: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  sectionHeaderBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewCouponsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3D00',
  },

  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  docAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    fontSize: 15,
    fontWeight: '700',
  },
  docCategory: {
    fontSize: 12,
    color: '#FF3D00',
    fontWeight: '600',
    marginTop: 1,
  },
  hospitalText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },

  /* SYMPTOMS */
  symptomsChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  symptomPill: {
    backgroundColor: '#FFF0EC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  symptomPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3D00',
  },
  noneText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#777777',
  },
  customDescBox: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  customDescLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555555',
  },
  customDescValue: {
    fontSize: 12,
    color: '#121212',
    fontStyle: 'italic',
    marginTop: 2,
  },

  /* COUPON BOX */
  appliedCouponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0EC',
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  couponIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  appliedCouponCode: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FF3D00',
  },
  appliedCouponSub: {
    fontSize: 11,
    fontWeight: '500',
    color: '#666666',
    marginTop: 1,
  },
  removeCouponText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E74C3C',
  },
  noCouponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  noCouponText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#777777',
  },

  /* BILLING */
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#777777',
  },
  billValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  couponDiscountLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#2ECC71',
  },
  couponDiscountValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2ECC71',
  },
  totalRow: {
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF3D00',
  },

  /* PAYMENT METHODS */
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    gap: 12,
  },
  selectedMethodRow: {
    backgroundColor: '#FFF0EC',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#CCCCCC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadio: {
    borderColor: '#FF3D00',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3D00',
  },
  methodName: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  selectedMethodText: {
    fontWeight: '700',
    color: '#FF3D00',
  },

  /* FIXED FOOTER */
  fixedFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  payLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#777777',
  },
  payAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  payCtaBtn: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  payCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  /* COUPON SHEET MODAL */
  modalOverlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  couponSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '60%',
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  couponCardItem: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  couponCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  couponTagBadge: {
    backgroundColor: '#FFF0EC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFDCD3',
  },
  couponTagText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF3D00',
    letterSpacing: 0.5,
  },
  applyCouponBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#FF3D00',
  },
  appliedBtnState: {
    backgroundColor: '#2ECC71',
  },
  applyCouponBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  appliedBtnTextState: {
    color: '#FFFFFF',
  },
  couponOfferTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  couponOfferSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },
  noMoreCouponsNote: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  noMoreText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#999999',
  },

  /* SIMULATED PAYMENT MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalContentCenter: {
    alignItems: 'center',
    width: '100%',
  },
  processingTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },
  processingSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#777777',
    marginTop: 4,
    textAlign: 'center',
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2ECC71',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  successSub: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#666666',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  viewPassBtn: {
    marginTop: 20,
    width: '100%',
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  viewPassBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  errorIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E74C3C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorSub: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#666666',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 20,
    width: '100%',
    height: 46,
    borderRadius: 23,
    backgroundColor: '#E74C3C',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  bypassBtn: {
    marginTop: 10,
    paddingVertical: 8,
  },
  bypassBtnText: {
    color: '#777777',
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});
