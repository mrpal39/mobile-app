/**
 * API Client
 * Production-grade HTTP client with:
 * - Automatic token refresh
 * - Exponential backoff retry
 * - Tenant-aware routing
 * - Request/response interceptors
 * - Offline queue management
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { tokenManager } from '../auth/TokenManager';
import { tenantResolver } from '../tenant/TenantResolver';
import { API_CONFIG } from '../../config/constants';
import type { ApiResponse, ApiError } from '../../types';
import { retryWithBackoff } from './retry';

export class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        // Resolve tenant-aware base URL
        const apiVersion = this.getApiVersion(config.url || '');
        const baseURL = await tenantResolver.resolveApiBaseUrl(apiVersion);
        config.baseURL = baseURL;

        // Add access token
        const accessToken = await tokenManager.getAccessToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }

        // Add tenant headers
        const tenantHeaders = await tenantResolver.getTenantHeaders();
        Object.assign(config.headers, tenantHeaders);

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Handle 401 Unauthorized - token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          // If already refreshing, wait for the existing refresh to complete
          if (this.isRefreshing && this.refreshPromise) {
            return this.refreshPromise.then((token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return this.client(originalRequest);
            }).catch(() => {
              return Promise.reject(error);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          // Create a single refresh promise that all concurrent requests will wait for
          this.refreshPromise = (async (): Promise<string> => {
            try {
              const refreshToken = await tokenManager.getRefreshToken();
              if (!refreshToken) {
                throw new Error('No refresh token available');
              }

              // Refresh token
              const refreshResponse = await this.refreshAccessToken(refreshToken);
              const newAccessToken = refreshResponse.data?.tokens?.access;

              if (!newAccessToken) {
                throw new Error('No access token in refresh response');
              }

              // Update token manager
              await tokenManager.persist(
                refreshResponse.data.tokens,
                refreshResponse.data.token_meta
              );

              return newAccessToken;
            } catch (refreshError) {
              // Refresh failed, clear tokens
              await tokenManager.clear();
              throw refreshError;
            } finally {
              this.isRefreshing = false;
              this.refreshPromise = null;
            }
          })();

          try {
            const newAccessToken = await this.refreshPromise;

            // Retry original request
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, reject the original error
            throw refreshError;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Determine API version from URL
   */
  private getApiVersion(url: string): 'v1' | 'v2' {
    if (url.includes('/api/v1/') || url.startsWith('/api/v1/')) {
      return 'v1';
    }
    // Auth endpoints use v1
    if (url.includes('auth/')) {
      return 'v1';
    }
    return 'v2';
  }

  /**
   * Refresh access token
   */
  private async refreshAccessToken(refreshToken: string): Promise<AxiosResponse> {
    const baseURL = await tenantResolver.resolveApiBaseUrl('v1');
    return axios.post(
      `${baseURL}/auth/token/refresh/`,
      { refresh: refreshToken },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  /**
   * GET request
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await retryWithBackoff(
        () => this.client.get<ApiResponse<T>>(url, config),
        API_CONFIG.RETRY_ATTEMPTS,
        API_CONFIG.RETRY_DELAY
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * POST request
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await retryWithBackoff(
        () => this.client.post<ApiResponse<T>>(url, data, config),
        API_CONFIG.RETRY_ATTEMPTS,
        API_CONFIG.RETRY_DELAY
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await retryWithBackoff(
        () => this.client.put<ApiResponse<T>>(url, data, config),
        API_CONFIG.RETRY_ATTEMPTS,
        API_CONFIG.RETRY_DELAY
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PATCH request
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await retryWithBackoff(
        () => this.client.patch<ApiResponse<T>>(url, data, config),
        API_CONFIG.RETRY_ATTEMPTS,
        API_CONFIG.RETRY_DELAY
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await retryWithBackoff(
        () => this.client.delete<ApiResponse<T>>(url, config),
        API_CONFIG.RETRY_ATTEMPTS,
        API_CONFIG.RETRY_DELAY
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   */
  private handleError(error: any): ApiError {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiResponse>;
      return {
        message: axiosError.response?.data?.message || axiosError.message || 'Request failed',
        code: axiosError.code,
        status: axiosError.response?.status,
        errors: axiosError.response?.data?.errors,
      };
    }

    return {
      message: error?.message || 'Unknown error occurred',
    };
  }
}

// Singleton instance
export const apiClient = new ApiClient();

