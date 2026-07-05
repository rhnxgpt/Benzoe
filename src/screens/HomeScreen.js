import { Feather, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, DeviceEventEmitter, Dimensions, Image, LayoutAnimation, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ErrorBoundary from '../components/ErrorBoundary';
import { useTheme } from '../context/ThemeContext';
import { AuthStore, supabase } from '../lib/supabase';

const { width, height } = Dimensions.get('window');

import { BlurView } from 'expo-blur';
import { Image as ExpoImage } from 'expo-image';
import Reanimated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const categories = [
  { id: '1', label: 'Physician', icon: 'stethoscope' },
  { id: '2', label: 'Cardiologist', icon: 'heart-outline' },
  { id: '3', label: 'Dentist', icon: 'tooth-outline' },
  { id: '4', label: 'Pediatrician', icon: 'baby-face-outline' },
  { id: '5', label: 'Gynecologist', icon: 'gender-female' },
  { id: '6', label: 'Dermatologist', icon: 'face-woman-outline' },
  { id: '7', label: 'Orthopedic', icon: 'bone' },
  { id: '8', label: 'Ophthalmologist', icon: 'eye-outline' },
  { id: '9', label: 'ENT Specialist', icon: 'ear-hearing' },
  { id: '10', label: 'Psychiatrist', icon: 'brain' },
  { id: '11', label: 'More', icon: 'dots-horizontal' },
];

const banners = [
  { id: '1', title: 'Consult Top Doctors Online', subtitle: 'Get expert advice from top verified medical specialists.', discount: 'Up to 50% Off', image: require('../../assets/bnrimg1.png') },
  { id: '2', title: 'Full Body Health Checkup', subtitle: 'Book certified tests at home and get accurate reports.', discount: 'Starts at $99', image: require('../../assets/bnrimg2.png') },
  { id: '3', title: 'Order Medicines Instantly', subtitle: 'Doorstep delivery for all prescription and OTC healthcare needs.', discount: 'Flat 15% Off', image: require('../../assets/bnrimg3.png') },
  { id: '4', title: 'Quick Lab Diagnostics', subtitle: 'Hassle-free samples collections from your home or office.', discount: 'Free Sample Pickup', image: require('../../assets/bnrimg4.png') },
];

// We will use state to store fetched doctors instead of hardcoded arrays
// MOCK_DOCTORS_FOR_POPUP and nearbyDoctors are removed from here.



const GlassWrapper = ({ children, style, isDarkMode, onPress, activeOpacity, touchable = false }) => {
  if (isDarkMode) {
    if (touchable) {
      return (
        <TouchableOpacity style={style} onPress={onPress} activeOpacity={activeOpacity}>
          {children}
        </TouchableOpacity>
      );
    }
    return <View style={style}>{children}</View>;
  }

  const flatStyle = StyleSheet.flatten(style) || {};

  const glassStyle = {
    ...flatStyle,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderColor: flatStyle.borderColor || 'rgba(255, 255, 255, 0.4)',
    borderWidth: flatStyle.borderWidth ?? 1,
    overflow: 'hidden',
  };

  if (touchable) {
    return (
      <TouchableOpacity style={glassStyle} onPress={onPress} activeOpacity={activeOpacity || 0.7}>
        <BlurView intensity={10} tint="light" style={StyleSheet.absoluteFill} />
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={glassStyle}>
      <BlurView intensity={10} tint="light" style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
};

const AnimatedDateBox = ({ item, isSelected, onPress, scrollX, index, screenWidth, isDarkMode, styles }) => {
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
        style={[styles.glassDateBox, isSelected && styles.glassDateBoxActive]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <BlurView intensity={isDarkMode ? 25 : 10} tint={isDarkMode ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <Text style={[styles.glassDateMonth, isSelected && styles.glassDateTextActive]}>{item.month}</Text>
        <Text style={[styles.glassDateNumber, isSelected && styles.glassDateTextActive]}>{item.dateNumber}</Text>
      </TouchableOpacity>
    </Reanimated.View>
  );
};

const AnimatedCategoryItem = ({ icon, label, theme, styles, navigation, onPress, isDarkMode, scrollX, index, screenWidth }) => {
  const itemWidth = 80;
  const itemMargin = 16;
  const itemPadding = 24; // paddingHorizontal of horizontalScroll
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
      <View style={[styles.categoryItem, { width: itemWidth, marginRight: itemMargin }]}>
        <GlassWrapper
          style={styles.categoryIconContainer}
          isDarkMode={isDarkMode}
          touchable={true}
          onPress={onPress || (() => navigation.navigate('Category', { category: label }))}
        >
          <MaterialCommunityIcons name={icon} size={28} color={theme.icon} />
        </GlassWrapper>
        <Text style={styles.categoryLabel} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
      </View>
    </Reanimated.View>
  );
};

const AnimatedBannerCard = ({ item, scrollX, index, screenWidth, isDarkMode, styles }) => {
  const itemWidth = screenWidth - 48; // Full width minus double padding
  const itemMargin = 16;
  const itemPadding = 24;
  const leftEdge = itemPadding + index * (itemWidth + itemMargin);

  const animatedStyle = useAnimatedStyle(() => {
    const value = scrollX.value;
    const itemCenter = leftEdge + itemWidth / 2;
    const viewportCenter = value + screenWidth / 2;

    const dist = Math.abs(itemCenter - viewportCenter);
    const isCentered = dist < (itemWidth + itemMargin) / 2;

    const scale = withSpring(isCentered ? 1 : 0.85, {
      damping: 18,
      stiffness: 90,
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
    <Reanimated.View style={[{ width: itemWidth, marginRight: itemMargin }, animatedStyle]}>
      <GlassWrapper style={styles.bannerCard} isDarkMode={isDarkMode}>
        <View style={styles.bannerHeader}>
          <View style={styles.bannerTag}>
            <Text style={styles.bannerTagText}>{item.discount}</Text>
          </View>
          <Text style={styles.bannerTitle}>{item.title}</Text>
          <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
        </View>
        <TouchableOpacity style={styles.bannerBtn} activeOpacity={0.8}>
          <Text style={styles.bannerBtnText}>Check Now</Text>
          <Feather name="arrow-right" size={16} color="#000" />
        </TouchableOpacity>
        {item.image && (
          <Image source={item.image} style={styles.bannerImageStyle} resizeMode="contain" />
        )}
      </GlassWrapper>
    </Reanimated.View>
  );
};

const AnimatedDoctorCard = ({ item, scrollX, index, screenWidth, isDarkMode, styles, theme, navigation }) => {
  const itemWidth = screenWidth - 48; // Full width minus double padding
  const itemMargin = 16;
  const itemPadding = 24;
  const leftEdge = itemPadding + index * (itemWidth + itemMargin);

  const animatedStyle = useAnimatedStyle(() => {
    const value = scrollX.value;
    const itemCenter = leftEdge + itemWidth / 2;
    const viewportCenter = value + screenWidth / 2;

    const dist = Math.abs(itemCenter - viewportCenter);
    const isCentered = dist < (itemWidth + itemMargin) / 2;

    const scale = withSpring(isCentered ? 1 : 0.85, {
      damping: 18,
      stiffness: 90,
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
    <Reanimated.View style={[{ width: itemWidth, marginRight: itemMargin }, animatedStyle]}>
      <GlassWrapper
        style={styles.doctorCardNew}
        isDarkMode={isDarkMode}
        touchable={true}
        onPress={() => navigation.navigate('DoctorDetails', { doctor: item })}
      >
        <View style={styles.doctorCardTop}>
          <Image source={{ uri: item.image }} style={styles.doctorAvatarNew} />
          <View style={styles.doctorInfoNew}>
            <Text style={styles.doctorNameNew}>{item.name}</Text>
            <Text style={styles.doctorCategoryNew}>{item.category}</Text>
            <View style={styles.doctorRatingRowNew}>
              <FontAwesome name="star" size={14} color="#FFD700" />
              <Text style={styles.doctorRatingTextNew}>{item.rating}</Text>
            </View>
          </View>
        </View>
        <View style={styles.doctorCardBottom}>
          <View>
            <Text style={styles.doctorPriceNew}>{item.price}</Text>
            <Text style={styles.doctorPriceSub}>Per session</Text>
          </View>
          <TouchableOpacity style={styles.doctorVisitBtn} onPress={() => navigation.navigate('DoctorDetails', { doctor: item })}>
            <Text style={styles.doctorVisitText}>Book Appointment</Text>
            <Feather name="arrow-up-right" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>
      </GlassWrapper>
    </Reanimated.View>
  );
};

const homeTabs = [
  { id: '1', title: 'Book Appointment', icon: 'calendar', color: '#208AEF' },
  { id: '2', title: 'Video Consult', icon: 'video', color: '#4CAF50' },
  { id: '3', title: 'Medicines', icon: 'shopping-bag', color: '#FF9800' },
  { id: '4', title: 'Lab Tests', icon: 'activity', color: '#E91E63' },
];

function HomeScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();
  const styles = useMemo(() => makeStyles(theme, isDarkMode), [theme, isDarkMode]);
  const [userName, setUserName] = useState('');
  const [locationText, setLocationText] = useState('Loading location...');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [isLocationModalVisible, setLocationModalVisible] = useState(false);
  const sheetHeight = React.useRef(new Animated.Value(height * 0.45)).current;
  const modalTranslateY = React.useRef(new Animated.Value(height)).current;
  const modalOpacity = React.useRef(new Animated.Value(0)).current;
  const isExpanded = React.useRef(false);

  // Category Modal States & Animated Values
  const [isCategoryModalVisible, setCategoryModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDateId, setSelectedDateId] = useState('0');
  const categoryModalTranslateY = React.useRef(new Animated.Value(height)).current;
  const categoryModalOpacity = React.useRef(new Animated.Value(0)).current;

  const categoryScrollX = useSharedValue(0);
  const categoryScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      categoryScrollX.value = event.contentOffset.x;
    },
  });

  const mainCategoriesScrollX = useSharedValue(0);
  const mainCategoriesScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      mainCategoriesScrollX.value = event.contentOffset.x;
    },
  });

  const bannersScrollX = useSharedValue(0);
  const bannersScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      bannersScrollX.value = event.contentOffset.x;
    },
  });

  const doctorsScrollX = useSharedValue(0);
  const doctorsScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      doctorsScrollX.value = event.contentOffset.x;
    },
  });

  const bannersRef = React.useRef(null);
  const activeBannerIndex = React.useRef(1);
  const autoScrollTimer = React.useRef(null);

  const infiniteBanners = useMemo(() => {
    if (banners.length === 0) return [];
    return [banners[banners.length - 1], ...banners, banners[0]];
  }, []);

  const startAutoScroll = () => {
    stopAutoScroll();
    autoScrollTimer.current = setInterval(() => {
      const nextIndex = activeBannerIndex.current + 1;
      const itemWidthWithSpacing = width - 32;
      bannersRef.current?.scrollTo({
        x: nextIndex * itemWidthWithSpacing,
        animated: true,
      });
      activeBannerIndex.current = nextIndex;
    }, 7000);
  };

  const stopAutoScroll = () => {
    if (autoScrollTimer.current) {
      clearInterval(autoScrollTimer.current);
    }
  };

  const handleBannersMomentumScrollEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const itemWidthWithSpacing = width - 32;
    const originalLength = banners.length;

    let index = Math.round(offsetX / itemWidthWithSpacing);

    if (offsetX < 10) {
      bannersRef.current?.scrollTo({ x: originalLength * itemWidthWithSpacing, animated: false });
      bannersScrollX.value = originalLength * itemWidthWithSpacing;
      index = originalLength;
    } else if (offsetX > (originalLength + 0.5) * itemWidthWithSpacing) {
      bannersRef.current?.scrollTo({ x: 1 * itemWidthWithSpacing, animated: false });
      bannersScrollX.value = 1 * itemWidthWithSpacing;
      index = 1;
    }

    activeBannerIndex.current = index;
    // Restart timer
    startAutoScroll();
  };

  // Search transition values
  const searchIconScale = React.useRef(new Animated.Value(0)).current;
  const searchBarHeight = React.useRef(new Animated.Value(56)).current;
  const searchBarMargin = React.useRef(new Animated.Value(24)).current;
  const searchBarOpacity = React.useRef(new Animated.Value(1)).current;
  const [showHeaderSearchIcon, setShowHeaderSearchIcon] = useState(false);
  const lastScrollY = React.useRef(0);

  // Next 14 days dynamic generation
  const dates = useMemo(() => {
    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const temp = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      temp.push({
        id: i.toString(),
        dateNumber: nextDate.getDate().toString(),
        month: monthNames[nextDate.getMonth()],
      });
    }
    return temp;
  }, []);

  const openCategoryModal = (catLabel) => {
    setSelectedCategory(catLabel);
    setCategoryModalVisible(true);
    Animated.parallel([
      Animated.spring(categoryModalTranslateY, {
        toValue: 0,
        bounciness: 12,
        speed: 10,
        useNativeDriver: false,
      }),
      Animated.timing(categoryModalOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      })
    ]).start();
  };

  const closeCategoryModal = () => {
    Animated.parallel([
      Animated.spring(categoryModalTranslateY, {
        toValue: height,
        bounciness: 6,
        speed: 12,
        useNativeDriver: false,
      }),
      Animated.timing(categoryModalOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      })
    ]).start(() => {
      setCategoryModalVisible(false);
    });
  };

  const handleMainScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;

    // Determine scroll direction for bottom dock collapse
    const isScrollingDown = offsetY > lastScrollY.current;
    lastScrollY.current = offsetY;

    if (offsetY < 50) {
      DeviceEventEmitter.emit('COLLAPSE_DOCK', false);
    } else if (isScrollingDown) {
      DeviceEventEmitter.emit('COLLAPSE_DOCK', true);
    } else {
      DeviceEventEmitter.emit('COLLAPSE_DOCK', false);
    }

    if (offsetY >= 100) {
      if (!showHeaderSearchIcon) {
        setShowHeaderSearchIcon(true);
        Animated.parallel([
          Animated.spring(searchIconScale, {
            toValue: 1,
            bounciness: 14,
            speed: 12,
            useNativeDriver: false,
          }),
          Animated.spring(searchBarHeight, {
            toValue: 0,
            bounciness: 0,
            useNativeDriver: false,
          }),
          Animated.spring(searchBarMargin, {
            toValue: 0,
            bounciness: 0,
            useNativeDriver: false,
          }),
          Animated.timing(searchBarOpacity, {
            toValue: 0,
            duration: 150,
            useNativeDriver: false,
          }),
        ]).start();
      }
    } else {
      if (showHeaderSearchIcon) {
        setShowHeaderSearchIcon(false);
        Animated.parallel([
          Animated.spring(searchIconScale, {
            toValue: 0,
            bounciness: 0,
            useNativeDriver: false,
          }),
          Animated.spring(searchBarHeight, {
            toValue: 56,
            bounciness: 8,
            useNativeDriver: false,
          }),
          Animated.spring(searchBarMargin, {
            toValue: 24,
            bounciness: 8,
            useNativeDriver: false,
          }),
          Animated.timing(searchBarOpacity, {
            toValue: 1,
            duration: 150,
            useNativeDriver: false,
          }),
        ]).start();
      }
    }
  };

  const filteredDoctors = useMemo(() => {
    if (!selectedCategory) return [];
    return doctors.filter(doc => {
      const cat = doc.category?.toLowerCase() || '';
      const sel = selectedCategory.toLowerCase();
      return cat.includes(sel) || sel.includes(cat) || (cat.length >= 5 && sel.startsWith(cat.substring(0, 5)));
    });
  }, [selectedCategory, doctors]);

  const openModal = () => {
    setLocationModalVisible(true);
    Animated.parallel([
      Animated.spring(modalTranslateY, {
        toValue: 0,
        friction: 6,
        tension: 40,
        useNativeDriver: false,
      }),
      Animated.timing(modalOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      })
    ]).start();
  };

  const closeModal = () => {
    Animated.parallel([
      Animated.spring(modalTranslateY, {
        toValue: height,
        friction: 8,
        tension: 30,
        useNativeDriver: false,
      }),
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      })
    ]).start(() => {
      setLocationModalVisible(false);
      isExpanded.current = false;
      sheetHeight.setValue(height * 0.45);
    });
  };

  const selectAddress = (addr) => {
    LayoutAnimation.configureNext({
      duration: 800, // Slowed down switching
      create: {
        type: LayoutAnimation.Types.spring,
        property: LayoutAnimation.Properties.opacity,
        springDamping: 0.65,
      },
      update: {
        type: LayoutAnimation.Types.spring,
        springDamping: 0.65,
      },
    });
    const newAddresses = [addr, ...savedAddresses.filter(a => a.id !== addr.id)];
    setSavedAddresses(newAddresses);
  };

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY > 10 && !isExpanded.current) {
      isExpanded.current = true;
      Animated.spring(sheetHeight, {
        toValue: height * 0.85,
        useNativeDriver: false,
      }).start();
    } else if (offsetY < -50 && isExpanded.current) {
      isExpanded.current = false;
      Animated.spring(sheetHeight, {
        toValue: height * 0.45,
        useNativeDriver: false,
      }).start();
    }
  };

  useEffect(() => {
    fetchUserProfile();
    fetchDoctors();
    startAutoScroll();
    return () => stopAutoScroll();
  }, []);

  const fetchDoctors = async () => {
    try {
      const { data, error } = await supabase.from('doctors').select('*');
      if (error) throw error;
      if (data) {
        const mappedDoctors = data.map(doc => ({
          ...doc,
          id: doc.id,
          name: doc.name,
          category: doc.department || doc.specialization,
          image: doc.profile_pic_url,
          avatar: doc.profile_pic_url,
          specialty: doc.qualification ? `${doc.qualification} ${doc.specialization}` : doc.specialization,
          hospital: doc.hospital_name,
          price: `₹${doc.consulting_fee}`,
          rating: '4.8',
          phone: doc.phone,
        }));
        setDoctors(mappedDoctors);
      }
    } catch (e) {
      console.log('Error fetching doctors:', e);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const userId = AuthStore.getItem('user_id');
      if (userId) {
        const { data } = await supabase.from('app_users').select('first_name, last_name, saved_addresses').eq('id', userId).single();
        if (data && data.first_name) {
          setUserName(`${data.first_name} ${data.last_name || ''}`);

          if (data.saved_addresses && Array.isArray(data.saved_addresses)) {
            setSavedAddresses(data.saved_addresses);
            if (data.saved_addresses.length > 0) {
              setLocationText(data.saved_addresses[0].address_text || 'Location not set');
            } else {
              setLocationText('Location not set');
            }
          } else {
            setLocationText('Location not set');
          }
        } else {
          navigation.replace('PersonalDetails');
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // fallback UI
      setLocationText('Location not set');
      setUserName('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {!isDarkMode && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ExpoImage
            source={require('../../assets/bgvdo.gif')}
            style={{
              position: 'absolute',
              width: height,
              height: width,
              top: (height - width) / 2,
              left: (width - height) / 2,
              transform: [{ rotate: '90deg' }],
            }}
            contentFit="cover"
            autoplay
            loop
          />
          <BlurView intensity={100} tint="light" style={StyleSheet.absoluteFill} />
        </View>
      )}
      {/* Header Section */}
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <View style={styles.userInfoContainer}>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.7}>
              <Text style={styles.nameText}>{userName}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.locationContainer} onPress={openModal} activeOpacity={0.7}>
              <Feather name="map-pin" size={12} color={theme.textSecondary} />
              <Text style={styles.locationText} numberOfLines={1}>{locationText}</Text>
              <Feather name="chevron-down" size={12} color={theme.textSecondary} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Animated.View style={{ transform: [{ scale: searchIconScale }], opacity: searchIconScale }}>
            <GlassWrapper
              style={[styles.profileBtn, { marginRight: 10 }]}
              isDarkMode={isDarkMode}
              touchable={true}
              onPress={() => { }}
            >
              <Feather name="search" size={24} color={theme.icon} />
            </GlassWrapper>
          </Animated.View>

          <GlassWrapper
            style={styles.profileBtn}
            isDarkMode={isDarkMode}
            touchable={true}
            onPress={() => navigation.navigate('Notification')}
          >
            <Feather name="bell" size={24} color={theme.icon} />
          </GlassWrapper>
        </View>
      </View>

      {/* Main Scroll Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.mainScrollContent}
        onScroll={handleMainScroll}
        scrollEventThrottle={16}
      >

        {/* Search Bar */}
        <Animated.View style={{ height: searchBarHeight, opacity: searchBarOpacity, marginBottom: searchBarMargin, overflow: 'hidden' }}>
          <GlassWrapper style={[styles.searchContainer, { marginHorizontal: 24, marginBottom: 0 }]} isDarkMode={isDarkMode}>
            <Feather name="search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor={theme.textSecondary}
            />
          </GlassWrapper>
        </Animated.View>



        <Reanimated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
          onScroll={mainCategoriesScrollHandler}
          scrollEventThrottle={16}
          snapToInterval={96}
          decelerationRate="fast"
          snapToAlignment="start"
        >
          {categories.map((cat, index) => (
            <AnimatedCategoryItem
              key={cat.id}
              icon={cat.icon}
              label={cat.label}
              theme={theme}
              styles={styles}
              navigation={navigation}
              onPress={() => openCategoryModal(cat.label)}
              isDarkMode={isDarkMode}
              scrollX={mainCategoriesScrollX}
              index={index}
              screenWidth={width}
            />
          ))}
        </Reanimated.ScrollView>

        {/* Banner Section */}
        <Reanimated.ScrollView
          ref={bannersRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
          onScroll={bannersScrollHandler}
          onMomentumScrollEnd={handleBannersMomentumScrollEnd}
          onScrollBeginDrag={stopAutoScroll}
          onScrollEndDrag={startAutoScroll}
          scrollEventThrottle={16}
          snapToInterval={width - 32}
          decelerationRate="fast"
          snapToAlignment="start"
          contentOffset={{ x: width - 32, y: 0 }}
          style={{ marginTop: 24 }}
        >
          {infiniteBanners.map((item, index) => (
            <AnimatedBannerCard
              key={`${item.id}-${index}`}
              item={item}
              scrollX={bannersScrollX}
              index={index}
              screenWidth={width}
              isDarkMode={isDarkMode}
              styles={styles}
            />
          ))}
        </Reanimated.ScrollView>

        {/* 4 Tabs Section */}
        <View style={styles.tabsGrid}>
          {homeTabs.map((tab) => (
            <GlassWrapper key={tab.id} style={styles.tabCard} isDarkMode={isDarkMode} touchable={true}>
              <View style={styles.tabContent}>
                <View style={[styles.tabIconBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                  <Feather name={tab.icon} size={20} color={tab.color} />
                </View>
                <Text style={styles.tabTitleText} numberOfLines={2}>{tab.title}</Text>
              </View>
            </GlassWrapper>
          ))}
        </View>

        {/* Nearby Doctors Section with See All btn */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Doctors</Text>
          <TouchableOpacity><Text style={styles.seeAllText}>See All</Text></TouchableOpacity>
        </View>

        <Reanimated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
          onScroll={doctorsScrollHandler}
          scrollEventThrottle={16}
          snapToInterval={width - 32}
          decelerationRate="fast"
          snapToAlignment="start"
          style={{ marginBottom: 24 }}
        >
          {doctors.map((doctor, index) => (
            <AnimatedDoctorCard
              key={doctor.id}
              item={doctor}
              scrollX={doctorsScrollX}
              index={index}
              screenWidth={width}
              isDarkMode={isDarkMode}
              styles={styles}
              theme={theme}
              navigation={navigation}
            />
          ))}
        </Reanimated.ScrollView>

        {/* Bottom padding for dock */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Location Popup Bottom Sheet */}
      <Modal visible={isLocationModalVisible} transparent animationType="none">
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: modalOpacity }]}>
            <BlurView intensity={25} tint="dark" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
          </Animated.View>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPressOut={closeModal}
          >
            <TouchableWithoutFeedback>
              <Animated.View style={[styles.bottomSheet, { height: sheetHeight, transform: [{ translateY: modalTranslateY }] }]}>
                <BlurView intensity={isDarkMode ? 25 : 10} tint={isDarkMode ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
                <View style={styles.sheetHeader}>
                  <GlassWrapper onPress={closeModal} style={styles.sheetIconBtn} isDarkMode={isDarkMode} touchable={true}>
                    <Feather name="chevron-down" size={24} color={theme.text} />
                  </GlassWrapper>
                  <Text style={styles.sheetTitle}>My Location</Text>
                  <GlassWrapper onPress={() => {
                    closeModal();
                    setTimeout(() => navigation.navigate('Addresses'), 300);
                  }} style={styles.sheetIconBtn} isDarkMode={isDarkMode} touchable={true}>
                    <Feather name="arrow-up-right" size={24} color={theme.text} />
                  </GlassWrapper>
                </View>

                <ScrollView
                  style={styles.sheetScroll}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                >
                  {savedAddresses.map((addr, idx) => {
                    const isSelected = idx === 0;
                    if (isSelected) {
                      return (
                        <GlassWrapper
                          key={addr.id || idx}
                          style={[styles.addressItem, styles.addressItemActive]}
                          isDarkMode={isDarkMode}
                          touchable={true}
                          onPress={() => selectAddress(addr)}
                        >
                          <Feather name="map-pin" size={20} color={theme.primary} />
                          <Text style={[styles.addressItemText, { color: theme.primary, fontWeight: '600' }]} numberOfLines={2}>
                            {addr.address_text}
                          </Text>
                          <Feather name="check-circle" size={20} color={theme.primary} />
                        </GlassWrapper>
                      );
                    }
                    return (
                      <TouchableOpacity
                        key={addr.id || idx}
                        style={styles.addressItem}
                        onPress={() => selectAddress(addr)}
                        activeOpacity={0.7}
                      >
                        <Feather name="map-pin" size={20} color={theme.textSecondary} />
                        <Text style={styles.addressItemText} numberOfLines={2}>
                          {addr.address_text}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                  {savedAddresses.length === 0 && (
                    <Text style={styles.noAddressText}>No saved addresses.</Text>
                  )}
                </ScrollView>
              </Animated.View>
            </TouchableWithoutFeedback>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Category Popup Bottom Sheet */}
      <Modal visible={isCategoryModalVisible} transparent animationType="none">
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: categoryModalOpacity }]}>
            <BlurView intensity={25} tint="dark" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
          </Animated.View>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPressOut={closeCategoryModal}
          >
            <TouchableWithoutFeedback>
              <Animated.View style={[styles.categoryAnimatedContainer, { transform: [{ translateY: categoryModalTranslateY }] }]}>
                {/* Horizontal Scroll of Dates ABOVE and OUTSIDE the popup with Glass Feel */}
                <View style={styles.outerDatesContainer}>
                  <Reanimated.ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.outerDatesScroll}
                    onScroll={categoryScrollHandler}
                    scrollEventThrottle={16}
                    snapToInterval={72}
                    decelerationRate="fast"
                    snapToAlignment="start"
                  >
                    {dates.map((item, index) => {
                      const isSelected = item.id === selectedDateId;
                      return (
                        <AnimatedDateBox
                          key={item.id}
                          item={item}
                          isSelected={isSelected}
                          onPress={() => setSelectedDateId(item.id)}
                          scrollX={categoryScrollX}
                          index={index}
                          screenWidth={width}
                          isDarkMode={isDarkMode}
                          styles={styles}
                        />
                      );
                    })}
                  </Reanimated.ScrollView>
                </View>

                {/* Bottom Sheet Popup content */}
                <View style={styles.categoryBottomSheet}>
                  <BlurView intensity={isDarkMode ? 25 : 10} tint={isDarkMode ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />

                  {/* Header: Chevron down top left, category name center, arrow top right to navigate */}
                  <View style={styles.sheetHeader}>
                    <GlassWrapper onPress={closeCategoryModal} style={styles.sheetIconBtn} isDarkMode={isDarkMode} touchable={true}>
                      <Feather name="chevron-down" size={24} color={theme.text} />
                    </GlassWrapper>

                    <Text style={styles.sheetTitle}>{selectedCategory}</Text>

                    <GlassWrapper onPress={() => {
                      closeCategoryModal();
                      setTimeout(() => navigation.navigate('Category', { category: selectedCategory }), 300);
                    }} style={styles.sheetIconBtn} isDarkMode={isDarkMode} touchable={true}>
                      <Feather name="arrow-right" size={24} color={theme.text} />
                    </GlassWrapper>
                  </View>

                  {/* Doctor List */}
                  <ScrollView
                    style={styles.categoryDoctorsList}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                  >
                    {filteredDoctors.map((doc) => (
                      <TouchableOpacity
                        key={doc.id}
                        activeOpacity={0.9}
                        onPress={() => {
                          closeCategoryModal();
                          setTimeout(() => navigation.navigate('DoctorDetails', { doctor: doc, category: selectedCategory }), 300);
                        }}
                      >
                        <View style={styles.popupDoctorCard}>
                          <BlurView intensity={25} tint={isDarkMode ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
                          <View style={styles.popupDoctorTopRow}>
                            <Image source={{ uri: doc.avatar }} style={styles.popupDoctorAvatar} />
                            <View style={styles.popupDoctorInfo}>
                              <Text style={styles.popupDoctorName}>{doc.name}</Text>
                              <Text style={styles.popupDoctorSpecialty}>{doc.specialty}</Text>
                              <Text style={styles.popupDoctorHospital}>{doc.hospital}</Text>
                            </View>
                            <View style={styles.popupRatingBadge}>
                              <FontAwesome name="star" size={14} color="#FFD700" />
                              <Text style={styles.popupRatingText}>{doc.rating}</Text>
                            </View>
                          </View>

                          <View style={styles.popupDoctorBottomRow}>
                            <View>
                              <Text style={styles.popupPriceText}>{doc.price}</Text>
                              <Text style={styles.popupPerSessionText}>Per session</Text>
                            </View>
                            <View style={styles.circleActionBtn}>
                              <Feather name="arrow-up-right" size={18} color={theme.icon} />
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </TouchableOpacity>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

export default function WrappedHomeScreen(props) {
  return (
    <ErrorBoundary>
      <HomeScreen {...props} />
    </ErrorBoundary>
  );
}

const CategoryItem = ({ icon, label, theme, styles, navigation, onPress, isDarkMode }) => {
  return (
    <View style={styles.categoryItem}>
      <GlassWrapper
        style={styles.categoryIconContainer}
        isDarkMode={isDarkMode}
        touchable={true}
        onPress={onPress || (() => navigation.navigate('Category', { category: label }))}
      >
        <MaterialCommunityIcons name={icon} size={28} color={theme.icon} />
      </GlassWrapper>
      <Text style={styles.categoryLabel}>{label}</Text>
    </View>
  );
};

const makeStyles = (theme, isDarkMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDarkMode ? theme.background : 'transparent',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userInfoContainer: {
    justifyContent: 'center',
  },
  nameText: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: theme.text,
    marginBottom: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
    marginLeft: 4,
    maxWidth: 200,
  },
  profileBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  mainScrollContent: {
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 100,
    paddingHorizontal: 16,
    height: 56,
    marginHorizontal: 24,
    marginTop: 0,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.border,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
    color: theme.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.5,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  horizontalScroll: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },

  /* Appointment Banner */
  appointmentBanner: {
    backgroundColor: theme.surface,
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: 'rgba(0,0,0,0.05)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  appointmentBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentDoctor: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 4,
  },
  appointmentTime: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },

  /* Categories */
  categoryItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  categoryIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 64,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  categoryLabel: {
    textAlign: 'center',
    fontSize: 13,
    color: theme.text,
    fontWeight: '600',
  },

  /* Quick Actions Grid */
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginBottom: 24,
    marginTop: 16,
  },
  quickActionBtn: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
  },

  /* Doctor Cards */
  doctorCard: {
    width: 260,
    backgroundColor: theme.surface,
    borderRadius: 20,
    padding: 16,
    marginRight: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  doctorImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#EAEAEA',
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 4,
  },
  doctorCategory: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 8,
  },
  doctorRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 6,
  },
  visitBtn: {
    backgroundColor: theme.primary,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  visitBtnText: {
    color: theme.primaryText,
    fontSize: 14,
    fontWeight: '600',
  },

  /* Hospital Cards */
  hospitalCard: {
    width: 240,
    backgroundColor: theme.surface,
    borderRadius: 20,
    marginRight: 16,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  hospitalImage: {
    width: '100%',
    height: 100,
    backgroundColor: '#EAEAEA',
  },
  hospitalInfo: {
    padding: 16,
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 6,
  },
  hospitalRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hospitalRatingText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textSecondary,
    marginLeft: 6,
  },

  /* Article Cards */
  articleCard: {
    width: 220,
    backgroundColor: theme.surface,
    borderRadius: 20,
    marginRight: 16,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  articleImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#EAEAEA',
  },
  articleInfo: {
    padding: 16,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 8,
    lineHeight: 20,
  },
  articleTime: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textSecondary,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  bottomSheet: {
    backgroundColor: isDarkMode ? 'rgba(30,30,30,0.5)' : 'rgba(255,255,255,0.5)',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 24,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sheetIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.5,
  },
  sheetScroll: {
    flex: 1,
  },
  addressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  addressItemActive: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: theme.primary,
    marginBottom: 8,
    marginTop: 8,
  },
  addressItemText: {
    flex: 1,
    fontSize: 15,
    color: theme.text,
    marginLeft: 14,
    marginRight: 14,
    lineHeight: 20,
  },
  noAddressText: {
    textAlign: 'center',
    marginTop: 40,
    color: theme.textSecondary,
    fontSize: 15,
  },
  categoryAnimatedContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  outerDatesContainer: {
    marginBottom: 20,
  },
  outerDatesScroll: {
    paddingHorizontal: 24,
  },
  glassDateBox: {
    width: 60,
    height: 90,
    borderRadius: 30,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.5)' : 'rgba(255, 255, 255, 0.5)',
  },
  glassDateBoxActive: {
    backgroundColor: isDarkMode ? '#FFFFFF' : '#1d0303ff',
  },
  glassDateMonth: {
    fontSize: 14,
    fontWeight: '500',
    color: isDarkMode ? '#FFFFFF' : '#000000',
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  glassDateNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: isDarkMode ? '#FFFFFF' : '#000000',
    backgroundColor: 'transparent',
  },
  glassDateTextActive: {
    color: isDarkMode ? '#000000' : '#FFFFFF',
  },
  categoryBottomSheet: {
    backgroundColor: isDarkMode ? 'rgba(30,30,30,0.5)' : 'rgba(255,255,255,0.5)',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 24,
    paddingHorizontal: 24,
    height: height * 0.65,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  categoryDoctorsList: {
    flex: 1,
    marginTop: 10,
  },
  popupDoctorCard: {
    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.2)' : 'rgba(255, 255, 255, 0.25)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
  },
  popupDoctorTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  popupDoctorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  popupDoctorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  popupDoctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  popupDoctorSpecialty: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  popupDoctorHospital: {
    fontSize: 11,
    color: theme.textSecondary,
    marginTop: 2,
  },
  popupRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.iconBackground,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popupRatingText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 4,
  },
  popupDoctorBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 12,
  },
  popupPriceText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
  },
  popupPerSessionText: {
    fontSize: 11,
    color: theme.textSecondary,
  },
  bannerCard: {
    height: 300,
    borderRadius: 24,
    padding: 24,
    justifyContent: 'space-between',
    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.4)' : 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
  },
  bannerHeader: {
    flex: 1,
    paddingRight: 110,
  },
  bannerImageStyle: {
    position: 'absolute',
    bottom: -80,
    right: -60,
    width: 350,
    height: 350,
  },
  bannerTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#208AEF',
    marginBottom: 16,
  },
  bannerTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  bannerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.text,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    lineHeight: 20,
  },
  bannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    zIndex: 10,
  },
  bannerBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
  },
  tabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginVertical: 24,
  },
  tabCard: {
    width: (width - 64) / 2,
    height: 80,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
  },
  tabContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  tabIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tabTitleText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: theme.text,
  },
  doctorCardNew: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.4)' : 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
  },
  doctorCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorAvatarNew: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
  },
  doctorInfoNew: {
    flex: 1,
  },
  doctorNameNew: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
  },
  doctorCategoryNew: {
    fontSize: 14,
    color: theme.textSecondary,
    marginVertical: 2,
  },
  doctorRatingRowNew: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorRatingTextNew: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 4,
  },
  doctorCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 16,
  },
  doctorPriceNew: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  doctorPriceSub: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  doctorVisitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  doctorVisitText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primaryText,
    marginRight: 6,
  },
});
