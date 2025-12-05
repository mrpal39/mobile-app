/**
 * Biometric Setup Screen
 * Screen for enabling biometric authentication
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { biometricAuth } from '../../../core/auth/BiometricAuth';

export const BiometricSetupScreen: React.FC = () => {
  const navigation = useNavigation();
  const [biometricType, setBiometricType] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    const checkAvailability = async () => {
      const available = await biometricAuth.isAvailable();
      setIsAvailable(available);

      if (available) {
        const type = await biometricAuth.getBiometryType();
        setBiometricType(type);
      }
    };

    checkAvailability();
  }, []);

  const handleEnable = async () => {
    try {
      const success = await biometricAuth.enable();
      if (success) {
        Alert.alert(
          'Biometric Enabled',
          'Biometric authentication has been enabled successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to enable biometric authentication');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to enable biometric');
    }
  };

  if (!isAvailable) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Biometric Unavailable</Text>
        <Text style={styles.message}>
          Biometric authentication is not available on this device.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enable Biometric Authentication</Text>
      <Text style={styles.message}>
        Use {biometricAuth.getBiometricTypeName(biometricType)} to quickly sign in to your account.
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleEnable}>
        <Text style={styles.buttonText}>Enable Biometric</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.skipButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.skipButtonText}>Skip</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 32,
    textAlign: 'center',
  },
  button: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    padding: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#8E8E93',
    fontSize: 16,
  },
});

