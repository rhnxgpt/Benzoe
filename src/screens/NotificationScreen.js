import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function NotificationScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const [activeFilter, setActiveFilter] = useState('All');

  const notifications = [];

  const filteredNotifications = notifications.filter((item) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Live Queue') return item.type === 'queue';
    if (activeFilter === 'Offers') return item.type === 'offer';
    if (activeFilter === 'Medical') return item.type === 'medical';
    return true;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Notifications
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* FILTER CHIPS */}
      <View style={[styles.filterRow, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        {['All', 'Live Queue', 'Offers', 'Medical'].map((chip) => {
          const isActive = activeFilter === chip;
          return (
            <TouchableOpacity
              key={chip}
              style={[styles.filterChip, isActive && styles.activeFilterChip]}
              onPress={() => setActiveFilter(chip)}
            >
              <Text style={[styles.filterChipText, isActive && styles.activeFilterChipText]}>
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {filteredNotifications.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
            <View style={styles.emptyIconCircle}>
              <Feather name="bell-off" size={32} color="#999999" />
            </View>
            <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              No Notifications Yet
            </Text>
            <Text style={styles.emptySub}>
              Important updates about your live doctor queues, wallet cashbacks, and digital prescriptions will appear here.
            </Text>
          </View>
        ) : (
          filteredNotifications.map((item) => (
            <View key={item.id} style={[styles.notificationItem, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
              <Text>{item.title}</Text>
            </View>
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FAFAFA',
  },
  activeFilterChip: {
    backgroundColor: '#FF3D00',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
  },
  activeFilterChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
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
