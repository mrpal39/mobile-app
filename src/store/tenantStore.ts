/**
 * Tenant Store
 * Zustand store for tenant state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tenantResolver } from '../core/tenant/TenantResolver';
import type { Tenant } from '../types';

interface TenantState {
  // State
  currentTenant: Tenant | null;
  tenantList: Tenant[];
  isLoading: boolean;
  error: string | null;
  _hasHydrated: boolean;

  // Actions
  setTenant: (tenant: Tenant) => Promise<void>;
  clearTenant: () => Promise<void>;
  loadTenant: () => Promise<void>;
  setHasHydrated: (state: boolean) => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentTenant: null,
      tenantList: [],
      isLoading: false,
      error: null,
      _hasHydrated: false,

      // Set hydration state
      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      // Set tenant
      setTenant: async (tenant: Tenant) => {
        set({ isLoading: true, error: null });

        try {
          await tenantResolver.setTenant(tenant);
          set({
            currentTenant: tenant,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to set tenant',
          });
          throw error;
        }
      },

      // Clear tenant
      clearTenant: async () => {
        try {
          await tenantResolver.clearTenant();
          set({
            currentTenant: null,
            tenantList: [],
            error: null,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to clear tenant',
          });
        }
      },

      // Load tenant from storage
      loadTenant: async () => {
        set({ isLoading: true });

        try {
          const tenant = await tenantResolver.getTenant();
          set({
            currentTenant: tenant,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to load tenant',
          });
        }
      },
    }),
    {
      name: 'tenant-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentTenant: state.currentTenant,
        tenantList: state.tenantList,
      }),
      onRehydrateStorage: () => {
        console.log('[TenantStore] Starting rehydration...');
        return (state, error) => {
          if (error) {
            console.error('[TenantStore] Rehydration error:', error);
            state?.setHasHydrated(true);
            return;
          }
          console.log('[TenantStore] Rehydration complete, marking as hydrated');
          state?.setHasHydrated(true);
        };
      },
    }
  )
);

// Fallback: Ensure hydration is marked after 1 second if callback doesn't fire
setTimeout(() => {
  const state = useTenantStore.getState();
  if (!state._hasHydrated) {
    console.warn('[TenantStore] Fallback timeout: Marking as hydrated');
    useTenantStore.getState().setHasHydrated(true);
  }
}, 1000);

