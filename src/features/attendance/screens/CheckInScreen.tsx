/**
 * Check In Screen
 * Screen for checking in/out with location and photo capture
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import { launchImageLibrary, launchCamera, ImagePickerResponse } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS, Permission } from 'react-native-permissions';
import { useAttendanceStore } from '../../../store/attendanceStore';
import { apiClient } from '../../../core/api/ApiClient';
import { API_CONFIG } from '../../../config/constants';
import { useAuthStore } from '../../../store/authStore';

interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export const CheckInScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { isCheckedIn } = useAttendanceStore();
  const { user } = useAuthStore();
  const [location, setLocation] = useState<Location | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  /**
   * Request location permission
   */
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const locationPermission: Permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      }) as Permission;

      const result = await check(locationPermission);
      
      if (result === RESULTS.GRANTED) {
        return true;
      }

      if (result === RESULTS.DENIED) {
        const requestResult = await request(locationPermission);
        return requestResult === RESULTS.GRANTED;
      }

      if (result === RESULTS.BLOCKED) {
        Alert.alert(
          'Location Permission Required',
          'Please enable location permission in Settings to use this feature.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => {} }, // Could open settings here
          ]
        );
        return false;
      }

      return false;
    } catch (error) {
      console.error('[CheckInScreen] Permission check error:', error);
      return false;
    }
  };

  /**
   * Request camera permission
   */
  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const cameraPermission: Permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA,
      }) as Permission;

      const result = await check(cameraPermission);
      
      if (result === RESULTS.GRANTED) {
        return true;
      }

      if (result === RESULTS.DENIED) {
        const requestResult = await request(cameraPermission);
        return requestResult === RESULTS.GRANTED;
      }

      if (result === RESULTS.BLOCKED) {
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera permission in Settings to take photos.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return false;
    } catch (error) {
      console.error('[CheckInScreen] Camera permission check error:', error);
      return false;
    }
  };

  const getCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      // Request location permission first
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        Alert.alert(
          'Location Permission',
          'Location permission is required for accurate check-in. You can still check in without location.',
          [{ text: 'OK' }]
        );
        setIsGettingLocation(false);
        return;
      }

      const position = await new Promise<Geolocation.GeoPosition>((resolve, reject) => {
        Geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          }
        );
      });

      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy || undefined,
      });
    } catch (error) {
      console.error('[CheckInScreen] Location error:', error);
      Alert.alert(
        'Location Error',
        'Failed to get your location. You can still check in without location.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleTakePhoto = () => {
    Alert.alert(
      'Select Photo',
      'Choose an option',
      [
        { text: 'Camera', onPress: openCamera },
        { text: 'Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: true,
      },
      (response: ImagePickerResponse) => {
        if (response.assets && response.assets[0]) {
          setPhoto(response.assets[0].uri || null);
        } else if (response.errorCode) {
          Alert.alert('Camera Error', 'Failed to take photo. Please try again.');
        }
      }
    );
  };

  const openGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: true,
      },
      (response: ImagePickerResponse) => {
        if (response.assets && response.assets[0]) {
          setPhoto(response.assets[0].uri || null);
        }
      }
    );
  };

  const handleCheckIn = async () => {
    if (isCheckedIn) {
      // Check out
      await handleCheckOut();
      return;
    }

    setIsLoading(true);
    try {
      const payload: any = {};
      
      if (location) {
        payload.location = location;
      }

      if (photo) {
        // In a real app, you'd upload the photo first and get a URL
        // For now, we'll just send the base64 or URI
        payload.photo = photo;
      }

      const response = await apiClient.post(
        API_CONFIG.ENDPOINTS.ATTENDANCE.CLOCK_IN,
        payload
      );

      if (response.success && response.data) {
        useAttendanceStore.getState().setCurrentRecord(response.data);
        Alert.alert('Success', 'Checked in successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        throw new Error(response.message || 'Check-in failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    try {
      const payload: any = {};
      
      if (location) {
        payload.location = location;
      }

      const response = await apiClient.post(
        API_CONFIG.ENDPOINTS.ATTENDANCE.CLOCK_OUT,
        payload
      );

      if (response.success && response.data) {
        useAttendanceStore.getState().setCurrentRecord(response.data);
        Alert.alert('Success', 'Checked out successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        throw new Error(response.message || 'Check-out failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check out');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isCheckedIn ? 'Check Out' : 'Check In'}
        </Text>
        <Text style={styles.subtitle}>
          {isCheckedIn
            ? 'Complete your work day'
            : 'Start your work day'}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          {isGettingLocation ? (
            <View style={styles.locationLoading}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.locationText}>Getting location...</Text>
            </View>
          ) : location ? (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                ✓ Location captured
              </Text>
              <Text style={styles.locationCoords}>
                {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
              </Text>
            </View>
          ) : (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>Location not available</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={getCurrentLocation}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Photo Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photo (Optional)</Text>
          {photo ? (
            <View style={styles.photoContainer}>
              <Image source={{ uri: photo }} style={styles.photo} />
              <TouchableOpacity
                style={styles.changePhotoButton}
                onPress={handleTakePhoto}
              >
                <Text style={styles.changePhotoButtonText}>Change Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.photoButton}
              onPress={handleTakePhoto}
            >
              <Text style={styles.photoButtonText}>Take Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionButton,
            isLoading && styles.actionButtonDisabled,
            isCheckedIn && styles.actionButtonOut,
          ]}
          onPress={handleCheckIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.actionButtonText}>
              {isCheckedIn ? 'Check Out' : 'Check In'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  locationLoading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationInfo: {
    alignItems: 'flex-start',
  },
  locationText: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: '#8E8E93',
  },
  retryButton: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 6,
  },
  retryButtonText: {
    fontSize: 14,
    color: '#007AFF',
  },
  photoContainer: {
    alignItems: 'center',
  },
  photo: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  photoButton: {
    height: 100,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  changePhotoButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 6,
  },
  changePhotoButtonText: {
    fontSize: 14,
    color: '#007AFF',
  },
  actionButton: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  actionButtonOut: {
    backgroundColor: '#FF3B30',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
