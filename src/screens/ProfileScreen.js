import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Switch, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { supabase, AuthStore } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState('Rohan');
  const [lastName, setLastName] = useState('Gupta');
  const [phone, setPhone] = useState('+91 98765 43210');

  useEffect(() => {
    if (isFocused) {
      fetchProfile();
    }
  }, [isFocused]);

  const fetchProfile = async () => {
    try {
      await AuthStore.init();
      const storedName = AuthStore.getItem('user_name') || 'Rohan Gupta';
      const storedPhone = AuthStore.getItem('user_phone') || '+91 98765 43210';

      const parts = storedName.trim().split(' ');
      setFirstName(parts[0] || 'Rohan');
      setLastName(parts.slice(1).join(' ') || 'Gupta');
      setPhone(storedPhone);

      const userId = AuthStore.getItem('user_id');
      if (userId) {
        const { data } = await supabase
          .from('app_users')
          .select('*')
          .eq('id', userId)
          .single();

        if (data && (data.first_name || data.name)) {
          setFirstName(data.first_name || data.name || parts[0]);
          setLastName(data.last_name || parts.slice(1).join(' '));
          if (data.phone) setPhone(data.phone);
        }
      }
    } catch (error) {
      console.log('Error fetching profile', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive', onPress: () => {
          AuthStore.removeItem('user_id');
          navigation.reset({
            index: 0,
            routes: [{ name: 'Welcome' }],
          });
        }
      },
    ]);
  };

  if (loading && !firstName) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={theme.icon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="share-2" size={20} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.userInfoRow}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{firstName ? firstName.charAt(0) : 'U'}</Text>
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{firstName} {lastName}</Text>
              <Text style={styles.userPhone}>{phone}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Feather name="edit" size={18} color={theme.icon} />
          </TouchableOpacity>
        </View>

        {/* Settings Card */}
        <View style={styles.menuCard}>
          <MenuItem
            icon="gift"
            label="Refer and Earn"
            onPress={() => navigation.navigate('ReferAndEarn')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="credit-card"
            label="Wallet"
            onPress={() => navigation.navigate('Wallet')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="calendar"
            label="My Bookings"
            onPress={() => navigation.navigate('Bookings')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="bell"
            label="Notifications"
            onPress={() => navigation.navigate('Notification')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="heart"
            label="Favourite Doctors"
            onPress={() => navigation.navigate('FavouriteDoctor')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="map-pin"
            label="Addresses"
            onPress={() => navigation.navigate('Addresses')}
            theme={theme}
            styles={styles}
          />
          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIconContainer}>
                <Feather name="sun" size={20} color={theme.icon} />
              </View>
              <Text style={styles.menuLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.switchTrack, true: theme.accent }}
              thumbColor={theme.switchThumb}
            />
          </View>
        </View>

        {/* Actions Card */}
        <View style={styles.menuCard}>
          <MenuItem
            icon="file-text"
            label="Terms & Conditions"
            onPress={() => Linking.openURL('https://www.benzoe.in')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="shield"
            label="Privacy Policy"
            onPress={() => Linking.openURL('https://www.benzoe.in')}
            theme={theme}
            styles={styles}
          />
          <MenuItem
            icon="help-circle"
            label="Helps & Supports"
            onPress={() => { }}
            theme={theme}
            styles={styles}
          />
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout} activeOpacity={0.7}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIconContainer}>
                <Feather name="log-out" size={20} color={theme.danger} />
              </View>
              <Text style={[styles.menuLabel, { color: theme.danger }]}>Logout</Text>
            </View>
            <Feather name="chevrons-right" size={20} color={theme.icon} />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const MenuItem = ({ icon, label, onPress, theme, styles }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.menuItemLeft}>
      <View style={styles.menuIconContainer}>
        <Feather name={icon} size={20} color={theme.icon} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
    </View>
    <Feather name="chevrons-right" size={20} color={theme.icon} />
  </TouchableOpacity>
);

const makeStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: theme.background,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: theme.text,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  userCard: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.primaryText,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: theme.text,
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textTertiary,
  },
  editButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  menuCard: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
});
