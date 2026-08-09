import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useBooking } from '../context/BookingContext';

export default function QueueScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isDarkMode } = useTheme();
  const { activeBooking } = useBooking();

  const booking = route.params?.booking || activeBooking || {
    id: 'bkn-101',
    queueNo: '#14',
    patientsAhead: 2,
    estimatedTime: 'In 35 mins • 04:45 PM',
    date: 'Today, 04:30 PM',
    doctor: {
      name: 'Dr. Rajesh Sharma',
      specialty: 'Cardiology',
      hospital: 'Manipal Hospital, Indiranagar',
      hospital_address: '100ft Road, Indiranagar, Bengaluru',
      gender: 'male',
      rating: '4.9',
      price: '₹800',
    },
    problems: ['Chest Pain', 'High Blood Pressure'],
    grandTotal: '₹849',
  };

  const doc = booking.doctor || {};

  const handleSharePass = async () => {
    try {
      await Share.share({
        message: `Benzoe Live Queue Pass: Queue ${booking.queueNo} for ${doc.name} at ${doc.hospital}. Estimated visit: ${booking.estimatedTime}`,
      });
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('MainTabs')}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Live Queue Pass
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={handleSharePass}>
          <Feather name="share-2" size={20} color="#FF3D00" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* LIVE QUEUE STATUS HERO TICKET (OFF-WHITE CONTAINER WITH RED ACCENTS) */}
        <View style={[styles.queueTicketContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.ticketHeaderRow}>
            <View style={styles.livePulseRow}>
              <View style={styles.pulseDot} />
              <Text style={styles.liveTagText}>LIVE QUEUE POSITION</Text>
            </View>
            <Text style={styles.passIdText}>ID: {booking.id || 'BKN-8821'}</Text>
          </View>

          <View style={styles.tokenBigRow}>
            <Text style={[styles.tokenNumberBig, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              Queue {booking.queueNo || '#14'}
            </Text>
            <View style={styles.aheadBadge}>
              <Text style={styles.aheadBadgeText}>{booking.patientsAhead || 2} Ahead</Text>
            </View>
          </View>

          <Text style={styles.estimatedVisitText}>
            Estimated Visit Time: <Text style={{ fontWeight: '700', color: '#FF3D00' }}>{booking.estimatedTime}</Text>
          </Text>

          {/* Progress Bar */}
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: '70%' }]} />
          </View>
        </View>

        {/* DOCTOR CONSULTATION INFO */}
        <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderLabel}>Doctor & Consultation</Text>
          <View style={styles.docRow}>
            <Image
              source={doc.gender === 'female' ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
              style={styles.docAvatar}
              resizeMode="contain"
            />
            <View style={styles.docInfo}>
              <Text style={[styles.docName, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                {doc.name || 'Dr. Rajesh Sharma'}
              </Text>
              <Text style={styles.docSpec}>{doc.specialty || 'Cardiology'}</Text>
              <Text style={styles.docHospital}>{doc.hospital || 'Manipal Hospital'}</Text>
            </View>
          </View>
        </View>

        {/* HOSPITAL LOCATION & DIRECTIONS */}
        <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.cardHeaderRow}>
            <MaterialIcons name="location-on" size={18} color="#FF3D00" />
            <Text style={[styles.cardTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              Hospital Location to Reach
            </Text>
          </View>

          <Text style={[styles.hospitalName, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            {doc.hospital || 'Manipal Hospital'}
          </Text>
          <Text style={styles.hospitalAddress}>
            {doc.hospital_address || '100ft Road, Indiranagar, Bengaluru, Karnataka 560038'}
          </Text>

          <TouchableOpacity style={styles.mapDirectionsBtn} activeOpacity={0.85}>
            <Feather name="navigation" size={15} color="#FFF" />
            <Text style={styles.mapDirectionsText}>Get Map Directions (2.4 km)</Text>
          </TouchableOpacity>
        </View>

        {/* REPORTED SYMPTOMS */}
        <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderLabel}>Reported Symptoms</Text>
          {booking.problems && booking.problems.length > 0 ? (
            <View style={styles.symptomsRow}>
              {booking.problems.map((prob, i) => (
                <View key={i} style={styles.symptomPill}>
                  <Text style={styles.symptomPillText}>{prob}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noneText}>General Medical Consultation</Text>
          )}
        </View>

        {/* RECEIPT / BILLING SUMMARY */}
        <View style={[styles.infoSection, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <Text style={styles.sectionHeaderLabel}>Payment Receipt</Text>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Total Paid via Razorpay</Text>
            <Text style={styles.receiptAmount}>{booking.grandTotal || '₹849'}</Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Payment Status</Text>
            <Text style={styles.statusSuccessText}>Paid & Confirmed</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('MainTabs')}
          activeOpacity={0.85}
        >
          <Feather name="home" size={16} color="#FFF" />
          <Text style={styles.homeBtnText}>Return to Home</Text>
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
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  /* HERO TICKET */
  queueTicketContainer: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  ticketHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  livePulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3D00',
  },
  liveTagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FF3D00',
    letterSpacing: 0.5,
  },
  passIdText: {
    fontSize: 11,
    color: '#888888',
    fontWeight: '500',
  },
  tokenBigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  tokenNumberBig: {
    fontSize: 30,
    fontWeight: '700',
  },
  aheadBadge: {
    backgroundColor: '#FFF0EC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  aheadBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3D00',
  },
  estimatedVisitText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#666666',
    marginTop: 6,
  },
  progressTrack: {
    height: 5,
    backgroundColor: '#EEEEEE',
    borderRadius: 2.5,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF3D00',
    borderRadius: 2.5,
  },

  /* SECTIONS */
  infoSection: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  sectionHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.5,
    marginBottom: 10,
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
  docSpec: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3D00',
    marginTop: 1,
  },
  docHospital: {
    fontSize: 11,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },

  /* LOCATION */
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  hospitalName: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  hospitalAddress: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
    marginTop: 2,
    lineHeight: 16,
  },
  mapDirectionsBtn: {
    marginTop: 12,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mapDirectionsText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* SYMPTOMS */
  symptomsRow: {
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
    fontSize: 12,
    fontWeight: '500',
    color: '#777777',
  },

  /* RECEIPT */
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  receiptLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#777777',
  },
  receiptAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF3D00',
  },
  statusSuccessText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2ECC71',
  },

  /* HOME BUTTON */
  homeBtn: {
    marginTop: 10,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#121212',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  homeBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
