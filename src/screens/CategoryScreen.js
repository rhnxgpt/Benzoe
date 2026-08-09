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
import { Feather, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';

// All 19 Departments with icons
const ALL_DEPARTMENTS = [
  { id: '1', label: 'General Medicine', image: require('../../assets/icons/icon-1.png') },
  { id: '2', label: 'Pediatrics', image: require('../../assets/icons/icon-2.png') },
  { id: '3', label: 'Gynecology', image: require('../../assets/icons/icon-3.png') },
  { id: '4', label: 'Orthopedics', image: require('../../assets/icons/icon-4.png') },
  { id: '5', label: 'Dermatology (Skin)', image: require('../../assets/icons/icon-5.png') },
  { id: '6', label: 'ENT', image: require('../../assets/icons/icon-6.png') },
  { id: '7', label: 'Dental', image: require('../../assets/icons/icon-7.png') },
  { id: '8', label: 'Cardiology', image: require('../../assets/icons/icon-8.png') },
  { id: '9', label: 'Ophthalmology (Eye)', image: require('../../assets/icons/icon-9.png') },
  { id: '10', label: 'Psychiatry / Mental Health', image: require('../../assets/icons/icon-10.png') },
  { id: '11', label: 'Gastroenterology', image: require('../../assets/icons/icon-11.png') },
  { id: '12', label: 'Urology', image: require('../../assets/icons/icon-12.png') },
  { id: '13', label: 'Neurology', image: require('../../assets/icons/icon-13.png') },
  { id: '14', label: 'Pulmonology (Chest & Lungs)', image: require('../../assets/icons/icon-14.png') },
  { id: '15', label: 'Endocrinology (Diabetes)', image: require('../../assets/icons/icon-15.png') },
  { id: '16', label: 'Physiotherapy', image: require('../../assets/icons/icon-16.png') },
  { id: '17', label: 'Nephrology (Kidney)', image: require('../../assets/icons/icon-17.png') },
  { id: '18', label: 'Oncology', image: require('../../assets/icons/icon-18.png') },
  { id: '19', label: 'General Surgery', image: require('../../assets/icons/icon-19.png') },
];

const MALE_NAMES = [
  'Dr. Rajesh Sharma', 'Dr. Vikramaditya Rao', 'Dr. Amitav Banerjee', 'Dr. Sanjay Kulkarni',
  'Dr. Ramesh Iyer', 'Dr. Pradeep Varma', 'Dr. Arjun Mehta', 'Dr. Siddharth Malhotra',
  'Dr. Manish Joshi', 'Dr. Deepak Deshmukh', 'Dr. Alok Verma', 'Dr. Rohan Nambiar',
  'Dr. Suresh Hegde', 'Dr. Nikhil Kapoor', 'Dr. Abhinav Reddy', 'Dr. Harish Kumar'
];

const FEMALE_NAMES = [
  'Dr. Priya Ananth', 'Dr. Ananya Roy', 'Dr. Sunita Deshpande', 'Dr. Meera Vasudevan',
  'Dr. Kavita Radhakrishnan', 'Dr. Pooja Aggarwal', 'Dr. Ritu Choudhury', 'Dr. Sneha Patil',
  'Dr. Radhika Menon', 'Dr. Neha Saxena', 'Dr. Divya Pillai', 'Dr. Shalini Mukherji',
  'Dr. Priyanka Mittal', 'Dr. Swati Ghosh', 'Dr. Archana Kulkarni', 'Dr. Vandana Rao'
];

const HOSPITALS_LIST = [
  'Manipal Hospital',
  'Apollo Hospital',
  'Fortis Healthcare',
  'Aster CMI Hospital',
  'Columbia Asia',
  'St. John’s Hospital',
  'Narayana Health',
  'Sakra World Hospital',
  'Cloudnine Hospital',
  'Sparsh Hospital'
];

const generateDoctorsForCategory = (category) => {
  const shortCategory = category.replace(/\s*\(.*?\)\s*/g, '');
  const list = [];
  const genders = ['male', 'female', 'male', 'female', 'male'];

  for (let i = 0; i < 5; i++) {
    const isMale = genders[i] === 'male';
    const nameList = isMale ? MALE_NAMES : FEMALE_NAMES;

    const hash = (category.length * 13 + i * 7) % nameList.length;
    const hospHash = (category.length * 5 + i * 3) % HOSPITALS_LIST.length;

    const name = nameList[hash];
    const hospital = HOSPITALS_LIST[hospHash];
    const expYears = 7 + ((i * 3 + category.length) % 12);
    const fee = 500 + ((i * 150 + category.length * 25) % 650);
    const rating = (4.7 + ((i * 2 + category.length) % 3) * 0.1).toFixed(1);

    list.push({
      id: `gen-${category.replace(/\s+/g, '')}-${i}`,
      name: name,
      category: category,
      specialty: shortCategory,
      hospital: hospital,
      experience: `${expYears} Yrs Exp`,
      price: `₹${fee}`,
      rating: rating,
      gender: isMale ? 'male' : 'female',
    });
  }
  return list;
};

export default function CategoryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const initialCategory = route.params?.category || ALL_DEPARTMENTS[0].label;
  const { isDarkMode } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory === 'All' ? ALL_DEPARTMENTS[0].label : initialCategory
  );
  const doctors = generateDoctorsForCategory(selectedCategory);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Departments
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Search')}>
          <Feather name="search" size={20} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
      </View>

      {/* MAIN SPLIT LAYOUT: 20% SCROLLABLE LEFT SIDEBAR + 80% SCROLLABLE RIGHT CONTENT */}
      <View style={styles.mainLayoutRow}>
        {/* LEFT SIDEBAR (20% WIDTH, VERTICAL SCROLLABLE) */}
        <View style={[styles.sidebarWrapper, { backgroundColor: isDarkMode ? '#1E1E1E' : '#F8FAFC' }]}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sidebarScrollContent}>
            {ALL_DEPARTMENTS.map((cat) => {
              const isSelected = selectedCategory === cat.label;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.sidebarItem,
                    isSelected && [styles.sidebarItemSelected, { backgroundColor: isDarkMode ? '#2A2A2A' : '#FFFFFF' }],
                  ]}
                  onPress={() => setSelectedCategory(cat.label)}
                  activeOpacity={0.8}
                >
                  {isSelected && <View style={styles.activeIndicatorLine} />}
                  <View style={styles.sidebarIconBox}>
                    <Image source={cat.image} style={styles.sidebarIconImage} resizeMode="contain" />
                  </View>
                  <Text
                    style={[
                      styles.sidebarItemText,
                      { color: isSelected ? '#FF3D00' : isDarkMode ? '#CCCCCC' : '#444444' },
                      isSelected && { fontWeight: '700' },
                    ]}
                    numberOfLines={2}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* RIGHT CONTENT SECTION (80% WIDTH, SCROLLABLE DOCTORS LIST) */}
        <View style={styles.rightContentWrapper}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.rightScrollContent}>
            <View style={styles.rightContentHeader}>
              <Text style={[styles.rightContentTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                {selectedCategory}
              </Text>
              <Text style={styles.rightContentSub}>
                {doctors.length} specialists available
              </Text>
            </View>

            {doctors.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.featuredDoctorCardVertical}
                onPress={() => navigation.navigate('DoctorDetails', { doctor: item, category: selectedCategory })}
                activeOpacity={0.85}
              >
                {/* Top Row: Name, Dept & Hospital, Exp on Top Left; Rating on Top Right */}
                <View style={styles.docCardTopRow}>
                  <View style={styles.docCardInfoLeft}>
                    <Text style={styles.docCardName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.docCardDeptHospital} numberOfLines={1}>
                      {item.specialty} <Text style={styles.docDot}>•</Text> {item.hospital}
                    </Text>
                    <Text style={styles.docCardExp}>{item.experience}</Text>
                  </View>

                  <View style={styles.docCardRatingBadge}>
                    <Ionicons name="star" size={12} color="#FFC107" />
                    <Text style={styles.docCardRatingText}>{item.rating}</Text>
                  </View>
                </View>

                {/* Bottom Row: Join Queue CTA on Bottom Left; Male/Female Doctor Illustration Sticked to Bottom Right */}
                <View style={styles.docCardBottomRow}>
                  <TouchableOpacity
                    style={styles.docCardJoinQueueBtn}
                    onPress={() => navigation.navigate('DoctorDetails', { doctor: item, category: selectedCategory })}
                  >
                    <Text style={styles.docCardJoinQueueBtnText}>Join Queue</Text>
                  </TouchableOpacity>

                  <Image
                    source={item.gender === 'female' ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
                    style={styles.docCardBottomRightImage}
                    resizeMode="contain"
                  />
                </View>
              </TouchableOpacity>
            ))}

            <View style={{ height: 60 }} />
          </ScrollView>
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  mainLayoutRow: {
    flex: 1,
    flexDirection: 'row',
  },

  /* LEFT SIDEBAR (20% WIDTH) */
  sidebarWrapper: {
    width: '20%',
    borderRightWidth: 1,
    borderRightColor: '#EEF2F6',
  },
  sidebarScrollContent: {
    paddingVertical: 6,
  },
  sidebarItem: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.03)',
  },
  sidebarItemSelected: {
    backgroundColor: '#FFFFFF',
  },
  activeIndicatorLine: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    width: 3,
    backgroundColor: '#FF3D00',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  sidebarIconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  sidebarIconImage: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  sidebarItemText: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 11,
  },

  /* RIGHT CONTENT SECTION (80% WIDTH) */
  rightContentWrapper: {
    width: '80%',
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  rightScrollContent: {
    padding: 14,
  },
  rightContentHeader: {
    marginBottom: 14,
  },
  rightContentTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  rightContentSub: {
    fontSize: 11,
    color: '#777777',
    marginTop: 2,
  },

  /* EXACT DOCTOR CARD REPLICATED FROM HOME SCREEN */
  featuredDoctorCardVertical: {
    width: '100%',
    height: 136,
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
    marginBottom: 12,
  },
  docCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  docCardInfoLeft: {
    flex: 1,
    marginRight: 6,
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
});
