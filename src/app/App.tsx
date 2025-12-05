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

  // Initialize app - wait for stores to hydrate
  // In bridgeless mode, if the component mounts, the bridge is ready
  useEffect(() => {
    console.log('[AppContent] Checking hydration state:', {
      authHydrated,
      tenantHydrated,
    });

    // Wait for both stores to hydrate
    if (authHydrated && tenantHydrated) {
      console.log('[AppContent] Stores hydrated, proceeding');
      // Small delay to ensure everything is ready
      const timer = setTimeout(() => {
        console.log('[AppContent] Setting isReady to true');
        setIsReady(true);
      }, 100);
      return () => clearTimeout(timer);
    }

    // Safety timeout: proceed after 1 second even if stores haven't hydrated (reduced from 2s)
    const timeout = setTimeout(() => {
      console.warn('[AppContent] Hydration timeout, proceeding anyway');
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
      console.log('[AppContent] Setting isReady to true after timeout');
      setIsReady(true);
    }, 1000); // Reduced timeout to 1 second

    return () => {
      clearTimeout(timeout);
    };
  }, [authHydrated, tenantHydrated]);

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

  if (!isReady) {
    console.log('[AppContent] Not ready yet, showing loading screen. State:', {
      authHydrated,
      tenantHydrated,
      isReady,
    });
    return <LoadingScreen />;
  }

  console.log('[AppContent] All ready! Rendering AttendanceNavigation');
  try {
    return <AttendanceNavigation />;
  } catch (error) {
    console.error('[AppContent] Error rendering AttendanceNavigation:', error);
    // Return a simple error view instead of crashing
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: 'red', textAlign: 'center' }}>
          Error loading app. Check console for details.
        </Text>
      </View>
    );
  }
};

const AppWithProviders: React.FC<{ safeAreaReady: boolean }> = ({ safeAreaReady }) => {
  const content = (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TenantProvider>
          <WebSocketProvider>
            <AppContent />
          </WebSocketProvider>
        </TenantProvider>
      </AuthProvider>
    </QueryClientProvider>
  );

  // Only wrap with SafeAreaProvider after a short delay
  // This prevents "native module before CatalystInstance" errors
  if (safeAreaReady) {
    return <SafeAreaProvider>{content}</SafeAreaProvider>;
  }

  return content;
};

export const App: React.FC = () => {
  const [safeAreaReady, setSafeAreaReady] = React.useState(false);

  React.useEffect(() => {
    // Delay SafeAreaProvider initialization to avoid native module errors
    // In bridgeless mode, we need a short delay for the bridge to initialize
    const safeAreaTimer = setTimeout(() => {
      console.log('[App] SafeAreaProvider ready');
      setSafeAreaReady(true);
    }, 300); // Reduced delay - bridgeless mode is faster

    return () => {
      clearTimeout(safeAreaTimer);
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <AppWithProviders safeAreaReady={safeAreaReady} />
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
};

