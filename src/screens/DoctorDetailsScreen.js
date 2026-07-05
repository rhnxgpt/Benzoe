import React, { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList, Animated, Easing, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { BlurView } from 'expo-blur';
import Reanimated, { useSharedValue, useAnimatedStyle, useAnimatedScrollHandler, withSpring } from 'react-native-reanimated';


const getNext30Days = () => {
  const dates = [];
  const today = new Date();
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  for (let i = 0; i < 30; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    dates.push({
      id: i.toString(),
      dateNumber: nextDate.getDate().toString(),
      month: monthNames[nextDate.getMonth()],
      dayName: dayNames[nextDate.getDay()],
    });
  }
  return dates;
};

const AnimatedDateBox = ({ item, isSelected, onPress, scrollX, index, screenWidth, styles }) => {
  const itemWidth = 60;
  const itemMargin = 12;
  const itemPadding = 24;
  const leftEdge = itemPadding + index * (itemWidth + itemMargin);
  const rightEdge = leftEdge + itemWidth;

  const animatedStyle = useAnimatedStyle(() => {
    const value = scrollX.value;
    const isFullyVisible = (leftEdge >= value) && (rightEdge <= value + screenWidth);

    const scale = withSpring(isFullyVisible ? 1 : 0, {
      damping: 12,
      stiffness: 100,
    });

    return {
      transform: [
        {
          scale: scale,
        },
      ],
    };
  });

  return (
    <Reanimated.View style={animatedStyle}>
      <TouchableOpacity
        style={[styles.dateBox, isSelected && styles.selectedDateBox]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.monthText, isSelected && styles.selectedDateText]}>{item.month}</Text>
        <Text style={[styles.dateText, isSelected && styles.selectedDateText]}>{item.dateNumber}</Text>
      </TouchableOpacity>
    </Reanimated.View>
  );
};

export default function DoctorDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Destructure with fallbacks if navigated without params
  const { doctor = {}, category = 'Category' } = route.params || {};

  const [dates, setDates] = useState([]);
  const [selectedDateId, setSelectedDateId] = useState('0');
  const [isQueueExpanded, setIsQueueExpanded] = useState(false);

  // Animation values
  const expandAnim = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const { width: screenWidth } = Dimensions.get('window');

  const categoryScrollX = useSharedValue(0);
  const categoryScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      categoryScrollX.value = event.contentOffset.x;
    },
  });

  useEffect(() => {
    setDates(getNext30Days());
  }, []);

  const toggleQueue = () => {
    const toValue = isQueueExpanded ? 0 : 1;
    setIsQueueExpanded(!isQueueExpanded);
    Animated.timing(expandAnim, {
      toValue,
      duration: 350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // Cannot use native driver for width/height/padding
    }).start();
  };

  // Interpolations for Queue Snippet
  const queueWidth = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [160, screenWidth - 48]
  });

  const queueHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [50, 110]
  });

  const queuePadding = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 24]
  });

  const titleOpacity = expandAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0]
  });

  const expandedContentOpacity = expandAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1]
  });

  const renderDateItem = ({ item }) => {
    const isSelected = item.id === selectedDateId;
    return (
      <TouchableOpacity
        style={[styles.dateBox, isSelected && styles.selectedDateBox]}
        onPress={() => setSelectedDateId(item.id)}
        activeOpacity={0.7}
      >
        <Text style={[styles.monthText, isSelected && styles.selectedDateText]}>{item.month}</Text>
        <Text style={[styles.dateText, isSelected && styles.selectedDateText]}>{item.dateNumber}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={theme.icon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category}</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="share-2" size={20} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{ paddingBottom: 100 }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >

        {/* Floating Queue Snippet */}
        <Animated.View style={[styles.queueWrapper, {
          shadowOpacity: scrollY.interpolate({ inputRange: [0, 20], outputRange: [0, theme.mode === 'dark' ? 0.5 : 0.15], extrapolate: 'clamp' }),
          elevation: scrollY.interpolate({ inputRange: [0, 20], outputRange: [0, 8], extrapolate: 'clamp' })
        }]}>
          <Animated.View style={[styles.queueContainer, { width: queueWidth, height: queueHeight }]}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <Animated.View style={[StyleSheet.absoluteFill, { padding: queuePadding }]} pointerEvents="box-none">
              <TouchableOpacity style={styles.queueTouchable} onPress={toggleQueue} activeOpacity={0.9}>
              {/* Collapsed Content */}
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.queueCollapsedContent, { opacity: titleOpacity }]}>
                <Feather name="users" size={16} color={theme.text} style={{ marginRight: 8 }} />
                <Text style={styles.queueLabel}>Queue</Text>
                <Text style={styles.queueNumberSm}>234</Text>
              </Animated.View>

              {/* Expanded Content */}
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.queueExpandedContent, { opacity: expandedContentOpacity }]}>
                <Text style={styles.queueNumberLg}>234</Text>
                <Text style={styles.queueTextExpanded}>People waiting in the Queue</Text>
                <Text style={styles.queueWaitTime}>Estimated waiting time: 45 mins</Text>
              </Animated.View>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </Animated.View>

        {/* Doctor Details Card */}
        <View style={styles.doctorDetailsCard}>
          <TouchableOpacity style={styles.favoriteBtnAbsolute}>
            <Feather name="heart" size={18} color={theme.icon} />
          </TouchableOpacity>

          <View style={styles.doctorCardRow}>
            <Image
              source={{ uri: doctor.avatar || 'https://cdn-icons-png.flaticon.com/512/3774/3774299.png' }}
              style={styles.doctorAvatarLg}
            />
            <View style={styles.doctorInfoLg}>
              <View style={styles.nameRow}>
                <Text style={styles.doctorNameLg}>{doctor.name || 'Unknown Doctor'}</Text>
                <MaterialIcons name="verified" size={18} color="#4A85F6" style={{ marginLeft: 6, marginBottom: 4 }} />
              </View>
              <Text style={styles.doctorCategoryLg}>{category}</Text>

              <TouchableOpacity style={styles.viewProfileBtn}>
                <Text style={styles.viewProfileText}>View Profile</Text>
                <Feather name="external-link" size={14} color={theme.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.doctorExtraInfo}>
            <Text style={styles.doctorDescription}>
              Dedicated and highly skilled {doctor.specialization || doctor.category || 'specialist'} with {doctor.experience || 0}+ years of extensive expertise in diagnosing and treating complex conditions. Committed to providing exceptional patient care at {doctor.hospital_name || doctor.hospital || 'their clinic'}.
            </Text>
          </View>
        </View>

        {/* Timing Card */}
        <View style={styles.timingCard}>
          <Feather name="clock" size={24} color={theme.icon} />
          <Text style={styles.timingText}>
            {doctor.consulting_hours_from && doctor.consulting_hours_to 
              ? `${doctor.consulting_hours_from} - ${doctor.consulting_hours_to}`
              : '09:00 AM - 05:00 PM'}
          </Text>
        </View>

        {/* 3 Separate Stat Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Feather name="briefcase" size={28} color={theme.icon} style={styles.statIcon} />
            <Text style={styles.statValue}>{doctor.experience ? `${doctor.experience} Years` : '12 Years'}</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="school-outline" size={32} color={theme.icon} style={styles.statIcon} />
            <Text style={styles.statValue}>{doctor.specialty || doctor.qualification || 'MBBS'}</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="star" size={28} color={theme.icon} style={styles.statIcon} />
            <Text style={styles.statValue}>{doctor.rating || '4.8'}</Text>
          </View>
        </View>

        {/* Date Selector */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Select Date</Text>
        </View>
        <View style={styles.dateSection}>
          <Reanimated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateListContainer}
            onScroll={categoryScrollHandler}
            scrollEventThrottle={16}
            snapToInterval={72}
            decelerationRate="fast"
            snapToAlignment="start"
          >
            {dates.map((date, index) => (
              <AnimatedDateBox
                key={date.id}
                item={date}
                isSelected={date.id === selectedDateId}
                onPress={() => setSelectedDateId(date.id)}
                scrollX={categoryScrollX}
                index={index}
                screenWidth={screenWidth}
                styles={styles}
              />
            ))}
          </Reanimated.ScrollView>
        </View>

        {/* Features Section */}
        <View style={styles.featuresContainer}>
          {/* Selected Date Tab */}
          <View style={styles.featureCard}>
            <View style={styles.featureIconWrapper}>
              <Feather name="calendar" size={24} color={theme.icon} />
            </View>
            <View style={styles.featureInfo}>
              <Text style={styles.featureTitle}>Selected Date</Text>
              {dates.find(d => d.id === selectedDateId) ? (
                <>
                  <Text style={styles.featureSubtitle}>
                    {dates.find(d => d.id === selectedDateId).month} {dates.find(d => d.id === selectedDateId).dateNumber}
                  </Text>
                  <Text style={styles.featureSubtext}>
                    {dates.find(d => d.id === selectedDateId).dayName}
                  </Text>
                </>
              ) : null}
            </View>
            <Feather name="calendar" size={20} color={theme.textTertiary} />
          </View>

          {/* Location */}
          <TouchableOpacity style={styles.featureCard} activeOpacity={0.7}>
            <View style={styles.featureIconWrapper}>
              <MaterialCommunityIcons name="hospital-building" size={24} color={theme.icon} />
            </View>
            <View style={styles.featureInfo}>
              <Text style={styles.featureTitle}>Hospital location</Text>
              <Text style={styles.featureSubtitle}>{doctor.hospital_name || doctor.hospital || 'Apollo Care Center'}</Text>
              <Text style={styles.featureSubtext} numberOfLines={1}>{doctor.hospital_address || '123 Medical Avenue, New York, NY'}</Text>
            </View>
            <Feather name="external-link" size={20} color={theme.textTertiary} />
          </TouchableOpacity>

          {/* Pricing */}
          <View style={styles.featureCard}>
            <View style={styles.featureIconWrapper}>
              <Feather name="credit-card" size={22} color={theme.icon} />
            </View>
            <View style={styles.featureInfo}>
              <Text style={styles.featureTitle}>Consultation fee</Text>
              <Text style={styles.featureSubtitle}>Pricing</Text>
            </View>
            <Text style={styles.priceLabel}>{doctor.price || '₹300'}</Text>
          </View>
        </View>

        {/* Bottom padding for ScrollView */}
        <View style={{ height: 40 }} />
      </Animated.ScrollView>

      {/* Fixed CTA Button */}
      <View style={styles.fixedCtaContainer}>
        <TouchableOpacity 
          style={styles.ctaBtn} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('ProblemDescription', {
            doctor,
            category,
            date: selectedDateId
          })}
        >
          <Text style={styles.ctaBtnText}>Continue Booking</Text>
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
    marginBottom: 20,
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
  queueWrapper: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 24,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 50,
    backgroundColor: 'transparent',
  },
  queueContainer: {
    backgroundColor: 'transparent',
    borderRadius: 30,
    overflow: 'hidden',
  },
  queueTouchable: {
    flex: 1,
  },
  queueCollapsedContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueExpandedContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text,
    marginRight: 12,
  },
  queueNumberSm: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
  },
  queueNumberLg: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 4,
  },
  queueTextExpanded: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text,
    marginBottom: 2,
  },
  queueWaitTime: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textSecondary,
  },
  doctorDetailsCard: {
    backgroundColor: theme.surface,
    marginHorizontal: 24,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  favoriteBtnAbsolute: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  doctorCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorAvatarLg: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: theme.iconBackground,
  },
  doctorInfoLg: {
    flex: 1,
    marginLeft: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorNameLg: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  doctorCategoryLg: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textSecondary,
    marginBottom: 12,
  },
  viewProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.iconBackground,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  viewProfileText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.text,
    marginRight: 6,
  },
  doctorExtraInfo: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 16,
  },
  doctorDescription: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textSecondary,
    lineHeight: 20,
  },
  timingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    marginHorizontal: 24,
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 24,
    marginBottom: 16,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  timingText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.text,
    marginLeft: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 24,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    aspectRatio: 1.2,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  statIcon: {
    marginBottom: 0,
  },
  statValue: {
    fontSize: 15,
    marginTop: 10,
    fontWeight: '500',
    color: theme.text,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
  },
  dateSection: {
    marginBottom: 24,
  },
  dateListContainer: {
    paddingHorizontal: 24,
  },
  dateBox: {
    width: 60,
    height: 100,
    borderRadius: 30,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  selectedDateBox: {
    backgroundColor: theme.primary,
  },
  monthText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: 8,
  },
  dateText: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
  },
  selectedDateText: {
    color: theme.primaryText,
  },
  featuresContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  featureIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: 2,
  },
  featureSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 2,
  },
  featureSubtext: {
    fontSize: 12,
    fontWeight: '400',
    color: theme.textSecondary,
  },
  priceLabel: {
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
