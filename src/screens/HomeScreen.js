import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useBooking } from '../context/BookingContext';
import { AuthStore } from '../lib/supabase';
import * as Location from 'expo-location';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 4 department cards per row
const CATEGORY_CARD_WIDTH = (SCREEN_WIDTH - 32 - 30) / 4;



// All 19 Departments with tailored vibrant background tints
const ALL_DEPARTMENTS = [
  { id: '1', label: 'General Medicine', image: require('../../assets/icons/icon-1.png'), bgColor: '#FFF5F2' },
  { id: '2', label: 'Pediatrics', image: require('../../assets/icons/icon-2.png'), bgColor: '#F0F7FF' },
  { id: '3', label: 'Gynecology', image: require('../../assets/icons/icon-3.png'), bgColor: '#FFF0F6' },
  { id: '4', label: 'Orthopedics', image: require('../../assets/icons/icon-4.png'), bgColor: '#F2FAF4' },
  { id: '5', label: 'Dermatology (Skin)', image: require('../../assets/icons/icon-5.png'), bgColor: '#FDF4FF' },
  { id: '6', label: 'ENT', image: require('../../assets/icons/icon-6.png'), bgColor: '#FFFBEB' },
  { id: '7', label: 'Dental', image: require('../../assets/icons/icon-7.png'), bgColor: '#EBFBFF' },
  { id: '8', label: 'Cardiology', image: require('../../assets/icons/icon-8.png'), bgColor: '#FFF0F0' },
  { id: '9', label: 'Ophthalmology (Eye)', image: require('../../assets/icons/icon-9.png'), bgColor: '#F5F3FF' },
  { id: '10', label: 'Psychiatry / Mental Health', image: require('../../assets/icons/icon-10.png'), bgColor: '#EEF2FF' },
  { id: '11', label: 'Gastroenterology', image: require('../../assets/icons/icon-11.png'), bgColor: '#FFF8F0' },
  { id: '12', label: 'Urology', image: require('../../assets/icons/icon-12.png'), bgColor: '#F0FDFA' },
  { id: '13', label: 'Neurology', image: require('../../assets/icons/icon-13.png'), bgColor: '#FAF5FF' },
  { id: '14', label: 'Pulmonology (Chest & Lungs)', image: require('../../assets/icons/icon-14.png'), bgColor: '#F0FDF4' },
  { id: '15', label: 'Endocrinology (Diabetes)', image: require('../../assets/icons/icon-15.png'), bgColor: '#FFF7ED' },
  { id: '16', label: 'Physiotherapy', image: require('../../assets/icons/icon-16.png'), bgColor: '#F0F9FF' },
  { id: '17', label: 'Nephrology (Kidney)', image: require('../../assets/icons/icon-17.png'), bgColor: '#FFF1F2' },
  { id: '18', label: 'Oncology', image: require('../../assets/icons/icon-18.png'), bgColor: '#FAF5FF' },
  { id: '19', label: 'General Surgery', image: require('../../assets/icons/icon-19.png'), bgColor: '#F4F4F5' },
];

// Top Featured Doctors
const FEATURED_DOCTORS = [
  {
    id: 'd1',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Cardiology',
    hospital: 'St. Jude Hospital',
    experience: '12 yrs exp',
    rating: '4.9',
    gender: 'female',
    image: require('../../assets/female-doc.png'),
  },
  {
    id: 'd2',
    name: 'Dr. Marcus Vance',
    specialty: 'Dermatology',
    hospital: 'Apex Skin Care',
    experience: '9 yrs exp',
    rating: '4.8',
    gender: 'male',
    image: require('../../assets/male-doc.png'),
  },
  {
    id: 'd3',
    name: 'Dr. Rajesh Sharma',
    specialty: 'Pediatrics',
    hospital: 'City Care Hospital',
    experience: '15 yrs exp',
    rating: '5.0',
    gender: 'male',
    image: require('../../assets/male-doc.png'),
  },
];

// 3.7 Lab Tests & Health Packages (Blinkit Price-Forward Style)
const LAB_TEST_PACKAGES = [
  {
    id: 'l1',
    title: 'Full Body Health Checkup',
    subtitle: '84 Essential Tests Included',
    price: '₹999',
    originalPrice: '₹1,999',
    discountTag: '50% OFF',
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80',
  },
  {
    id: 'l2',
    title: 'Diabetes Screening Panel',
    subtitle: 'HbA1c, Fasting Sugar & Lipid',
    price: '₹499',
    originalPrice: '₹899',
    discountTag: '44% OFF',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
  },
  {
    id: 'l3',
    title: 'Thyroid Profile (T3, T4, TSH)',
    subtitle: 'Hormone Balance Check',
    price: '₹399',
    originalPrice: '₹700',
    discountTag: '43% OFF',
    image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400&q=80',
  },
  {
    id: 'l4',
    title: 'Vitamin Deficiency Panel',
    subtitle: 'Vitamin D3 & B12 Levels',
    price: '₹699',
    originalPrice: '₹1,299',
    discountTag: '46% OFF',
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=400&q=80',
  },
  {
    id: 'l5',
    title: 'Women Health Package',
    subtitle: 'Comprehensive Care & CBC',
    price: '₹1,299',
    originalPrice: '₹2,499',
    discountTag: '48% OFF',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80',
  },
];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();
  const { activeBooking } = useBooking();

  const [userName, setUserName] = useState('Rohan');
  const [selectedLocation, setSelectedLocation] = useState('Indiranagar, Bengaluru');
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [isDepartmentsExpanded, setIsDepartmentsExpanded] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY > 15 && !isScrolled) {
      setIsScrolled(true);
    } else if (offsetY <= 15 && isScrolled) {
      setIsScrolled(false);
    }
  };

  // 3 Staggered Infinite Loop Animations for Top-Left to Bottom-Right White Glare
  const glareAnim1 = useRef(new Animated.Value(0)).current;
  const glareAnim2 = useRef(new Animated.Value(0)).current;
  const glareAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createStaggeredGlare = (animVal, delayMs) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(animVal, {
            toValue: 1,
            duration: 1600,
            useNativeDriver: true,
          }),
          Animated.timing(animVal, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const l1 = createStaggeredGlare(glareAnim1, 0);
    const l2 = createStaggeredGlare(glareAnim2, 500);
    const l3 = createStaggeredGlare(glareAnim3, 1000);

    l1.start();
    l2.start();
    l3.start();

    return () => {
      l1.stop();
      l2.stop();
      l3.stop();
    };
  }, [glareAnim1, glareAnim2, glareAnim3]);

  // Interpolate top-left to bottom-right diagonal movement (-50 to 70px on both X and Y)
  const getDiagonalGlareTransform = (animVal) => {
    const translate = animVal.interpolate({
      inputRange: [0, 1],
      outputRange: [-50, 70],
    });
    return {
      transform: [
        { translateX: translate },
        { translateY: translate },
        { rotate: '45deg' },
      ],
    };
  };

  // 3.1 Device Local Time Greeting Logic
  const getGreeting = () => {
    const currentHour = new Date().getHours();
    if (currentHour >= 5 && currentHour < 12) {
      return 'Good morning';
    } else if (currentHour >= 12 && currentHour < 17) {
      return 'Good afternoon';
    } else {
      return 'Good evening';
    }
  };

  // Fetch logged in user info & current location
  useEffect(() => {
    const loadUserData = async () => {
      await AuthStore.init();
      const storedName = AuthStore.getItem('user_name') || 'Rohan';
      const storedLoc = AuthStore.getItem('user_location') || 'Indiranagar 100ft Road, Bengaluru';
      setUserName(storedName);
      setSelectedLocation(storedLoc);

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          if (loc && loc.coords) {
            const geocode = await Location.reverseGeocodeAsync({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });
            if (geocode && geocode.length > 0) {
              const item = geocode[0];
              const parts = [item.name || item.street, item.subregion || item.district || item.city, item.city || item.region].filter(Boolean);
              const exactLoc = parts.length > 0 ? parts.join(', ') : 'Indiranagar, Bengaluru';
              setSelectedLocation(exactLoc);
              AuthStore.setItem('user_location', exactLoc);
            }
          }
        }
      } catch (err) {
        console.log('Location fetch error on home screen:', err);
      }
    };
    loadUserData();
  }, []);

  // Departments to display (Top 9 default - 3 rows of 3, or all 19 when expanded)
  const displayedDepartments = isDepartmentsExpanded
    ? ALL_DEPARTMENTS
    : ALL_DEPARTMENTS.slice(0, 9);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isScrolled ? 'dark-content' : 'light-content'}
        backgroundColor={isScrolled ? '#FFFFFF' : '#FF3D00'}
      />

      {/* FIXED STICKY TOP HEADER */}
      <View
        style={[
          styles.fixedHeaderContainer,
          {
            backgroundColor: isScrolled ? '#FFFFFF' : 'transparent',
            borderBottomColor: isScrolled ? '#EEF2F6' : 'transparent',
            borderBottomWidth: isScrolled ? 1 : 0,
            shadowColor: isScrolled ? '#000' : 'transparent',
            shadowOpacity: isScrolled ? 0.05 : 0,
            shadowRadius: isScrolled ? 4 : 0,
            elevation: isScrolled ? 4 : 0,
          },
        ]}
      >
        <SafeAreaView edges={['top', 'left', 'right']}>
          <View style={styles.topHeaderContainer}>
            {/* Left Side: Location Selector & User Name */}
            <TouchableOpacity
              style={styles.locationContainer}
              onPress={() => navigation.navigate('Location')}
              activeOpacity={0.8}
            >
              <Text style={[styles.userNameHeaderTitle, { color: isScrolled ? '#121212' : '#FFFFFF' }]}>
                {userName}
              </Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-sharp" size={13} color={isScrolled ? '#121212' : '#FFFFFF'} />
                <Text
                  style={[
                    styles.locationTextRegular,
                    { color: isScrolled ? '#555555' : 'rgba(255, 255, 255, 0.95)' },
                  ]}
                  numberOfLines={1}
                >
                  {selectedLocation}
                </Text>
                <Feather name="chevron-down" size={12} color={isScrolled ? '#121212' : '#FFFFFF'} />
              </View>
            </TouchableOpacity>

            {/* Right Side: Notification Bell & Profile Avatar */}
            <View style={styles.headerIconsRight}>
              <TouchableOpacity
                style={[
                  styles.headerIconCircle,
                  { backgroundColor: isScrolled ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.3)' },
                ]}
                onPress={() => navigation.navigate('Notification')}
                activeOpacity={0.7}
              >
                <Feather name="bell" size={20} color={isScrolled ? '#FFFFFF' : '#FFFFFF'} />
                {unreadNotifications > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>{unreadNotifications}</Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.headerIconCircle,
                  { backgroundColor: isScrolled ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.3)' },
                ]}
                onPress={() => navigation.navigate('Profile')}
                activeOpacity={0.7}
              >
                <Feather name="user" size={20} color={isScrolled ? '#FFFFFF' : '#FFFFFF'} />
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* TOP GRADIENT CONTAINER */}
        <LinearGradient
          colors={['#FF3D00', '#FFFFFF']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.topGradientContainer}
        >
          {/* Header Spacer for bottom margin differentiation from Search Bar */}
          <SafeAreaView edges={['top']}>
            <View style={{ height: 68 }} />
          </SafeAreaView>

          {/* 3.2 SEARCH BAR */}
          <View style={styles.searchRowContainer}>
            <TouchableOpacity
              style={styles.searchBarTouchWrap}
              onPress={() => navigation.navigate('Search')}
              activeOpacity={0.9}
            >
              <Feather name="search" size={18} color="#FF3D00" />
              <Text style={styles.searchPlaceholderText} numberOfLines={1}>
                Search doctors, clinics, symptoms, lab tests...
              </Text>
              <Feather name="mic" size={18} color="#999999" />
            </TouchableOpacity>
          </View>

          {/* 3.3 PROMOTIONAL MAIN BANNER */}
          <View style={styles.bannerSection}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('Category', { category: 'All' })}
            >
              <Image
                source={require('../../assets/banner-main.png')}
                style={styles.mainBannerImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* THREE QUEUE TABS (WHITE BACKGROUND, CYAN CIRCLE PARTIALLY HIDDEN AT BOTTOM & RIGHT) */}
          <View style={styles.queueTabsContainer}>
            {/* Tab 1: Join Queue */}
            <TouchableOpacity
              style={styles.queueTabCard}
              onPress={() => navigation.navigate('Queue', { queueType: 'Join Queue' })}
              activeOpacity={0.85}
            >
              <Text style={styles.queueTabTitle}>Join{'\n'}Queue</Text>
              <View style={styles.queueIconCircleCyan}>
                <MaterialCommunityIcons name="account-clock-outline" size={22} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            {/* Tab 2: Instant Queue */}
            <TouchableOpacity
              style={styles.queueTabCard}
              onPress={() => navigation.navigate('Queue', { queueType: 'Instant Queue' })}
              activeOpacity={0.85}
            >
              <Text style={styles.queueTabTitle}>Instant{'\n'}Queue</Text>
              <View style={styles.queueIconCircleCyan}>
                <MaterialCommunityIcons name="lightning-bolt-outline" size={22} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            {/* Tab 3: Emergency Queue */}
            <TouchableOpacity
              style={styles.queueTabCard}
              onPress={() => navigation.navigate('Queue', { queueType: 'Emergency Queue' })}
              activeOpacity={0.85}
            >
              <Text style={styles.queueTabTitle}>Emergency{'\n'}Queue</Text>
              <View style={styles.queueIconCircleCyan}>
                <MaterialCommunityIcons name="ambulance" size={22} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* MAJOR CONTENT WHITE CONTAINER (#FFFFFF) */}
        <View style={styles.whiteContainer}>
          {/* ACTIVE LIVE QUEUE CARD (PLACED DIRECTLY ABOVE DEPARTMENTS SECTION) */}
          {activeBooking && activeBooking.status === 'Active' && (
            <TouchableOpacity
              style={styles.activeQueueCardHome}
              onPress={() => navigation.navigate('Queue', { queueType: 'Live Queue Pass', booking: activeBooking })}
              activeOpacity={0.9}
            >
              <View style={styles.activeQueueHeaderRow}>
                <View style={styles.activeQueuePulseRow}>
                  <View style={styles.greenPulseDot} />
                  <Text style={styles.activeQueueTag}>YOUR LIVE QUEUE TOKEN</Text>
                </View>
                <Text style={styles.activeQueueTokenNo}>Token {activeBooking.tokenNo || '#14'}</Text>
              </View>

              <View style={styles.activeQueueBodyRow}>
                <View style={styles.activeQueueDoctorInfo}>
                  <Text style={styles.activeQueueDocName}>{activeBooking.doctor?.name || 'Dr. Rajesh Sharma'}</Text>
                  <Text style={styles.activeQueueDocSpec}>
                    {activeBooking.doctor?.specialty || 'Cardiology'} • {activeBooking.doctor?.hospital || 'Manipal Hospital'}
                  </Text>
                  <Text style={styles.activeQueuePatientsAhead}>
                    {activeBooking.patientsAhead || 2} Patients Ahead in Line
                  </Text>
                </View>

                <View style={styles.activeQueueTimeBadge}>
                  <Feather name="clock" size={13} color="#FF3D00" />
                  <Text style={styles.activeQueueTimeText}>{activeBooking.estimatedTime || 'In 35 mins'}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          {/* 3.4 DEPARTMENTS GRID (4 PER ROW, 2 ROWS ONLY: 7 ICONS + 1 SEE MORE TILE) */}
          <View style={styles.categoriesSection}>
            <View style={styles.departmentsGridContainer}>
              {ALL_DEPARTMENTS.slice(0, 7).map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryCard, { width: CATEGORY_CARD_WIDTH }]}
                  onPress={() => navigation.navigate('Category', { category: cat.label })}
                  activeOpacity={0.8}
                >
                  <View style={styles.categoryImageBox}>
                    <Image source={cat.image} style={styles.categoryLargeImage} resizeMode="contain" />
                  </View>
                  <View style={styles.categoryTextWrapper}>
                    <Text style={styles.categoryLabelText} numberOfLines={2}>
                      {cat.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              {/* 4TH ICON IN 2ND ROW: SEE MORE TILE WITH CHEVRON DOWN */}
              <TouchableOpacity
                style={[styles.categoryCard, { width: CATEGORY_CARD_WIDTH }]}
                onPress={() => navigation.navigate('Category', { category: 'All' })}
                activeOpacity={0.8}
              >
                <View style={styles.categoryImageBox}>
                  <Feather name="chevron-down" size={24} color="#FF3D00" />
                </View>
                <View style={styles.categoryTextWrapper}>
                  <Text style={[styles.categoryLabelText, { color: '#FF3D00' }]} numberOfLines={2}>
                    See more
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* 3.5 AI SYMPTOM CHECKER / CHATBOT ENTRY ("ASK BENZOE AI BANNER") */}
          <TouchableOpacity
            style={styles.aiBannerContainer}
            onPress={() => navigation.navigate('AI')}
            activeOpacity={0.9}
          >
            <Image
              source={require('../../assets/ask-benzoe-banner.png')}
              style={styles.aiBannerImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* 3.6 TOP FEATURED DOCTORS / CLINICS (LIGHT SKY BLUE BACKGROUND) */}
          <View style={styles.nearbyDoctorsSectionContainer}>
            {/* Header Row: "Nearby Doctors" on left (weight 700), "See All" on right */}
            <View style={styles.nearbyDoctorsHeaderRow}>
              <Text style={styles.nearbyDoctorsTitle}>Nearby Doctors</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Category', { category: 'Top Doctors' })}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalDoctorsScroll}>
              {FEATURED_DOCTORS.map((doc) => (
                <TouchableOpacity
                  key={doc.id}
                  style={styles.featuredDoctorCardHorizontal}
                  onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
                  activeOpacity={0.85}
                >
                  {/* Top Row: Name, Dept & Hospital, Exp on Top Left; Rating on Top Right */}
                  <View style={styles.docCardTopRow}>
                    <View style={styles.docCardInfoLeft}>
                      <Text style={styles.docCardName} numberOfLines={1}>{doc.name}</Text>
                      <Text style={styles.docCardDeptHospital} numberOfLines={1}>
                        {doc.specialty} <Text style={styles.docDot}>•</Text> {doc.hospital}
                      </Text>
                      <Text style={styles.docCardExp}>{doc.experience}</Text>
                    </View>

                    <View style={styles.docCardRatingBadge}>
                      <Ionicons name="star" size={12} color="#FFC107" />
                      <Text style={styles.docCardRatingText}>{doc.rating}</Text>
                    </View>
                  </View>

                  {/* Bottom Row: Join Queue CTA on Bottom Left; Male/Female Doctor Illustration on Bottom Right */}
                  <View style={styles.docCardBottomRow}>
                    <TouchableOpacity
                      style={styles.docCardJoinQueueBtn}
                      onPress={() => navigation.navigate('Queue', { queueType: 'Join Queue' })}
                    >
                      <Text style={styles.docCardJoinQueueBtnText}>Join Queue</Text>
                    </TouchableOpacity>

                    <Image
                      source={doc.gender === 'male' ? require('../../assets/male-doc.png') : require('../../assets/female-doc.png')}
                      style={styles.docCardBottomRightImage}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* THREE SCALED-UP QUICK ACTION TABS (MOVED DIRECTLY BELOW NEARBY DOCTORS) */}
          <View style={styles.quickActionTabsRow}>
            {/* TAB 1: UPLOAD PRESCRIPTION (WARM CORAL/RED TINT) */}
            <TouchableOpacity
              style={[styles.quickActionTabCard, { backgroundColor: '#FFF2EE', borderColor: '#FFDCD3' }]}
              onPress={() => navigation.navigate('Bookings')}
              activeOpacity={0.85}
            >
              <View style={styles.quickActionTopRow}>
                <View style={[styles.quickActionLeftIconCircle, { backgroundColor: '#FFFFFF', shadowColor: '#D32F2F', shadowOpacity: 0.1, shadowRadius: 3, elevation: 1 }]}>
                  <Feather name="plus" size={15} color="#D32F2F" />
                </View>
              </View>
              <Text style={[styles.quickActionTitle, { color: '#C0392B' }]} numberOfLines={2}>
                Upload{'\n'}Prescription
              </Text>
              <MaterialCommunityIcons
                name="file-upload"
                size={44}
                color="rgba(192, 57, 43, 0.45)"
                style={styles.quickActionRotatedIcon}
              />
            </TouchableOpacity>

            {/* TAB 2: CHECK RECORDS (DEEP ICE BLUE TINT) */}
            <TouchableOpacity
              style={[styles.quickActionTabCard, { backgroundColor: '#F0F6FF', borderColor: '#D4E4FF' }]}
              onPress={() => navigation.navigate('Bookings')}
              activeOpacity={0.85}
            >
              <View style={styles.quickActionTopRow}>
                <View style={[styles.quickActionLeftIconCircle, { backgroundColor: '#FFFFFF', shadowColor: '#0052CC', shadowOpacity: 0.1, shadowRadius: 3, elevation: 1 }]}>
                  <Feather name="file-text" size={15} color="#0066FF" />
                </View>
              </View>
              <Text style={[styles.quickActionTitle, { color: '#1E40AF' }]} numberOfLines={2}>
                Check{'\n'}Records
              </Text>
              <MaterialCommunityIcons
                name="file-search"
                size={44}
                color="rgba(30, 64, 175, 0.45)"
                style={styles.quickActionRotatedIcon}
              />
            </TouchableOpacity>

            {/* TAB 3: MEDICAL HISTORY (FRESH MINT/TEAL TINT) */}
            <TouchableOpacity
              style={[styles.quickActionTabCard, { backgroundColor: '#F0FDF4', borderColor: '#C6F6D5' }]}
              onPress={() => navigation.navigate('Bookings')}
              activeOpacity={0.85}
            >
              <View style={styles.quickActionTopRow}>
                <View style={[styles.quickActionLeftIconCircle, { backgroundColor: '#FFFFFF', shadowColor: '#046A38', shadowOpacity: 0.1, shadowRadius: 3, elevation: 1 }]}>
                  <MaterialCommunityIcons name="history" size={15} color="#046A38" />
                </View>
              </View>
              <Text style={[styles.quickActionTitle, { color: '#046A38' }]} numberOfLines={2}>
                Medical{'\n'}History
              </Text>
              <MaterialCommunityIcons
                name="timeline-text"
                size={44}
                color="rgba(4, 106, 56, 0.45)"
                style={styles.quickActionRotatedIcon}
              />
            </TouchableOpacity>
          </View>

          {/* 3.9 MEMBERSHIP / BENZOE PLUS TEASER (PRO BANNER IMAGE) */}
          <TouchableOpacity
            style={styles.proBannerContainer}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.9}
          >
            <Image
              source={require('../../assets/pro-bnr-img.png')}
              style={styles.proBannerImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* BENZOE'S PROMISE TRUST SECTION (NO SUBHEADINGS/TAG TEXT - PURE VISUAL ACCENT LINES & DUAL BORDER RINGS) */}
          <View style={styles.promiseSectionContainer}>
            {/* HEADING WITH PURE VISUAL ACCENT LINES */}
            <View style={styles.promiseHeaderWrapper}>
              <View style={styles.promiseHeaderRow}>
                <View style={styles.promiseFadedLineLeft} />
                <View style={styles.promiseDotAccent} />
                <Text style={styles.promiseHeaderTitle}>Benzoe's Promise</Text>
                <View style={styles.promiseDotAccent} />
                <View style={styles.promiseFadedLineRight} />
              </View>
            </View>

            {/* 3 BADGES ROW */}
            <View style={styles.promiseGridContainer}>
              {/* 1. TRUSTED CLINICS */}
              <View style={styles.promiseBadgeItem}>
                <View style={[styles.promiseOuterRing, { borderColor: 'rgba(255, 61, 0, 0.08)' }]}>
                  <View style={[styles.promiseInnerCircle, { backgroundColor: 'rgba(255, 61, 0, 0.04)', borderColor: 'rgba(255, 61, 0, 0.18)' }]}>
                    <MaterialCommunityIcons name="shield-check" size={34} color="#FF3D00" />
                    <Animated.View
                      style={[
                        styles.promiseGlareSheen,
                        getDiagonalGlareTransform(glareAnim1),
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.promiseItemLabel}>Trusted Clinics</Text>
                <View style={[styles.promiseBottomVisualBar, { backgroundColor: 'rgba(255, 61, 0, 0.3)' }]} />
              </View>

              {/* 2. EXPERIENCED DOCTORS */}
              <View style={styles.promiseBadgeItem}>
                <View style={[styles.promiseOuterRing, { borderColor: 'rgba(0, 102, 255, 0.08)' }]}>
                  <View style={[styles.promiseInnerCircle, { backgroundColor: 'rgba(0, 102, 255, 0.04)', borderColor: 'rgba(0, 102, 255, 0.18)' }]}>
                    <MaterialCommunityIcons name="doctor" size={34} color="#0066FF" />
                    <Animated.View
                      style={[
                        styles.promiseGlareSheen,
                        getDiagonalGlareTransform(glareAnim2),
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.promiseItemLabel}>Experienced Doctors</Text>
                <View style={[styles.promiseBottomVisualBar, { backgroundColor: 'rgba(0, 102, 255, 0.3)' }]} />
              </View>

              {/* 3. HIGHLY RATED CARE */}
              <View style={styles.promiseBadgeItem}>
                <View style={[styles.promiseOuterRing, { borderColor: 'rgba(243, 156, 18, 0.08)' }]}>
                  <View style={[styles.promiseInnerCircle, { backgroundColor: 'rgba(243, 156, 18, 0.04)', borderColor: 'rgba(243, 156, 18, 0.18)' }]}>
                    <Ionicons name="star" size={32} color="#F39C12" />
                    <Animated.View
                      style={[
                        styles.promiseGlareSheen,
                        getDiagonalGlareTransform(glareAnim3),
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.promiseItemLabel}>Highly Rated Care</Text>
                <View style={[styles.promiseBottomVisualBar, { backgroundColor: 'rgba(243, 156, 18, 0.3)' }]} />
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 70 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingTop: 0,
  },
  fixedHeaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    elevation: 10,
  },
  topGradientContainer: {
    width: '100%',
    paddingBottom: 10,
  },
  topHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingTop: 8,
    paddingBottom: 10,
  },
  locationContainer: {
    flex: 1,
  },
  userNameHeaderTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  locationTextRegular: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.95)',
    maxWidth: 180,
  },
  headerIconsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',

  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#D32F2F',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  searchRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 12,
  },
  searchBarTouchWrap: {
    flex: 1,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  searchPlaceholderText: {
    fontSize: 13,
    color: '#777777',
    flex: 1,
  },
  bannerSection: {
    width: '100%',

  },
  mainBannerImage: {
    width: '100%',
    height: (SCREEN_WIDTH - 32) / 2.82,
    borderRadius: 16,
  },
  queueTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 10,
  },
  queueTabCard: {
    flex: 1,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    position: 'relative',
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  queueTabTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#121212',
    lineHeight: 17,
    zIndex: 2,
  },
  queueIconCircleCyan: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#00BCD4',
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 4,
    paddingBottom: 4,
    zIndex: 1,
  },
  whiteContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  preDepartmentsBannerContainer: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  preDepartmentsBannerImage: {
    width: '100%',
    height: (SCREEN_WIDTH - 32) / 4.69,
    borderRadius: 14,
  },
  categoriesSection: {

  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#121212',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#777777',
    marginTop: 2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF3D00',
  },
  departmentsGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 16,
    paddingTop: 0,
    paddingBottom: 8,
    paddingHorizontal: 0,
    overflow: 'hidden',
  },
  categoryImageBox: {
    width: '100%',
    height: 60,
    padding: 0,
    margin: 0,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryLargeImage: {
    width: '100%',
    height: '100%',
  },
  categoryTextWrapper: {
    width: '100%',
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  categoryLabelText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    color: '#1A1A1A',
    lineHeight: 13,
  },

  /* QUICK ACTION TABS (BELOW DEPARTMENTS) */
  quickActionTabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    marginBottom: 16,
  },
  quickActionTabCard: {
    flex: 1,
    height: 86,
    borderRadius: 16,
    padding: 12,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
  },
  quickActionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLeftIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionTitle: {
    fontSize: 10,
    fontWeight: '500',
    lineHeight: 13,
    zIndex: 2,
  },
  quickActionRotatedIcon: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    transform: [{ rotate: '-18deg' }],
    zIndex: 1,
  },

  /* 3.5 AI SYMPTOM CHECKER / CHATBOT ENTRY BANNER */
  aiBannerContainer: {
    width: '100%',
    overflow: 'hidden',
  },
  aiBannerImage: {
    width: '100%',
    height: (SCREEN_WIDTH - 32) / 2,

  },

  sectionContainer: {

  },
  nearbyDoctorsSectionContainer: {
    marginBottom: 16,
    backgroundColor: '#EBF5FF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D6E8FA',
  },
  nearbyDoctorsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nearbyDoctorsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#121212',
  },
  horizontalDoctorsScroll: {
    gap: 12,
  },
  featuredDoctorCardHorizontal: {
    width: 270,
    height: 140,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2EEFA',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  docCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  docCardInfoLeft: {
    flex: 1,
  },
  docCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#121212',
  },
  docCardDeptHospital: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FF3D00',
    marginTop: 2,
  },
  docDot: {
    color: '#999999',
    fontWeight: '400',
  },
  docCardExp: {
    fontSize: 10,
    color: '#777777',
    marginTop: 2,
  },
  docCardRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 3,
  },
  docCardRatingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#D4AC0D',
  },
  docCardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  docCardJoinQueueBtn: {
    height: 32,
    paddingHorizontal: 14,
    backgroundColor: '#FFF0EC',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0D8',
  },
  docCardJoinQueueBtnText: {
    color: '#FF3D00',
    fontSize: 11,
    fontWeight: '700',
  },
  docCardBottomRightImage: {
    width: 75,
    height: 75,
    position: 'absolute',
    bottom: -14,
    right: -14,
  },

  /* 3.7 LAB TESTS & PACKAGES */
  labScrollContainer: {
    gap: 12,
  },
  labPackageCard: {
    width: 210,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  labImage: {
    width: '100%',
    height: 100,
  },
  labTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#2ECC71',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  labTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  labContent: {
    padding: 12,
  },
  labTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#121212',
  },
  labSub: {
    fontSize: 11,
    color: '#777',
    marginTop: 2,
  },
  labPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 8,
  },
  labPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FF3D00',
  },
  labOriginalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  bookTestBtn: {
    height: 34,
    backgroundColor: '#0066FF',
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookTestBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },

  /* 3.8 HEALTH RECORDS QUICK ACCESS */
  recordsStripRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,

  },
  recordBox: {
    flex: 1,
    backgroundColor: '#F9FAFC',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  recordIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  recordTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#121212',
  },
  recordBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: '#777777',
    marginTop: 2,
  },

  /* 3.9 MEMBERSHIP / BENZOE PLUS TEASER BANNER */
  proBannerContainer: {
    width: '100%',
    marginBottom: 16,
    borderRadius: 18,
    overflow: 'hidden',
    marginTop: 12,
  },
  proBannerImage: {
    width: '100%',
    height: (SCREEN_WIDTH - 32) / 2.26,
    borderRadius: 18,
  },

  /* BENZOE'S PROMISE TRUST SECTION */
  promiseSectionContainer: {
    marginVertical: 30,
    marginBottom: 200,
    alignItems: 'center',
    width: '100%',
  },
  promiseHeaderWrapper: {
    alignItems: 'center',
    marginBottom: 28,
  },
  promiseHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  promiseFadedLineLeft: {
    width: 32,
    height: 1.5,
    backgroundColor: 'rgba(255, 61, 0, 0.25)',
    borderRadius: 1,
  },
  promiseFadedLineRight: {
    width: 32,
    height: 1.5,
    backgroundColor: 'rgba(255, 61, 0, 0.25)',
    borderRadius: 1,
  },
  promiseDotAccent: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FF3D00',
    opacity: 0.6,
  },
  promiseHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#121212',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  promiseGridContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 4,
  },
  promiseBadgeItem: {
    width: '31%',
    alignItems: 'center',
  },
  promiseOuterRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  promiseInnerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 31,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  promiseGlareSheen: {
    position: 'absolute',
    top: -25,
    left: -25,
    width: 22,
    height: 100,
    backgroundColor: '#FFFFFF',
    opacity: 0.85,
    shadowColor: '#FFFFFF',
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
  promiseItemLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#121212',
    textAlign: 'center',
    lineHeight: 14,
  },
  promiseBottomVisualBar: {
    width: 18,
    height: 2.5,
    borderRadius: 2,
    marginTop: 6,
  },

  /* ACTIVE QUEUE CARD HOME (PLACED DIRECTLY ABOVE DEPARTMENTS GRID) */
  activeQueueCardHome: {
    backgroundColor: '#FFF0EC',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#FFDCD3',
    elevation: 3,
    shadowColor: '#FF3D00',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  activeQueueHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeQueuePulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenPulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2ECC71',
  },
  activeQueueTag: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FF3D00',
    letterSpacing: 0.5,
  },
  activeQueueTokenNo: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FF3D00',
  },
  activeQueueBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  activeQueueDoctorInfo: {
    flex: 1,
    marginRight: 8,
  },
  activeQueueDocName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#121212',
  },
  activeQueueDocSpec: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  activeQueuePatientsAhead: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF3D00',
    marginTop: 3,
  },
  activeQueueTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE0D8',
  },
  activeQueueTimeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF3D00',
  },
});
