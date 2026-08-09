import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const SEARCH_SUGGESTIONS = [
  'Cardiologist',
  'Dermatologist',
  'Full Body Checkup',
  'Pediatrician',
  'Dental Scaling',
  'Dr. Sarah Jenkins',
];

const ALL_DOCTORS_MOCK = [
  {
    id: 'd1',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Cardiologist',
    rating: '4.9',
    reviews: '128',
    experience: '12 Yrs Exp',
    fee: '$60',
    hospital: 'St. Jude Heart Institute',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
  },
  {
    id: 'd2',
    name: 'Dr. Marcus Vance',
    specialty: 'Dermatologist',
    rating: '4.8',
    reviews: '94',
    experience: '9 Yrs Exp',
    fee: '$50',
    hospital: 'Apex Skin & Laser Care',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80',
  },
  {
    id: 'd3',
    name: 'Dr. Elena Rostova',
    specialty: 'Pediatrician',
    rating: '5.0',
    reviews: '210',
    experience: '15 Yrs Exp',
    fee: '$70',
    hospital: 'Children Care Medical Center',
    image: 'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=400&q=80',
  },
  {
    id: 'd4',
    name: 'Dr. Robert Chen',
    specialty: 'Orthopedic Surgeon',
    rating: '4.7',
    reviews: '86',
    experience: '11 Yrs Exp',
    fee: '$65',
    hospital: 'Metro Ortho Center',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&q=80',
  },
  {
    id: 'd5',
    name: 'Dr. Amara Patel',
    specialty: 'Gynecologist',
    rating: '4.9',
    reviews: '152',
    experience: '14 Yrs Exp',
    fee: '$55',
    hospital: 'Womens Health Clinic',
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&q=80',
  },
];

export default function SearchScreen() {
  const navigation = useNavigation();
  const { theme, isDarkMode } = useTheme();

  const [query, setQuery] = useState('');

  const filteredDoctors = ALL_DOCTORS_MOCK.filter(
    (doc) =>
      doc.name.toLowerCase().includes(query.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(query.toLowerCase()) ||
      doc.hospital.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* HEADER WITH BACK BUTTON AND SEARCH BAR */}
      <View style={[styles.searchHeaderContainer, { borderBottomColor: isDarkMode ? '#222' : '#F0F0F0' }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={22} color={theme.text || '#121212'} />
        </TouchableOpacity>

        <View style={[styles.searchBarInputContainer, { backgroundColor: isDarkMode ? '#222' : '#F5F7FA' }]}>
          <Feather name="search" size={18} color="#FF3D00" />
          <TextInput
            style={[styles.searchInput, { color: theme.text || '#121212' }]}
            placeholder="Search doctors, specialties, clinics..."
            placeholderTextColor="#999"
            value={query}
            onChangeText={setQuery}
            autoFocus={true}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <Feather name="x" size={16} color="#777" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentScroll} keyboardShouldPersistTaps="handled">
        {/* SUGGESTIONS & POPULAR SEARCHES (when query is empty) */}
        {query.length === 0 ? (
          <View style={styles.suggestionsContainer}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Popular Searches</Text>
            <View style={styles.tagsContainer}>
              {SEARCH_SUGGESTIONS.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.tagItem, { backgroundColor: isDarkMode ? '#222' : '#F0F4F8' }]}
                  onPress={() => setQuery(item)}
                  activeOpacity={0.7}
                >
                  <Feather name="trending-up" size={12} color="#FF3D00" style={{ marginRight: 6 }} />
                  <Text style={[styles.tagText, { color: theme.text }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.popularSpecialtiesWrap}>
              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24, marginBottom: 12 }]}>
                Explore Specialties
              </Text>
              <View style={styles.specialtyGrid}>
                {[
                  { name: 'Cardiology', icon: 'heart-pulse', color: '#E74C3C' },
                  { name: 'Dermatology', icon: 'face-woman-outline', color: '#E67E22' },
                  { name: 'Pediatrics', icon: 'baby-face-outline', color: '#F39C12' },
                  { name: 'Orthopedics', icon: 'bone', color: '#34495E' },
                ].map((spec, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.specialtyCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#F9FBFD' }]}
                    onPress={() => setQuery(spec.name)}
                  >
                    <MaterialCommunityIcons name={spec.icon} size={24} color={spec.color} />
                    <Text style={[styles.specialtyName, { color: theme.text }]}>{spec.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ) : (
          /* SEARCH RESULTS LIST */
          <View style={styles.resultsContainer}>
            <Text style={[styles.resultsHeader, { color: theme.textSecondary || '#666' }]}>
              Found {filteredDoctors.length} result{filteredDoctors.length !== 1 ? 's' : ''} for "{query}"
            </Text>

            {filteredDoctors.map((doc) => (
              <TouchableOpacity
                key={doc.id}
                style={[styles.doctorCard, { borderColor: isDarkMode ? '#333' : '#F0F0F0' }]}
                onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
                activeOpacity={0.85}
              >
                <Image source={{ uri: doc.image }} style={styles.doctorAvatar} />

                <View style={styles.doctorInfo}>
                  <Text style={[styles.doctorName, { color: theme.text }]}>{doc.name}</Text>
                  <Text style={styles.doctorSpecialty}>{doc.specialty}</Text>

                  <View style={styles.doctorMetaRow}>
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={12} color="#FFC107" />
                      <Text style={styles.ratingText}>{doc.rating} ({doc.reviews})</Text>
                    </View>
                    <Text style={styles.dotSeparator}>•</Text>
                    <Text style={styles.expText}>{doc.experience}</Text>
                  </View>

                  <Text style={styles.hospitalText} numberOfLines={1}>{doc.hospital}</Text>
                </View>

                <View style={styles.doctorRightCol}>
                  <Text style={styles.feeText}>{doc.fee}</Text>
                  <TouchableOpacity
                    style={styles.bookBtn}
                    onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
                  >
                    <Text style={styles.bookBtnText}>Book</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}

            {filteredDoctors.length === 0 && (
              <View style={styles.emptyContainer}>
                <Feather name="search" size={48} color="#CCC" />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No Doctors Found</Text>
                <Text style={styles.emptySub}>Try searching for another specialty or doctor name.</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchHeaderContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBarInputContainer: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  contentScroll: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  suggestionsContainer: {
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
  },
  popularSpecialtiesWrap: {
    marginTop: 12,
  },
  specialtyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  specialtyCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  specialtyName: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsContainer: {
    paddingTop: 4,
  },
  resultsHeader: {
    fontSize: 13,
    marginBottom: 14,
  },
  doctorCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: '700',
  },
  doctorSpecialty: {
    fontSize: 12,
    color: '#FF3D00',
    fontWeight: '600',
    marginTop: 2,
  },
  doctorMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555',
  },
  dotSeparator: {
    color: '#CCC',
  },
  expText: {
    fontSize: 11,
    color: '#777',
  },
  hospitalText: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  doctorRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 64,
  },
  feeText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FF3D00',
  },
  bookBtn: {
    backgroundColor: '#FF3D00',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
  },
  bookBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    textAlign: 'center',
  },
});
