import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { supabase, AuthStore } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';

export default function AddressesScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [defaultCoords, setDefaultCoords] = useState({ lat: null, lng: null });

  useFocusEffect(
    useCallback(() => {
      fetchAddresses();
    }, [])
  );

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const userId = AuthStore.getItem('user_id');
      if (!userId) throw new Error('User not found');

      // Fetch user's data from app_users
      const { data: userData, error: userError } = await supabase
        .from('app_users')
        .select('latitude, longitude, saved_addresses')
        .eq('id', userId)
        .single();
      
      if (userError) throw userError;
      
      if (userData) {
        setDefaultCoords({ lat: userData.latitude, lng: userData.longitude });
        const saved = Array.isArray(userData.saved_addresses) ? userData.saved_addresses : [];
        setAddresses(saved);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (item) => {
    try {
      const userId = AuthStore.getItem('user_id');
      if (!userId) throw new Error('User not found');

      const { error } = await supabase
        .from('app_users')
        .update({
          latitude: item.latitude,
          longitude: item.longitude
        })
        .eq('id', userId);

      if (error) throw error;

      setDefaultCoords({ lat: item.latitude, lng: item.longitude });
      Alert.alert('Success', 'Default location updated!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not update default location');
    }
  };

  const renderItem = ({ item }) => {
    // Determine if this item is the default by comparing coordinates
    const epsilon = 0.000001;
    const isDefault = defaultCoords.lat !== null && defaultCoords.lng !== null &&
      Math.abs(item.latitude - defaultCoords.lat) < epsilon &&
      Math.abs(item.longitude - defaultCoords.lng) < epsilon;

    return (
      <TouchableOpacity 
        style={[styles.addressCard, isDefault && styles.addressCardDefault]} 
        activeOpacity={0.7}
        onPress={() => handleSetDefault(item)}
      >
        <View style={styles.iconWrapper}>
          <MaterialIcons name="location-on" size={24} color={isDefault ? theme.primary : theme.textSecondary} />
        </View>
        <View style={styles.addressInfo}>
          <Text style={styles.addressText} numberOfLines={2}>{item.address_text}</Text>
          <Text style={styles.coordinatesText}>
            Lat: {item.latitude?.toFixed(4)}, Lng: {item.longitude?.toFixed(4)}
          </Text>
        </View>
        {isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultBadgeText}>Default</Text>
          </View>
        )}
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
        <Text style={styles.headerTitle}>My Addresses</Text>
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={() => navigation.navigate('Location')}
        >
          <Feather name="plus" size={24} color={theme.icon} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : addresses.length === 0 ? (
        <View style={styles.centerContainer}>
          <Feather name="map-pin" size={60} color={theme.border} style={{ marginBottom: 16 }} />
          <Text style={styles.emptyText}>No addresses found</Text>
          <Text style={styles.emptySubtext}>Add a new location using the + button above.</Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    width: 50,
    height: 50,
    borderRadius: 25,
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  addressCardDefault: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
  iconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.iconBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  addressInfo: {
    flex: 1,
  },
  addressText: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.text,
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: 12,
    fontWeight: '400',
    color: theme.textSecondary,
  },
  defaultBadge: {
    backgroundColor: theme.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.primaryText,
  },
});
