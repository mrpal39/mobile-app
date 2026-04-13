/**
 * App Entry Point
 * Main application component with providers
 * 
 * NOTE: enableScreens() is now called in index.js before this component loads
 * This ensures native screens are enabled before any navigation components
 */

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AttendanceNavigation } from './navigation/AttendanceNavigation';
import { AuthProvider } from './providers/AuthProvider';
import { TenantProvider } from './providers/TenantProvider';
import { WebSocketProvider } from './providers/WebSocketProvider';
import { ErrorBoundary } from '../shared/components/ErrorBoundary';
import { LoadingScreen } from '../shared/components/LoadingScreen';
import { useAuthStore } from '../store/authStore';
import { useTenantStore } from '../store/tenantStore';
import { Text,View } from 'react-native';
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
const AppContent = () => {
  const { _hasHydrated: authHydrated } = useAuthStore();
  const { _hasHydrated: tenantHydrated } = useTenantStore();

  if (!authHydrated || !tenantHydrated) {
    return <LoadingScreen />;
  }

  return <AttendanceNavigation />;
};
// const AppContentTest = () => {
//   return (
//     <View>
//       <Text>App Content</Text>
//     </View>
//   );
// };

const AppWithProviders: React.FC = () => {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TenantProvider>
            <WebSocketProvider>
            {/* <AppContentTest /> */}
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
   
    <ErrorBoundary>
       {/* <View>
      <Text>Test</Text>
    </View> */}
      <AppWithProviders />
    </ErrorBoundary>
  );
};

