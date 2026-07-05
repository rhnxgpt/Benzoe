import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import Reanimated, { useSharedValue, useAnimatedStyle, useAnimatedScrollHandler, withSpring } from 'react-native-reanimated';
import { supabase } from '../lib/supabase';

const { width: screenWidth } = Dimensions.get('window');

// Helper function to get next 7 days
const getNext7Days = () => {
  const dates = [];
  const today = new Date();
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    dates.push({
      id: i.toString(),
      dateNumber: nextDate.getDate().toString(),
      month: monthNames[nextDate.getMonth()],
      fullDate: nextDate.toISOString()
    });
  }
  return dates;
};

// MOCK_DOCTORS array has been removed.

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

export default function CategoryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const categoryName = route.params?.category || 'Category';
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const [dates, setDates] = useState([]);
  const [selectedDateId, setSelectedDateId] = useState('0');
  const [doctors, setDoctors] = useState([]);

  const categoryScrollX = useSharedValue(0);
  const categoryScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      categoryScrollX.value = event.contentOffset.x;
    },
  });

  useEffect(() => {
    setDates(getNext7Days());
    fetchDoctors();
  }, [categoryName]);

  const fetchDoctors = async () => {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .select('*');
      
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
        }));
        
        const filtered = mappedDoctors.filter(doc => {
          const cat = doc.category?.toLowerCase() || '';
          const sel = categoryName.toLowerCase();
          return cat.includes(sel) || sel.includes(cat) || (cat.length >= 5 && sel.startsWith(cat.substring(0, 5)));
        });
        
        setDoctors(filtered);
      }
    } catch (e) {
      console.log('Error fetching doctors:', e);
    }
  };

  const renderDateItem = (item) => {
    const isSelected = item.id === selectedDateId;
    return (
      <TouchableOpacity 
        key={item.id}
        style={[styles.dateBox, isSelected && styles.selectedDateBox]} 
        onPress={() => setSelectedDateId(item.id)}
        activeOpacity={0.7}
      >
        <Text style={[styles.monthText, isSelected && styles.selectedDateText]}>{item.month}</Text>
        <Text style={[styles.dateText, isSelected && styles.selectedDateText]}>{item.dateNumber}</Text>
      </TouchableOpacity>
    );
  };

  const renderDoctorItem = (item) => (
    <TouchableOpacity 
      key={item.id}
      activeOpacity={0.9} 
      onPress={() => navigation.navigate('DoctorDetails', { doctor: item, category: categoryName })}
    >
      <View style={styles.doctorCard}>
        
        {/* Top Row: Avatar, Name/Info, Rating */}
        <View style={styles.cardTopRow}>
          <Image source={{ uri: item.avatar }} style={styles.doctorAvatar} />
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{item.name}</Text>
            <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
            <Text style={styles.doctorHospital}>{item.hospital}</Text>
          </View>
          <View style={styles.ratingBadge}>
            <MaterialIcons name="star" size={16} color="#F5B041" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        {/* Bottom Row: Price and Action Buttons */}
        <View style={styles.cardBottomRow}>
          <View>
            <Text style={styles.priceText}>{item.price}</Text>
            <Text style={styles.perSessionText}>Per session</Text>
          </View>
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity style={styles.circleActionBtn}>
              <Feather name="heart" size={20} color={theme.icon} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.circleActionBtn, { marginLeft: 10 }]}>
              <Feather name="arrow-up-right" size={20} color={theme.icon} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={theme.icon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="search" size={20} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Date Selector */}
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

        {/* Doctor List */}
        <View style={styles.doctorListSection}>
          {doctors.map(doc => renderDoctorItem(doc))}
        </View>
        
        {/* Bottom padding */}
        <View style={{ height: 40 }} />
      </ScrollView>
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
  dateSection: {
    marginBottom: 20,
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
  doctorListSection: {
    paddingHorizontal: 24,
  },
  doctorCard: {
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
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  doctorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: theme.iconBackground,
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textSecondary,
    marginBottom: 2,
  },
  doctorHospital: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.text,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.iconBackground,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 4,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.text,
  },
  perSessionText: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textTertiary,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
  },
  circleActionBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
