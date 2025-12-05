/**
 * Zustand Storage Adapter for SecureStorage
 * Provides compatibility between Zustand's persist middleware and SecureStorage
 */

import { SecureStorage } from './SecureStorage';

/**
 * Storage adapter that implements Zustand's Storage interface
 * Wraps SecureStorage to work with Zustand's persist middleware
 */
export const zustandSecureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return await SecureStorage.getItem(name);
    } catch (error) {
      console.error(`[ZustandSecureStorage] Failed to get item ${name}:`, error);
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await SecureStorage.setItem(name, value);
    } catch (error) {
      console.error(`[ZustandSecureStorage] Failed to set item ${name}:`, error);
      throw error;
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await SecureStorage.removeItem(name);
    } catch (error) {
      console.error(`[ZustandSecureStorage] Failed to remove item ${name}:`, error);
    }
  },
};

