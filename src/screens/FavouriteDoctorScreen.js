import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function FavouriteDoctorScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();

  const [favourites, setFavourites] = useState([
    {
      id: 'f1',
      name: 'Dr. Rajesh Sharma',
      specialty: 'Cardiology',
      hospital: 'Manipal Hospital, Indiranagar',
      experience: '12 Yrs Exp',
      rating: '4.9',
      gender: 'male',
    },
    {
      id: 'f2',
      name: 'Dr. Priya Ananth',
      specialty: 'Pediatrics',
      hospital: 'Apollo Hospital, Bannerghatta',
      experience: '10 Yrs Exp',
      rating: '4.8',
      gender: 'female',
    },
    {
      id: 'f3',
      name: 'Dr. Vikramaditya Rao',
      specialty: 'Orthopedics',
      hospital: 'Fortis Healthcare, Cunningham Rd',
      experience: '15 Yrs Exp',
      rating: '4.9',
      gender: 'male',
    },
  ]);

  const removeFavourite = (id) => {
    setFavourites((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#F8FAFC' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Favorite Doctors
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Search')}>
          <Feather name="search" size={20} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {favourites.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="heart-dislike-outline" size={40} color="#999999" />
            <Text style={styles.emptyTitle}>No Favorite Doctors Saved</Text>
            <Text style={styles.emptyText}>Tap the heart icon on any doctor card to save them here for quick queue access.</Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Category', { category: 'All' })}
            >
              <Text style={styles.browseBtnText}>Explore Doctors</Text>
            </TouchableOpacity>
          </View>
        ) : (
          favourites.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.featuredDoctorCardVertical}
              onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
              activeOpacity={0.85}
            >
              {/* Top Row: Name, Dept & Hospital, Exp on Top Left; Rating & Heart on Top Right */}
              <View style={styles.docCardTopRow}>
                <View style={styles.docCardInfoLeft}>
                  <Text style={styles.docCardName} numberOfLines={1}>{doc.name}</Text>
                  <Text style={styles.docCardDeptHospital} numberOfLines={1}>
                    {doc.specialty} <Text style={styles.docDot}>•</Text> {doc.hospital}
                  </Text>
                  <Text style={styles.docCardExp}>{doc.experience}</Text>
                </View>

                <View style={styles.topRightRow}>
                  <View style={styles.docCardRatingBadge}>
                    <Ionicons name="star" size={12} color="#FFC107" />
                    <Text style={styles.docCardRatingText}>{doc.rating}</Text>
                  </View>

                  <TouchableOpacity onPress={() => removeFavourite(doc.id)} style={styles.heartBtn}>
                    <Ionicons name="heart" size={20} color="#FF3D00" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Bottom Row: Join Queue CTA on Bottom Left; Male/Female Doctor Illustration Sticked to Bottom Right */}
              <View style={styles.docCardBottomRow}>
                <TouchableOpacity
                  style={styles.docCardJoinQueueBtn}
                  onPress={() => navigation.navigate('Queue', { queueType: 'Join Queue' })}
                >
                  <Text style={styles.docCardJoinQueueBtnText}>Join Queue</Text>
                </TouchableOpacity>

                <Image
                  source={doc.gender === 'female' ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
                  style={styles.docCardBottomRightImage}
                  resizeMode="contain"
                />
              </View>
            </TouchableOpacity>
          ))
        )}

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
  scrollContent: {
    padding: 16,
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
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  heartBtn: {
    padding: 2,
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#121212',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 12.5,
    color: '#777777',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  browseBtn: {
    marginTop: 18,
    height: 40,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#FF3D00',
    justifyContent: 'center',
    alignItems: 'center',
  },
  browseBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
