import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Feather, MaterialIcons, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const getNext7Days = () => {
  const dates = [];
  const today = new Date();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    dates.push({
      id: i.toString(),
      dateNumber: nextDate.getDate().toString(),
      month: monthNames[nextDate.getMonth()],
      dayName: i === 0 ? 'Today' : dayNames[nextDate.getDay()],
      fullDate: nextDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    });
  }
  return dates;
};

export default function DoctorDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isDarkMode } = useTheme();

  const { doctor = {}, category = 'Specialist' } = route.params || {};

  const [dates, setDates] = useState([]);
  const [selectedDateId, setSelectedDateId] = useState('0');
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    setDates(getNext7Days());
  }, []);

  const docName = doctor.name || 'Dr. Rajesh Sharma';
  const docSpecialty = doctor.specialty || doctor.category || category || 'Cardiology';
  const docHospital = doctor.hospital || doctor.hospital_name || 'Manipal Hospital, Indiranagar';
  const docLocation = doctor.hospital_address || doctor.location || '100ft Road, Indiranagar, Bengaluru';
  const docExp = doctor.experience || '12 Yrs Exp';
  const docQual = doctor.qualification || (doctor.specialty ? `MBBS, MD (${docSpecialty})` : 'MBBS, MD (Gold Medalist)');
  const docRating = doctor.rating || '4.9';
  const docPrice = doctor.price || '₹800';
  const isFemale = doctor.gender === 'female';

  const selectedDateObj = dates.find((d) => d.id === selectedDateId) || dates[0] || {};

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Doctor Profile
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => setIsLiked(!isLiked)}>
          <Ionicons name={isLiked ? "heart" : "heart-outline"} size={22} color={isLiked ? "#FF3D00" : (isDarkMode ? '#FFF' : '#121212')} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* DOCTOR HERO PROFILE CARD */}
        <View style={[styles.heroProfileCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.avatarWrapper}>
            <Image
              source={isFemale ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
              style={styles.doctorAvatarLg}
              resizeMode="contain"
            />
            <View style={styles.verifiedBadgeCircle}>
              <MaterialIcons name="verified" size={16} color="#FFFFFF" />
            </View>
          </View>

          <Text style={[styles.docNameLg, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docName}</Text>
          <View style={styles.categoryPill}>
            <Feather name="activity" size={12} color="#FF3D00" />
            <Text style={styles.categoryPillText}>{docSpecialty}</Text>
          </View>

          {/* RATING & REVIEWS ROW */}
          <View style={styles.ratingRowCenter}>
            <View style={styles.starBadge}>
              <Ionicons name="star" size={13} color="#FFC107" />
              <Text style={styles.ratingScoreText}>{docRating}</Text>
            </View>
            <Text style={styles.reviewsCountText}>• 128 Verified Patients Reviews</Text>
          </View>
        </View>

        {/* 4 GRID STAT CARDS WITH ICON EMBLEMS */}
        <View style={styles.statsGrid}>
          <View style={[styles.statGridCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={[styles.iconEmblemCircle, { backgroundColor: '#FFF0EC' }]}>
              <Feather name="award" size={18} color="#FF3D00" />
            </View>
            <Text style={[styles.statValueText, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docExp}</Text>
            <Text style={styles.statLabelText}>Experience</Text>
          </View>

          <View style={[styles.statGridCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={[styles.iconEmblemCircle, { backgroundColor: '#EBF3FF' }]}>
              <MaterialCommunityIcons name="school-outline" size={20} color="#0066FF" />
            </View>
            <Text style={[styles.statValueText, { color: isDarkMode ? '#FFF' : '#121212' }]} numberOfLines={1}>MBBS, MD</Text>
            <Text style={styles.statLabelText}>Qualification</Text>
          </View>

          <View style={[styles.statGridCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={[styles.iconEmblemCircle, { backgroundColor: '#E8F8F5' }]}>
              <Ionicons name="heart-outline" size={18} color="#16A085" />
            </View>
            <Text style={[styles.statValueText, { color: isDarkMode ? '#FFF' : '#121212' }]}>4.8k+</Text>
            <Text style={styles.statLabelText}>Patients Treated</Text>
          </View>

          <View style={[styles.statGridCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={[styles.iconEmblemCircle, { backgroundColor: '#FFF9E6' }]}>
              <Feather name="dollar-sign" size={18} color="#D4AC0D" />
            </View>
            <Text style={[styles.statValueText, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docPrice}</Text>
            <Text style={styles.statLabelText}>Consult Fee</Text>
          </View>
        </View>

        {/* LIVE QUEUE STATUS BADGE */}
        <View style={[styles.liveQueueBadgeContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFF0EC' }]}>
          <View style={styles.queueHeaderRow}>
            <View style={styles.pulseRow}>
              <View style={styles.pulseDot} />
              <Text style={styles.liveQueueTag}>LIVE QUEUE ACTIVE</Text>
            </View>
            <Feather name="clock" size={14} color="#FF3D00" />
          </View>

          <Text style={[styles.queueTitleText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            Queue #14 Currently Active
          </Text>
          <Text style={styles.queueSubText}>2 Patients Ahead in Line • ~35 mins Estimated Wait</Text>
        </View>

        {/* DOCTOR QUALIFICATION CARD */}
        <View style={[styles.sectionCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.cardTitleRow}>
            <MaterialCommunityIcons name="certificate-outline" size={20} color="#FF3D00" />
            <Text style={[styles.cardTitleText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              Medical Qualification
            </Text>
          </View>
          <Text style={[styles.qualText, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docQual}</Text>
          <Text style={styles.qualSub}>Verified Specialist Registration No. KMC-74921</Text>
        </View>

        {/* HOSPITAL & LOCATION CARD */}
        <View style={[styles.sectionCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.cardTitleRow}>
            <MaterialCommunityIcons name="hospital-building" size={20} color="#0066FF" />
            <Text style={[styles.cardTitleText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              Hospital & Location
            </Text>
          </View>
          <Text style={[styles.hospitalNameText, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docHospital}</Text>
          <Text style={styles.hospitalAddressText}>{docLocation}</Text>
          <View style={styles.distanceBadge}>
            <Feather name="navigation" size={12} color="#0066FF" />
            <Text style={styles.distanceText}>2.4 km away from your present location</Text>
          </View>
        </View>

        {/* SITTING HOURS SCHEDULE CARD */}
        <View style={[styles.sectionCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
          <View style={styles.cardTitleRow}>
            <Feather name="clock" size={20} color="#16A085" />
            <Text style={[styles.cardTitleText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              Sitting Hours Schedule
            </Text>
          </View>

          <View style={styles.timePillsRow}>
            <View style={styles.timePill}>
              <Feather name="sun" size={13} color="#FF3D00" />
              <Text style={styles.timePillText}>Morning: 09:00 AM - 01:00 PM</Text>
            </View>
            <View style={styles.timePill}>
              <Feather name="moon" size={13} color="#0066FF" />
              <Text style={styles.timePillText}>Evening: 04:00 PM - 08:30 PM</Text>
            </View>
          </View>
        </View>

        {/* DATE SELECTION FOR QUEUE */}
        <View style={styles.dateSelectionWrapper}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            Select Queue Booking Date
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.datesList}>
            {dates.map((item) => {
              const isSelected = item.id === selectedDateId;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.dateBox,
                    { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' },
                    isSelected && styles.selectedDateBox,
                  ]}
                  onPress={() => setSelectedDateId(item.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dayText, isSelected && styles.selectedDateText]}>{item.dayName}</Text>
                  <Text style={[styles.dateNumText, isSelected && styles.selectedDateText]}>{item.dateNumber}</Text>
                  <Text style={[styles.monthText, isSelected && styles.selectedDateText]}>{item.month}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FIXED BOTTOM JOIN QUEUE CTA */}
      <View style={[styles.fixedBottomCta, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderTopColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <View style={styles.priceCol}>
          <Text style={styles.consultFeeLabel}>Consultation Fee</Text>
          <Text style={[styles.priceValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>{docPrice}</Text>
        </View>

        <TouchableOpacity
          style={styles.joinQueueCtaBtn}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('ProblemDescription', {
              doctor: {
                ...doctor,
                name: docName,
                specialty: docSpecialty,
                hospital: docHospital,
                location: docLocation,
                experience: docExp,
                price: docPrice,
                rating: docRating,
                gender: isFemale ? 'female' : 'male',
              },
              category: docSpecialty,
              date: selectedDateObj?.fullDate || 'Today',
            })
          }
        >
          <Feather name="plus-circle" size={18} color="#FFF" />
          <Text style={styles.joinQueueCtaText}>Join Queue Now</Text>
        </TouchableOpacity>
      </View>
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

  /* HERO PROFILE CARD */
  heroProfileCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  doctorAvatarLg: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
  },
  verifiedBadgeCircle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3D00',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  docNameLg: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0EC',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 6,
    marginBottom: 10,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3D00',
  },
  ratingRowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  ratingScoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D4AC0D',
  },
  reviewsCountText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#777777',
  },

  /* STATS GRID (4 CARDS) */
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  statGridCard: {
    width: '48.5%',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  iconEmblemCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValueText: {
    fontSize: 14,
    fontWeight: '700',
  },
  statLabelText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },

  /* LIVE QUEUE BADGE */
  liveQueueBadgeContainer: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  queueHeaderRow: {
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
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3D00',
  },
  liveQueueTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FF3D00',
    letterSpacing: 0.5,
  },
  queueTitleText: {
    fontSize: 16,
    fontWeight: '700',
  },
  queueSubText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#666666',
    marginTop: 2,
  },

  /* SECTION CARDS */
  sectionCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitleText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  qualText: {
    fontSize: 14,
    fontWeight: '600',
  },
  qualSub: {
    fontSize: 11,
    fontWeight: '500',
    color: '#777777',
    marginTop: 3,
  },
  hospitalNameText: {
    fontSize: 14,
    fontWeight: '600',
  },
  hospitalAddressText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
    marginTop: 2,
    lineHeight: 16,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    backgroundColor: '#EBF3FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0066FF',
  },
  timePillsRow: {
    gap: 8,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timePillText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#444444',
  },

  /* DATE SELECTION */
  dateSelectionWrapper: {
    marginTop: 6,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  datesList: {
    gap: 10,
  },
  dateBox: {
    width: 62,
    height: 72,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDateBox: {
    backgroundColor: '#FF3D00',
  },
  dayText: {
    fontSize: 10,
    color: '#777777',
    fontWeight: '500',
  },
  dateNumText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#121212',
    marginVertical: 1,
  },
  monthText: {
    fontSize: 10,
    color: '#777777',
    fontWeight: '500',
  },
  selectedDateText: {
    color: '#FFFFFF',
  },

  /* FIXED BOTTOM CTA */
  fixedBottomCta: {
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
  priceCol: {
    flex: 1,
  },
  consultFeeLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#777777',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  joinQueueCtaBtn: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  joinQueueCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
