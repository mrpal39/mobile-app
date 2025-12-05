/**
 * Tenant Provider
 * Provides tenant context and host resolution
 */

import React, { useEffect } from 'react';
import { useTenantStore } from '../../store/tenantStore';
import { useAuthStore } from '../../store/authStore';

interface TenantProviderProps {
  children: React.ReactNode;
}

export const TenantProvider: React.FC<TenantProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  const { loadTenant } = useTenantStore();

  useEffect(() => {
    if (isAuthenticated) {
      // Load tenant from storage
      loadTenant().catch((error) => {
        console.error('[TenantProvider] Failed to load tenant:', error);
      });
    }
  }, [isAuthenticated, loadTenant]);

  return <>{children}</>;
};

