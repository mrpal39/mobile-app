/**
 * Token Manager
 * Handles JWT token lifecycle: storage, validation, refresh, rotation
 */

import { SecureStorage } from '../storage/SecureStorage';
import { STORAGE_KEYS, TOKEN_CONFIG } from '../../config/constants';
import type { AuthTokens, TokenMeta } from '../../types';

export class TokenManager {
  private refreshHandler?: () => Promise<void>;
  private refreshTimer?: NodeJS.Timeout;

  /**
   * Store tokens securely
   */
  async persist(tokens: AuthTokens, meta?: TokenMeta): Promise<void> {
    try {
      // Store access token
      await SecureStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access);

      // Store refresh token
      await SecureStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);

      // Store token metadata if provided
      if (meta) {
        await SecureStorage.setObject(STORAGE_KEYS.TOKEN_META, meta);
      }

      // Schedule automatic refresh
      this.scheduleRefresh(tokens, meta);
    } catch (error) {
      console.error('[TokenManager] Failed to persist tokens:', error);
      throw error;
    }
  }

  /**
   * Get access token
   */
  async getAccessToken(): Promise<string | null> {
    return SecureStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  /**
   * Get refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    return SecureStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /**
   * Get token metadata
   */
  async getTokenMeta(): Promise<TokenMeta | null> {
    return SecureStorage.getObject<TokenMeta>(STORAGE_KEYS.TOKEN_META);
  }

  /**
   * Check if access token is expired or about to expire
   */
  async isAccessTokenExpired(): Promise<boolean> {
    const meta = await this.getTokenMeta();
    if (!meta?.access_expires_at) {
      // If no expiry info, assume expired for safety
      return true;
    }

    const now = Date.now();
    const safetyMargin = TOKEN_CONFIG.REFRESH_SAFETY_SECONDS * 1000;
    return now >= (meta.access_expires_at - safetyMargin);
  }

  /**
   * Check if refresh token is expired
   */
  async isRefreshTokenExpired(): Promise<boolean> {
    const meta = await this.getTokenMeta();
    if (!meta?.refresh_expires_at) {
      return false; // Assume valid if no expiry info
    }

    return Date.now() >= meta.refresh_expires_at;
  }

  /**
   * Validate token structure (basic JWT validation)
   */
  private validateTokenStructure(token: string): boolean {
    const parts = token.split('.');
    return parts.length === 3; // JWT has 3 parts: header.payload.signature
  }

  /**
   * Decode JWT payload (without verification)
   * Uses atob() for React Native compatibility (Buffer is not available)
   */
  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = parts[1];
      // Use atob() for React Native (Buffer is Node.js only)
      // Add padding if needed for base64 decoding
      let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const pad = base64.length % 4;
      if (pad) {
        base64 += new Array(5 - pad).join('=');
      }
      const decoded = atob(base64);
      return JSON.parse(decoded);
    } catch (error) {
      console.error('[TokenManager] Failed to decode token:', error);
      return null;
    }
  }

  /**
   * Get token expiry from JWT payload
   */
  getTokenExpiry(token: string): number | null {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return null;
    }

    // JWT exp is in seconds, convert to milliseconds
    return decoded.exp * 1000;
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleRefresh(tokens: AuthTokens, meta?: TokenMeta): void {
    // Clear existing timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    // Calculate refresh time
    const expiryTime = meta?.access_expires_at || 
                      (tokens.expires_at ? tokens.expires_at : 
                       (tokens.expires_in ? Date.now() + tokens.expires_in * 1000 : null));

    if (!expiryTime) {
      console.warn('[TokenManager] Cannot schedule refresh: no expiry time');
      return;
    }

    const now = Date.now();
    const safetyMargin = TOKEN_CONFIG.REFRESH_SAFETY_SECONDS * 1000;
    const refreshTime = expiryTime - safetyMargin - now;

    if (refreshTime <= 0) {
      // Token already expired or about to expire, refresh immediately
      this.refreshHandler?.();
      return;
    }

    // Schedule refresh
    this.refreshTimer = setTimeout(() => {
      this.refreshHandler?.();
    }, refreshTime);

    console.log(`[TokenManager] Scheduled refresh in ${Math.round(refreshTime / 1000)}s`);
  }

  /**
   * Set refresh handler
   */
  setRefreshHandler(handler: () => Promise<void>): void {
    this.refreshHandler = handler;
  }

  /**
   * Clear all tokens
   */
  async clear(): Promise<void> {
    try {
      // Clear timers
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = undefined;
      }

      // Clear refresh handler
      this.refreshHandler = undefined;

      // Clear storage
      await SecureStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      await SecureStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      await SecureStorage.removeItem(STORAGE_KEYS.TOKEN_META);
    } catch (error) {
      console.error('[TokenManager] Failed to clear tokens:', error);
    }
  }

  /**
   * Get all tokens
   */
  async getTokens(): Promise<AuthTokens | null> {
    const access = await this.getAccessToken();
    const refresh = await this.getRefreshToken();

    if (!access || !refresh) {
      return null;
    }

    const meta = await this.getTokenMeta();

    return {
      access,
      refresh,
      expires_at: meta?.access_expires_at,
      refresh_expires_at: meta?.refresh_expires_at,
    };
  }
}

// Singleton instance
export const tokenManager = new TokenManager();

