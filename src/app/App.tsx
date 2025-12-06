/**
 * App Entry Point
 * Main application component with providers
 * 
 * NOTE: enableScreens() is now called in index.js before this component loads
 * This ensures native screens are enabled before any navigation components
 */

import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AttendanceNavigation } from './navigation/AttendanceNavigation';
import { AuthProvider } from './providers/AuthProvider';
import { TenantProvider } from './providers/TenantProvider';
import { WebSocketProvider } from './providers/WebSocketProvider';
import { ErrorBoundary } from '../shared/components/ErrorBoundary';
import { LoadingScreen } from '../shared/components/LoadingScreen';
import { webSocketClient } from '../core/websocket/WebSocketClient';
import { useAuthStore } from '../store/authStore';
import { useTenantStore } from '../store/tenantStore';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    },
  },
});

const AppContent: React.FC = () => {
  const [isReady, setIsReady] = useState(false);

  // Access stores - these hooks must be called unconditionally
  // If stores aren't ready, they'll return default values
  const { isAuthenticated, _hasHydrated: authHydrated } = useAuthStore();
  const { currentTenant, _hasHydrated: tenantHydrated } = useTenantStore();

  // Initialize app - simplified hydration logic
  // In New Architecture, stores should hydrate quickly
  useEffect(() => {
    console.log('[AppContent] Checking hydration state:', {
      authHydrated,
      tenantHydrated,
    });

    // If stores are already hydrated, proceed immediately
    if (authHydrated && tenantHydrated) {
      console.log('[AppContent] Stores hydrated, proceeding immediately');
      setIsReady(true);
      return;
    }

    // Safety timeout: proceed after 500ms even if stores haven't hydrated
    // This prevents white screen if hydration is slow
    const timeout = setTimeout(() => {
      console.warn('[AppContent] Hydration timeout (500ms), proceeding anyway');
      // Force hydration if not already set
      const authState = useAuthStore.getState();
      const tenantState = useTenantStore.getState();
      if (!authState._hasHydrated) {
        console.log('[AppContent] Forcing auth store hydration');
        authState.setHasHydrated(true);
      }
      if (!tenantState._hasHydrated) {
        console.log('[AppContent] Forcing tenant store hydration');
        tenantState.setHasHydrated(true);
      }
      setIsReady(true);
    }, 500); // Reduced to 500ms for faster startup

    // Also listen for hydration completion
    const checkHydration = () => {
      const authState = useAuthStore.getState();
      const tenantState = useTenantStore.getState();
      if (authState._hasHydrated && tenantState._hasHydrated && !isReady) {
        console.log('[AppContent] Stores hydrated, proceeding');
        clearTimeout(timeout);
        setIsReady(true);
      }
    };

    // Check every 100ms for hydration
    const interval = setInterval(checkHydration, 100);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [authHydrated, tenantHydrated, isReady]);

  // Connect WebSocket when authenticated and tenant is available
  useEffect(() => {
    if (!isReady) return;

    try {
      if (isAuthenticated && currentTenant) {
        webSocketClient.connect().catch((error) => {
          console.error('[App] WebSocket connection failed:', error);
          // Don't crash on WebSocket failures - it's not critical
        });
      } else {
        webSocketClient.close();
      }
    } catch (err) {
      console.error('[AppContent] WebSocket setup error:', err);
      // Don't crash on WebSocket errors
    }

    return () => {
      try {
        webSocketClient.close();
      } catch (err) {
        // Ignore cleanup errors
        console.warn('[AppContent] WebSocket cleanup error:', err);
      }
    };
  }, [isAuthenticated, currentTenant, isReady]);

  // Show loading screen only briefly during initial hydration
  if (!isReady) {
    console.log('[AppContent] Not ready yet, showing loading screen. State:', {
      authHydrated,
      tenantHydrated,
      isReady,
    });
    return <LoadingScreen />;
  }

  console.log('[AppContent] All ready! Rendering AttendanceNavigation');
  // Always render AttendanceNavigation - it has its own loading logic
  return <AttendanceNavigation />;
};

const AppWithProviders: React.FC = () => {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TenantProvider>
            <WebSocketProvider>
              <AppContent />
            </WebSocketProvider>
          </TenantProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export const App: React.FC = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <AppWithProviders />
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
};

