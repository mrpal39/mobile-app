/**
 * Biometric Authentication
 * Platform-specific biometric authentication (Face ID, Touch ID, Fingerprint)
 */

import ReactNativeBiometrics from 'react-native-biometrics';
import { Platform } from 'react-native';
import { SecureStorage } from '../storage/SecureStorage';
import { STORAGE_KEYS } from '../../config/constants';

export class BiometricAuth {
  private rnBiometrics: ReactNativeBiometrics | null = null;

  /**
   * Lazy initialization of ReactNativeBiometrics
   * This prevents native module calls before CatalystInstance is ready
   */
  private getInstance(): ReactNativeBiometrics {
    if (!this.rnBiometrics) {
      this.rnBiometrics = new ReactNativeBiometrics({
        allowDeviceCredentials: true, // Allow PIN/Password fallback
      });
    }
    return this.rnBiometrics;
  }

  /**
   * Check if biometric authentication is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const instance = this.getInstance();
      const { available, biometryType } = await instance.isSensorAvailable();
      return available;
    } catch (error) {
      console.error('[BiometricAuth] Failed to check availability:', error);
      return false;
    }
  }

  /**
   * Get biometric type
   */
  async getBiometryType(): Promise<string | null> {
    try {
      const instance = this.getInstance();
      const { available, biometryType } = await instance.isSensorAvailable();
      if (available) {
        return biometryType || null;
      }
      return null;
    } catch (error) {
      console.error('[BiometricAuth] Failed to get biometry type:', error);
      return null;
    }
  }

  /**
   * Check if biometric is enabled for the app
   */
  async isEnabled(): Promise<boolean> {
    try {
      const enabled = await SecureStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
      return enabled === 'true';
    } catch (error) {
      return false;
    }
  }

  /**
   * Enable biometric authentication
   */
  async enable(): Promise<boolean> {
    try {
      const instance = this.getInstance();
      // Create biometric key pair
      const { success, publicKey } = await instance.createKeys();

      if (success && publicKey) {
        // Store public key and enable flag
        await SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
        await SecureStorage.setItem('biometric_public_key', publicKey);
        return true;
      }

      return false;
    } catch (error) {
      console.error('[BiometricAuth] Failed to enable:', error);
      return false;
    }
  }

  /**
   * Disable biometric authentication
   */
  async disable(): Promise<void> {
    try {
      await SecureStorage.removeItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
      await SecureStorage.removeItem('biometric_public_key');
      if (this.rnBiometrics) {
        await this.rnBiometrics.deleteKeys();
      }
    } catch (error) {
      console.error('[BiometricAuth] Failed to disable:', error);
    }
  }

  /**
   * Authenticate with biometric
   */
  async authenticate(promptMessage: string = 'Authenticate to continue'): Promise<boolean> {
    try {
      const instance = this.getInstance();
      const { success } = await instance.simplePrompt({
        promptMessage,
        cancelButtonText: 'Cancel',
      });

      return success;
    } catch (error) {
      console.error('[BiometricAuth] Authentication failed:', error);
      return false;
    }
  }

  /**
   * Create signature with biometric (for secure operations)
   */
  async createSignature(payload: string): Promise<string | null> {
    try {
      const instance = this.getInstance();
      const { success, signature } = await instance.createSignature({
        promptMessage: 'Sign in to continue',
        payload,
      });

      if (success && signature) {
        return signature;
      }

      return null;
    } catch (error) {
      console.error('[BiometricAuth] Signature creation failed:', error);
      return null;
    }
  }

  /**
   * Get human-readable biometric type name
   */
  getBiometricTypeName(type: string | null): string {
    if (!type) return 'Biometric';

    switch (type) {
      case 'FaceID':
        return 'Face ID';
      case 'TouchID':
        return 'Touch ID';
      case 'Biometrics':
        return Platform.OS === 'ios' ? 'Face ID or Touch ID' : 'Fingerprint';
      default:
        return 'Biometric';
    }
  }
}

/**
 * Singleton instance with lazy initialization
 * The instance is created lazily to prevent early native module calls
 */
let biometricAuthInstance: BiometricAuth | null = null;

export const getBiometricAuth = (): BiometricAuth => {
  if (!biometricAuthInstance) {
    biometricAuthInstance = new BiometricAuth();
  }
  return biometricAuthInstance;
};

// Export for backward compatibility (but prefer getBiometricAuth)
export const biometricAuth = getBiometricAuth();

