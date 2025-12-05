/**
 * Onboarding Screen
 * Shows on first app launch
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaViewWrapper } from '../../../shared/components/SafeAreaViewWrapper';

const ONBOARDING_KEY = '@onboarding_completed';

export const OnboardingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  React.useEffect(() => {
    console.log('[OnboardingScreen] Mounted and visible');
    return () => {
      console.log('[OnboardingScreen] Unmounted');
    };
  }, []);

  const handleGetStarted = async () => {
    try {
      console.log('[OnboardingScreen] Get Started pressed, saving onboarding status...');
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      console.log('[OnboardingScreen] Onboarding status saved, calling onComplete');
      onComplete();
    } catch (error) {
      console.error('[OnboardingScreen] Failed to save onboarding status:', error);
      onComplete(); // Continue anyway
    }
  };

  return (
    <SafeAreaViewWrapper style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to{'\n'}Attendance App</Text>
        <Text style={styles.subtitle}>
          Track your attendance, manage your schedule, and stay connected with your team.
        </Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>Easy check-in/check-out</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>Real-time attendance tracking</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>Team communication</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </SafeAreaViewWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 48,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  features: {
    width: '100%',
    alignItems: 'flex-start',
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  featureIcon: {
    fontSize: 24,
    color: '#007AFF',
    marginRight: 12,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: 16,
    color: '#333333',
  },
  button: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

// Helper function to check if onboarding has been completed
export const hasCompletedOnboarding = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    const completed = value === 'true';
    console.log('[OnboardingScreen] hasCompletedOnboarding check:', { value, completed });
    return completed;
  } catch (error) {
    console.error('[OnboardingScreen] Failed to check onboarding status:', error);
    return false;
  }
};

// Helper function to reset onboarding (for testing/debugging)
export const resetOnboarding = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(ONBOARDING_KEY);
    console.log('[OnboardingScreen] Onboarding reset successfully');
  } catch (error) {
    console.error('[OnboardingScreen] Failed to reset onboarding:', error);
  }
};

