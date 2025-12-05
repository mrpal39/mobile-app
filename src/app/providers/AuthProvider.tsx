/**
 * Auth Provider
 * Provides authentication context and token refresh handling
 */

import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { tokenManager } from '../../core/auth/TokenManager';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { refreshToken, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Set up token refresh handler
    tokenManager.setRefreshHandler(async () => {
      if (isAuthenticated) {
        try {
          await refreshToken();
        } catch (error) {
          console.error('[AuthProvider] Token refresh failed:', error);
        }
      }
    });

    // Check token expiry periodically
    const checkTokenExpiry = async () => {
      if (isAuthenticated) {
        const isExpired = await tokenManager.isAccessTokenExpired();
        if (isExpired) {
          try {
            await refreshToken();
          } catch (error) {
            console.error('[AuthProvider] Token refresh failed:', error);
          }
        }
      }
    };

    // Check every minute
    const interval = setInterval(checkTokenExpiry, 60 * 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isAuthenticated, refreshToken]);

  return <>{children}</>;
};

