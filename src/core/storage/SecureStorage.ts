/**
 * Secure Storage Implementation
 * Platform-specific secure storage for sensitive data (tokens, credentials)
 * 
 * iOS: Keychain Services
 * Android: EncryptedSharedPreferences
 */

import * as Keychain from 'react-native-keychain';
import EncryptedStorage from 'react-native-encrypted-storage';
import { Platform } from 'react-native';

export class SecureStorage {
  private static readonly SERVICE_NAME = 'com.attendance.app';

  /**
   * Get service name for a specific key (iOS only)
   * Uses unique service per key to enable individual key removal
   */
  private static getServiceName(key: string): string {
    if (Platform.OS === 'ios') {
      return `${this.SERVICE_NAME}.${key}`;
    }
    return this.SERVICE_NAME;
  }

  /**
   * Store a value securely
   * iOS: Uses Keychain with unique service per key to enable individual removal
   * Android: Uses EncryptedSharedPreferences
   */
  static async setItem(key: string, value: string): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // Use unique service per key to allow individual key removal
        await Keychain.setGenericPassword(key, value, {
          service: this.getServiceName(key),
          accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        });
      } else {
        await EncryptedStorage.setItem(key, value);
      }
    } catch (error) {
      console.error(`[SecureStorage] Failed to set item ${key}:`, error);
      throw new Error(`Failed to store ${key} securely`);
    }
  }

  /**
   * Retrieve a value securely
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'ios') {
        const credentials = await Keychain.getGenericPassword({
          service: this.getServiceName(key),
        });
        if (credentials) {
          return credentials.password;
        }
        return null;
      } else {
        const value = await EncryptedStorage.getItem(key);
        return value || null;
      }
    } catch (error) {
      console.error(`[SecureStorage] Failed to get item ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove a value
   * iOS: Removes specific key using unique service name
   * Android: Removes key from EncryptedSharedPreferences
   */
  static async removeItem(key: string): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // Remove specific credential using its unique service name
        await Keychain.resetGenericPassword({
          service: this.getServiceName(key),
        });
      } else {
        await EncryptedStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`[SecureStorage] Failed to remove item ${key}:`, error);
    }
  }

  /**
   * Clear all stored values
   * Note: On iOS, this only clears items stored with the base service name.
   * Items stored with unique service names need to be cleared individually.
   * For a complete clear, we'd need to maintain a registry of all keys.
   */
  static async clear(): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // Note: This only clears items with the base service name
        // Individual keys with unique services won't be cleared
        // For production, consider maintaining a key registry
        await Keychain.resetGenericPassword({
          service: this.SERVICE_NAME,
        });
        // Also try to clear common keys individually
        const commonKeys = [
          'attendance_access_token',
          'attendance_refresh_token',
          'attendance_token_meta',
          'attendance_user_data',
          'attendance_tenant_data',
        ];
        for (const key of commonKeys) {
          try {
            await Keychain.resetGenericPassword({
              service: this.getServiceName(key),
            });
          } catch {
            // Ignore errors for individual key removal
          }
        }
      } else {
        await EncryptedStorage.clear();
      }
    } catch (error) {
      console.error('[SecureStorage] Failed to clear storage:', error);
    }
  }

  /**
   * Store an object (JSON stringified)
   */
  static async setObject<T>(key: string, value: T): Promise<void> {
    const jsonString = JSON.stringify(value);
    await this.setItem(key, jsonString);
  }

  /**
   * Retrieve an object (JSON parsed)
   */
  static async getObject<T>(key: string): Promise<T | null> {
    const jsonString = await this.getItem(key);
    if (!jsonString) return null;

    try {
      return JSON.parse(jsonString) as T;
    } catch (error) {
      console.error(`[SecureStorage] Failed to parse object ${key}:`, error);
      return null;
    }
  }
}

