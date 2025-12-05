/**
 * Tenant Resolver
 * Handles multi-tenant host resolution and tenant context management
 */

import { SecureStorage } from '../storage/SecureStorage';
import { STORAGE_KEYS, ENV } from '../../config/constants';
import type { Tenant } from '../../types';

export class TenantResolver {
  private cachedTenant: Tenant | null = null;

  /**
   * Store tenant information
   */
  async setTenant(tenant: Tenant): Promise<void> {
    try {
      this.cachedTenant = tenant;
      await SecureStorage.setObject(STORAGE_KEYS.TENANT_DATA, tenant);
    } catch (error) {
      console.error('[TenantResolver] Failed to store tenant:', error);
      throw error;
    }
  }

  /**
   * Get current tenant
   */
  async getTenant(): Promise<Tenant | null> {
    if (this.cachedTenant) {
      return this.cachedTenant;
    }

    try {
      const tenant = await SecureStorage.getObject<Tenant>(STORAGE_KEYS.TENANT_DATA);
      if (tenant) {
        this.cachedTenant = tenant;
      }
      return tenant;
    } catch (error) {
      console.error('[TenantResolver] Failed to get tenant:', error);
      return null;
    }
  }

  /**
   * Clear tenant information
   */
  async clearTenant(): Promise<void> {
    this.cachedTenant = null;
    await SecureStorage.removeItem(STORAGE_KEYS.TENANT_DATA);
  }

  /**
   * Resolve API base URL for tenant
   * Priority:
   * 1. Stored tenant domain
   * 2. Tenant subdomain → Construct domain
   * 3. Custom domain (if configured)
   * 4. Fallback to main API domain
   */
  async resolveApiBaseUrl(apiVersion: 'v1' | 'v2' = 'v2'): Promise<string> {
    const tenant = await this.getTenant();
    const baseUrl = ENV.API_BASE_URL;

    // V1 APIs always use main domain (public/auth endpoints)
    if (apiVersion === 'v1') {
      return `${baseUrl}/api/v1`;
    }

    // V2 APIs use tenant domain if available
    if (tenant) {
      // Priority 1: Custom domain
      if (tenant.domain) {
        const protocol = tenant.domain.startsWith('https') ? '' : 
                        (baseUrl.startsWith('https') ? 'https://' : 'http://');
        return `${protocol}${tenant.domain}/api/v2`;
      }

      // Priority 2: Subdomain-based domain
      if (tenant.subdomain) {
        const protocol = baseUrl.startsWith('https') ? 'https://' : 'http://';
        const mainDomain = baseUrl.replace(/^https?:\/\//, '').replace(/\/api\/v\d+/, '');
        return `${protocol}${tenant.subdomain}.${mainDomain}/api/v2`;
      }
    }

    // Fallback: Main domain
    return `${baseUrl}/api/v2`;
  }

  /**
   * Resolve WebSocket URL for tenant
   */
  async resolveWebSocketUrl(): Promise<string> {
    const tenant = await this.getTenant();
    const baseUrl = ENV.WS_BASE_URL;

    if (tenant?.subdomain) {
      const protocol = baseUrl.startsWith('wss') ? 'wss://' : 'ws://';
      const mainDomain = baseUrl.replace(/^wss?:\/\//, '');
      return `${protocol}${tenant.subdomain}.${mainDomain}/ws/chat/`;
    }

    return `${baseUrl}/ws/chat/`;
  }

  /**
   * Get tenant headers for API requests
   */
  async getTenantHeaders(): Promise<Record<string, string>> {
    const tenant = await this.getTenant();
    const headers: Record<string, string> = {};

    if (tenant) {
      // Priority: tenant_id (UUID) > tenant_slug (subdomain)
      if (tenant.id) {
        headers['X-Tenant-ID'] = tenant.id;
      }
      if (tenant.slug || tenant.subdomain) {
        headers['X-Tenant-Subdomain'] = tenant.slug || tenant.subdomain;
      }
    }

    return headers;
  }

  /**
   * Get tenant ID for WebSocket connection
   */
  async getTenantId(): Promise<string | undefined> {
    const tenant = await this.getTenant();
    return tenant?.id;
  }

  /**
   * Get tenant slug for WebSocket connection
   */
  async getTenantSlug(): Promise<string | undefined> {
    const tenant = await this.getTenant();
    return tenant?.slug || tenant?.subdomain;
  }
}

// Singleton instance
export const tenantResolver = new TenantResolver();

