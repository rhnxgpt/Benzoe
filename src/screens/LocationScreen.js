import React, { useState, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { supabase, AuthStore } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { BlurView } from 'expo-blur';


const { width, height } = Dimensions.get('window');

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#757575" }] },
  { "featureType": "administrative.country", "elementType": "labels.text.fill", "stylers": [{ "color": "#9e9e9e" }] },
  { "featureType": "administrative.land_parcel", "stylers": [{ "visibility": "off" }] },
  { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#bdbdbd" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "poi.park", "elementType": "geometry", "stylers": [{ "color": "#181818" }] },
  { "featureType": "poi.park", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "featureType": "poi.park", "elementType": "labels.text.stroke", "stylers": [{ "color": "#1b1b1b" }] },
  { "featureType": "road", "elementType": "geometry.fill", "stylers": [{ "color": "#2c2c2c" }] },
  { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#8a8a8a" }] },
  { "featureType": "road.arterial", "elementType": "geometry", "stylers": [{ "color": "#373737" }] },
  { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#3c3c3c" }] },
  { "featureType": "road.highway.controlled_access", "elementType": "geometry", "stylers": [{ "color": "#4e4e4e" }] },
  { "featureType": "road.local", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
  { "featureType": "transit", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#0f2027" }] },
  { "featureType": "water", "elementType": "labels.text.fill", "stylers": [{ "color": "#3d3d3d" }] }
];

export default function LocationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme, insets), [theme, insets]);

  const { isFirstTime = false } = route.params || {};

  const mapRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [fetchedAddress, setFetchedAddress] = useState(null);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Initial region (zoomed out or default)
  const initialRegion = {
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  const handleGetLocation = async () => {
    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setLoading(false);
        Alert.alert('Permission Denied', 'Please enable location permissions in settings.');
        return;
      }

      let location = null;
      try {
        location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      } catch (locErr) {
        console.warn('getCurrentPositionAsync failed, checking last known position:', locErr);
        location = await Location.getLastKnownPositionAsync();
        if (!location) {
          throw locErr;
        }
      }

      const { latitude, longitude } = location.coords;
      setCurrentCoords({ latitude, longitude });

      // Animate map to location
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }, 1000);
      }

      // Reverse geocode
      let geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      let addressText = 'Unknown Location';

      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const parts = [place.name, place.street, place.city, place.region, place.country].filter(Boolean);
        addressText = parts.join(', ');
      } else {
        addressText = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
      }

      setFetchedAddress(addressText);
    } catch (error) {
      console.warn('Location fetch failed:', error);
      const errorMsg = error.message || '';
      const isSimulatorOrNone = errorMsg.includes('kCLErrorDomain') || errorMsg.includes('location') || errorMsg.includes('Position');
      
      if (isSimulatorOrNone) {
        Alert.alert(
          'Location Fetch Failed',
          'Could not obtain current location.\n\nTip: If you are using the iOS Simulator, please select a simulated location via the Simulator menu:\nFeatures -> Location (e.g., choose Apple, Custom Location, or City Run).\n\nUsing default location (New Delhi) instead.',
          [{ text: 'OK' }]
        );
        
        // Fallback to default location
        const latitude = 28.6139;
        const longitude = 77.2090;
        setCurrentCoords({ latitude, longitude });
        
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }, 1000);
        }
        setFetchedAddress("Connaught Place, New Delhi, Delhi, India (Default)");
      } else {
        Alert.alert('Error', 'Could not fetch your current location.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLocation = async () => {
    if (!currentCoords || !fetchedAddress) return;

    setLoading(true);
    try {
      const userId = AuthStore.getItem('user_id');
      if (!userId) throw new Error('User session not found.');

      // Fetch existing
      const { data: userData, error: userFetchError } = await supabase
        .from('app_users')
        .select('saved_addresses')
        .eq('id', userId)
        .single();

      if (userFetchError) throw userFetchError;

      const newAddressObject = {
        id: new Date().getTime().toString(),
        latitude: currentCoords.latitude,
        longitude: currentCoords.longitude,
        address_text: fetchedAddress,
        created_at: new Date().toISOString()
      };

      const existingAddresses = Array.isArray(userData.saved_addresses) ? userData.saved_addresses : [];
      const updatedAddresses = [newAddressObject, ...existingAddresses];

      const updatePayload = { saved_addresses: updatedAddresses };
      if (isFirstTime) {
        updatePayload.latitude = currentCoords.latitude;
        updatePayload.longitude = currentCoords.longitude;
      }

      const { error: updateError } = await supabase
        .from('app_users')
        .update(updatePayload)
        .eq('id', userId);

      if (updateError) throw updateError;

      if (isFirstTime) {
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
      } else {
        navigation.goBack();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not save location to database.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSearch = () => {
    setIsSearchActive(!isSearchActive);
    if (isSearchActive) setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      {/* Full Screen Map */}
      <MapView
        ref={mapRef}
        style={{ flex: 1, width: '100%', height: '100%' }}
        provider={PROVIDER_DEFAULT}
        mapType="standard"
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={false}
        zoomEnabled={true}
        scrollEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
        userInterfaceStyle={theme.mode === 'dark' ? 'dark' : 'light'}
        customMapStyle={theme.mode === 'dark' ? darkMapStyle : []}
      >
        {currentCoords && (
          <Marker coordinate={currentCoords}>
            <View style={styles.markerCircle}>
              <View style={styles.markerInner} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Top Floating Overlay */}
      <View style={styles.topContainer} pointerEvents="box-none">
        <View style={styles.topRow} pointerEvents="box-none">
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <Feather name="chevron-left" size={24} color={theme.text} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconBtn} onPress={toggleSearch} activeOpacity={0.8}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <Feather name={isSearchActive ? "x" : "search"} size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        {isSearchActive && (
          <View style={styles.searchContainer}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search location..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        )}
      </View>

      {/* Bottom Floating Overlay */}
      <View style={styles.bottomOverlay} pointerEvents="box-none">
        {/* Current Location FAB */}
        <View style={styles.fabContainer}>
          <TouchableOpacity style={styles.fab} onPress={handleGetLocation} activeOpacity={0.8}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            {loading && !fetchedAddress ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <MaterialIcons name="my-location" size={24} color={theme.primary} />
            )}
          </TouchableOpacity>
        </View>

        {/* Address Popup (Only shows after fetching) */}
        {fetchedAddress && (
          <View style={styles.addressPopup}>
            <BlurView intensity={25} tint={theme.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <MaterialIcons name="location-on" size={24} color={theme.primary} style={styles.popupIcon} />
            <Text style={styles.addressPopupText} numberOfLines={2}>
              {fetchedAddress}
            </Text>
          </View>
        )}

        {/* Save Location Button */}
        <TouchableOpacity
          style={[styles.saveBtn, (!fetchedAddress || loading) && styles.saveBtnDisabled]}
          activeOpacity={0.8}
          onPress={handleSaveLocation}
          disabled={!fetchedAddress || loading}
        >
          {loading && fetchedAddress ? (
            <ActivityIndicator color={theme.primaryText} />
          ) : (
            <Text style={styles.saveBtnText}>Save Location</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const makeStyles = (theme, insets) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  topContainer: {
    position: 'absolute',
    top: insets.top + 10,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  iconBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  searchContainer: {
    backgroundColor: 'transparent',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 15,
    overflow: 'hidden',
  },
  searchInput: {
    fontSize: 16,
    fontWeight: '400',
    color: theme.text,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: insets.bottom + 20,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  fabContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  addressPopup: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    overflow: 'hidden',
  },
  popupIcon: {
    marginRight: 12,
  },
  addressPopupText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: theme.text,
  },
  saveBtn: {
    backgroundColor: '#351111', // Matches the dark CTA in reference
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

  },
  saveBtnDisabled: {
    backgroundColor: '#A0A0A0',

  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  markerCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(33, 150, 243, 0.3)', // Light blue halo
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2196F3', // Solid blue core
    borderColor: '#FFFFFF',
    borderWidth: 2,
  },
});
