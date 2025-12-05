/**
 * Authentication Service
 * Handles login, logout, token refresh, and user profile management
 */

import { apiClient } from '../api/ApiClient';
import { tokenManager } from './TokenManager';
import { tenantResolver } from '../tenant/TenantResolver';
import { API_CONFIG } from '../../config/constants';
import type { LoginCredentials, LoginResponse, User, AuthTokens } from '../../types';

export class AuthService {
  /**
   * Login with username and password
   */
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
    try {
      const response = await apiClient.post<LoginResponse>(
        API_CONFIG.ENDPOINTS.AUTH.LOGIN,
        {
          username: credentials.username,
          password: credentials.password,
        }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Login failed');
      }

      const { user, tokens, token_meta, tenant } = response.data;

      // Store tokens
      await tokenManager.persist(tokens, token_meta);

      // Store tenant if provided
      if (tenant) {
        await tenantResolver.setTenant(tenant);
      }

      // Set up token refresh handler
      tokenManager.setRefreshHandler(async () => {
        await this.refreshToken();
      });

      return { user, tokens };
    } catch (error) {
      console.error('[AuthService] Login failed:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthTokens> {
    try {
      const refreshToken = await tokenManager.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiClient.post<{ tokens: AuthTokens; token_meta?: any }>(
        API_CONFIG.ENDPOINTS.AUTH.REFRESH,
        { refresh: refreshToken }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Token refresh failed');
      }

      const { tokens, token_meta } = response.data;

      // Update stored tokens
      await tokenManager.persist(tokens, token_meta);

      return tokens;
    } catch (error) {
      console.error('[AuthService] Token refresh failed:', error);
      // Clear tokens on refresh failure
      await tokenManager.clear();
      throw error;
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      const refreshToken = await tokenManager.getRefreshToken();
      if (refreshToken) {
        try {
          await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, {
            refresh: refreshToken,
          });
        } catch (error) {
          // Continue with logout even if API call fails
          console.warn('[AuthService] Logout API call failed:', error);
        }
      }
    } catch (error) {
      console.error('[AuthService] Logout error:', error);
    } finally {
      // Always clear local tokens and tenant
      await tokenManager.clear();
      await tenantResolver.clearTenant();
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    try {
      const response = await apiClient.get<User>(API_CONFIG.ENDPOINTS.AUTH.PROFILE);

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch profile');
      }

      return response.data;
    } catch (error) {
      console.error('[AuthService] Get profile failed:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await apiClient.put<User>(API_CONFIG.ENDPOINTS.AUTH.PROFILE, data);

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update profile');
      }

      return response.data;
    } catch (error) {
      console.error('[AuthService] Update profile failed:', error);
      throw error;
    }
  }

  /**
   * Verify access token
   */
  async verifyToken(token: string): Promise<boolean> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.VERIFY, { token });

      return response.success || false;
    } catch (error) {
      console.error('[AuthService] Token verification failed:', error);
      return false;
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const accessToken = await tokenManager.getAccessToken();
      if (!accessToken) {
        return false;
      }

      // Check if token is expired
      const isExpired = await tokenManager.isAccessTokenExpired();
      if (isExpired) {
        // Try to refresh
        try {
          await this.refreshToken();
          return true;
        } catch {
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('[AuthService] Authentication check failed:', error);
      return false;
    }
  }
}

// Singleton instance
export const authService = new AuthService();

