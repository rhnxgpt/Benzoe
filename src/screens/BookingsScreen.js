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
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useBooking } from '../context/BookingContext';

export default function BookingsScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const { allBookings = [] } = useBooking();
  const [activeTab, setActiveTab] = useState('Upcoming');

  const activeUpcomingBookings = allBookings.filter((b) => b.status === 'Active');
  const completedBookings = allBookings.filter((b) => b.status === 'Completed');
  const prescriptionsList = [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          My Bookings
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Search')}>
          <Feather name="search" size={20} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
      </View>

      {/* TABS HEADER */}
      <View style={[styles.tabsRow, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        {['Upcoming', 'Completed', 'Prescriptions'].map((tab) => {
          const isActive = activeTab === tab;
          let count = 0;
          if (tab === 'Upcoming') count = activeUpcomingBookings.length;
          if (tab === 'Completed') count = completedBookings.length;
          if (tab === 'Prescriptions') count = prescriptionsList.length;

          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tabItem, isActive && styles.activeTabItem]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {tab} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* UPCOMING TAB */}
        {activeTab === 'Upcoming' && (
          <View style={styles.cardsList}>
            {activeUpcomingBookings.length === 0 ? (
              <View style={[styles.emptyContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
                <View style={styles.emptyIconCircle}>
                  <Feather name="calendar" size={32} color="#999999" />
                </View>
                <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  No Bookings Yet
                </Text>
                <Text style={styles.emptySub}>
                  You haven't joined any doctor queue yet. Explore departments and book a queue position to track it live here.
                </Text>
              </View>
            ) : (
              activeUpcomingBookings.map((item) => {
                const doc = item.doctor || {};
                return (
                  <View key={item.id} style={[styles.bookingItem, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
                    <View style={styles.queueHeaderRow}>
                      <View style={styles.queueBadgeRow}>
                        <View style={styles.pulsingDot} />
                        <Text style={styles.queueStatusText}>{item.patientsAhead || 2} Patients Ahead</Text>
                      </View>
                      <Text style={styles.queueNoText}>Queue {item.queueNo || '#14'}</Text>
                    </View>

                    <View style={styles.docInfoRow}>
                      <Image
                        source={doc.gender === 'female' ? require('../../assets/female-doc.png') : require('../../assets/male-doc.png')}
                        style={styles.doctorAvatar}
                        resizeMode="contain"
                      />
                      <View style={styles.docDetails}>
                        <Text style={[styles.docName, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                          {doc.name || 'Dr. Rajesh Sharma'}
                        </Text>
                        <Text style={styles.docSpec}>{doc.specialty || 'Cardiology'} • {doc.hospital || 'Manipal Hospital'}</Text>
                        <Text style={styles.timeText}>{item.date || 'Today, 04:30 PM'}</Text>
                      </View>
                    </View>

                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => navigation.navigate('Queue', { queueType: 'Live Queue Pass', booking: item })}
                        activeOpacity={0.85}
                      >
                        <Feather name="activity" size={15} color="#FFF" />
                        <Text style={styles.primaryBtnText}>Track Live Queue</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.secondaryBtn, { backgroundColor: isDarkMode ? '#2A2A2A' : '#FFFFFF' }]}
                        onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.secondaryBtnText, { color: isDarkMode ? '#FFF' : '#121212' }]}>Doctor Info</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* COMPLETED TAB */}
        {activeTab === 'Completed' && (
          <View style={styles.cardsList}>
            {completedBookings.length === 0 ? (
              <View style={[styles.emptyContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
                <View style={styles.emptyIconCircle}>
                  <Feather name="check-circle" size={32} color="#999999" />
                </View>
                <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  No Completed Bookings
                </Text>
                <Text style={styles.emptySub}>
                  Your finished doctor visits and consultations will appear here once completed.
                </Text>
              </View>
            ) : (
              completedBookings.map((item) => (
                <View key={item.id} style={[styles.bookingItem, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
                  <Text style={styles.completedBadgeText}>Completed Visit</Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* PRESCRIPTIONS TAB */}
        {activeTab === 'Prescriptions' && (
          <View style={styles.cardsList}>
            {prescriptionsList.length === 0 ? (
              <View style={[styles.emptyContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
                <View style={styles.emptyIconCircle}>
                  <MaterialCommunityIcons name="file-document-outline" size={32} color="#999999" />
                </View>
                <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                  No Prescriptions Yet
                </Text>
                <Text style={styles.emptySub}>
                  Digital prescriptions issued by doctors will automatically be saved in this section.
                </Text>
              </View>
            ) : null}
          </View>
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
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabItem: {
    borderBottomColor: '#FF3D00',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#777777',
  },
  activeTabText: {
    color: '#FF3D00',
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  cardsList: {
    gap: 16,
  },
  bookingItem: {
    padding: 16,
    borderRadius: 18,
  },
  queueHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  queueBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3D00',
  },
  queueStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3D00',
  },
  queueNoText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#121212',
  },
  docInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  doctorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
  },
  docDetails: {
    flex: 1,
  },
  docName: {
    fontSize: 15,
    fontWeight: '700',
  },
  docSpec: {
    fontSize: 12,
    color: '#FF3D00',
    fontWeight: '500',
    marginTop: 2,
  },
  timeText: {
    fontSize: 11.5,
    color: '#777777',
    fontWeight: '500',
    marginTop: 3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    height: 42,
    backgroundColor: '#FF3D00',
    borderRadius: 21,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryBtn: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16A085',
  },
  emptyContainer: {
    paddingVertical: 40,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12.5,
    color: '#777777',
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
});
