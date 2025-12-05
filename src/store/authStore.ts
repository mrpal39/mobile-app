/**
 * Authentication Store
 * Zustand store for authentication state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../core/auth/AuthService';
import { tokenManager } from '../core/auth/TokenManager';
import { tenantResolver } from '../core/tenant/TenantResolver';
import type { User, AuthTokens, TokenMeta, LoginCredentials } from '../types';

interface AuthState {
  // State
  user: User | null;
  tokens: AuthTokens | null;
  tokenMeta: TokenMeta | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  _hasHydrated: boolean;

  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
  checkAuth: () => Promise<boolean>;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      tokens: null,
      tokenMeta: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      _hasHydrated: false,

      // Set hydration state
      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      // Login
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null });

        try {
          const { user, tokens } = await authService.login(credentials);

          set({
            user,
            tokens,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Login failed',
            isAuthenticated: false,
          });
          throw error;
        }
      },

      // Logout
      logout: async () => {
        set({ isLoading: true });

        try {
          await authService.logout();
        } catch (error) {
          console.error('[AuthStore] Logout error:', error);
        } finally {
          set({
            user: null,
            tokens: null,
            tokenMeta: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      // Refresh token
      refreshToken: async () => {
        const state = get();
        // Prevent infinite loop: if already logging out or not authenticated, don't refresh
        if (state.isLoading || !state.isAuthenticated) {
          return;
        }

        try {
          const tokens = await authService.refreshToken();

          set({
            tokens,
            error: null,
          });
        } catch (error: any) {
          console.error('[AuthStore] Token refresh failed:', error);
          // If refresh fails, logout (but prevent recursive calls)
          const currentState = get();
          if (currentState.isAuthenticated && !currentState.isLoading) {
            // Set loading flag to prevent recursive refresh attempts
            set({ isLoading: true });
            await get().logout();
          }
          throw error;
        }
      },

      // Update user
      updateUser: (user: User) => {
        set({ user });
      },

      // Clear error
      clearError: () => {
        set({ error: null });
      },

      // Check authentication status
      checkAuth: async () => {
        const isAuthenticated = await authService.isAuthenticated();

        if (isAuthenticated) {
          // Fetch user profile if not loaded
          if (!get().user) {
            try {
              const user = await authService.getProfile();
              set({ user, isAuthenticated: true });
            } catch (error) {
              console.error('[AuthStore] Failed to fetch profile:', error);
              set({ isAuthenticated: false });
            }
          } else {
            set({ isAuthenticated: true });
          }
        } else {
          set({ isAuthenticated: false });
        }

        return isAuthenticated;
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        tokenMeta: state.tokenMeta,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => {
        console.log('[AuthStore] Starting rehydration...');
        return (state, error) => {
          if (error) {
            console.error('[AuthStore] Rehydration error:', error);
            state?.setHasHydrated(true);
            return;
          }

          console.log('[AuthStore] Rehydration complete, marking as hydrated');
          // Mark as hydrated
          state?.setHasHydrated(true);

          // Validate tokens on rehydration
          if (state?.tokens) {
            tokenManager.isAccessTokenExpired().then((isExpired) => {
              if (isExpired) {
                // Try to refresh
                state?.refreshToken().catch(() => {
                  // Refresh failed, clear state
                  state?.logout();
                });
              }
            });
          } else {
            console.log('[AuthStore] No tokens found in storage');
          }
        };
      },
    }
  )
);

// Set up token refresh handler
tokenManager.setRefreshHandler(async () => {
  const store = useAuthStore.getState();
  if (store.tokens?.refresh) {
    await store.refreshToken();
  }
});

// Fallback: Ensure hydration is marked after 1 second if callback doesn't fire
setTimeout(() => {
  const state = useAuthStore.getState();
  if (!state._hasHydrated) {
    console.warn('[AuthStore] Fallback timeout: Marking as hydrated');
    useAuthStore.getState().setHasHydrated(true);
  }
}, 1000);

