/**
 * Root Navigator
 * Main navigation structure with auth and main navigators
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../../store/authStore';
import { useTenantStore } from '../../store/tenantStore';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { LoadingScreen } from '../../shared/components/LoadingScreen';
import { OnboardingScreen, hasCompletedOnboarding } from '../../features/onboarding/screens/OnboardingScreen';
import type { RootStackParamList } from '../../types';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, checkAuth, _hasHydrated: authHydrated } = useAuthStore();
  const { loadTenant, _hasHydrated: tenantHydrated } = useTenantStore();
  const [isInitializing, setIsInitializing] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  // Wait for stores to be hydrated
  const storesReady = authHydrated && tenantHydrated;

  // Debug logging
  useEffect(() => {
    console.log('[RootNavigator] State:', {
      authHydrated,
      tenantHydrated,
      storesReady,
      isInitializing,
      authChecked,
      isAuthenticated,
    });
  }, [authHydrated, tenantHydrated, storesReady, isInitializing, authChecked, isAuthenticated]);

  // Safety timeout: if stores don't hydrate within 3 seconds, proceed anyway
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!authHydrated) {
        console.warn('[RootNavigator] Auth store hydration timeout, proceeding anyway');
        useAuthStore.getState().setHasHydrated(true);
      }
      if (!tenantHydrated) {
        console.warn('[RootNavigator] Tenant store hydration timeout, proceeding anyway');
        useTenantStore.getState().setHasHydrated(true);
      }
    }, 3000);

    return () => clearTimeout(timeout);
  }, [authHydrated, tenantHydrated]);

  useEffect(() => {
    console.log('[RootNavigator] useEffect triggered, storesReady:', storesReady);
    
    if (!storesReady) {
      console.log('[RootNavigator] Waiting for stores to hydrate...');
      return;
    }

    console.log('[RootNavigator] Stores ready, starting initialization...');
    let isMounted = true;

    // Safety timeout: force initialization to complete after 5 seconds
    const safetyTimeout = setTimeout(() => {
      console.warn('[RootNavigator] Safety timeout reached, forcing initialization complete');
      if (isMounted) {
        setAuthChecked(true);
        setIsInitializing(false);
        // If onboarding status is still null, default to false (show login)
        if (showOnboarding === null) {
          console.log('[RootNavigator] Onboarding status still null, defaulting to false');
          setShowOnboarding(false);
        }
      }
    }, 5000);

    let navigationTimeout: NodeJS.Timeout | null = null;

    const initialize = async () => {
      try {
        console.log('[RootNavigator] Initialize function started');
        
        // Check onboarding status first with timeout
        console.log('[RootNavigator] Checking onboarding status...');
        let onboardingCompleted = false;
        try {
          // Add timeout to prevent hanging
          const onboardingPromise = hasCompletedOnboarding();
          const timeoutPromise = new Promise<boolean>((resolve) => {
            setTimeout(() => {
              console.warn('[RootNavigator] Onboarding check timeout, defaulting to false');
              resolve(false);
            }, 2000);
          });
          onboardingCompleted = await Promise.race([onboardingPromise, timeoutPromise]);
          console.log('[RootNavigator] Onboarding completed:', onboardingCompleted);
        } catch (onboardingError) {
          console.error('[RootNavigator] Error checking onboarding status:', onboardingError);
          // Default to showing onboarding if check fails
          onboardingCompleted = false;
        }
        
        if (!isMounted) {
          console.log('[RootNavigator] Component unmounted during onboarding check');
          return;
        }
        
        const shouldShowOnboarding = !onboardingCompleted;
        console.log('[RootNavigator] Setting showOnboarding to:', shouldShowOnboarding);
        setShowOnboarding(shouldShowOnboarding);

        console.log('[RootNavigator] Checking authentication...');
        // Check authentication status with timeout
        let authenticated = false;
        try {
          const authPromise = checkAuth();
          const timeoutPromise = new Promise<boolean>((resolve) => {
            setTimeout(() => {
              console.warn('[RootNavigator] Auth check timeout, defaulting to false');
              resolve(false);
            }, 3000);
          });
          authenticated = await Promise.race([authPromise, timeoutPromise]);
          console.log('[RootNavigator] Authentication check result:', authenticated);
        } catch (authError) {
          console.error('[RootNavigator] Auth check error:', authError);
          authenticated = false;
        }
        
        if (!isMounted) {
          console.log('[RootNavigator] Component unmounted during auth check');
          return;
        }

        // Load tenant if authenticated
        if (authenticated) {
          try {
            console.log('[RootNavigator] Loading tenant...');
            const tenantPromise = loadTenant();
            const timeoutPromise = new Promise<void>((resolve) => {
              setTimeout(() => {
                console.warn('[RootNavigator] Tenant load timeout, continuing anyway');
                resolve();
              }, 2000);
            });
            await Promise.race([tenantPromise, timeoutPromise]);
            console.log('[RootNavigator] Tenant loaded');
          } catch (error) {
            console.error('[RootNavigator] Failed to load tenant:', error);
            // Continue even if tenant load fails
          }
        }

        if (!isMounted) {
          console.log('[RootNavigator] Component unmounted after tenant load');
          return;
        }

        clearTimeout(safetyTimeout);
        console.log('[RootNavigator] Setting authChecked=true');
        setAuthChecked(true);
        console.log('[RootNavigator] Waiting 100ms before showing navigation...');
        
        // Longer delay to ensure React Native bridge/CatalystInstance is fully ready
        // This fixes the ReactContext null issue and native module initialization in bridgeless mode
        navigationTimeout = setTimeout(() => {
          console.log('[RootNavigator] Navigation timeout callback executing');
          console.log('[RootNavigator] isMounted check:', isMounted);
          if (isMounted) {
            console.log('[RootNavigator] Setting isInitializing=false');
            setIsInitializing(false);
            console.log('[RootNavigator] Initialization complete, should show navigation now');
            console.log('[RootNavigator] Final state - showOnboarding:', showOnboarding, 'isAuthenticated:', isAuthenticated);
          } else {
            console.warn('[RootNavigator] Component unmounted, not updating state');
          }
        }, 300); // Increased delay for bridgeless mode compatibility
      } catch (error) {
        console.error('[RootNavigator] Initialization error:', error);
        clearTimeout(safetyTimeout);
        if (navigationTimeout) {
          clearTimeout(navigationTimeout);
        }
        if (isMounted) {
          // Default to showing login screen on error (not onboarding)
          setShowOnboarding(false);
          setAuthChecked(true);
          setIsInitializing(false);
        }
      }
    };

    initialize();

    return () => {
      console.log('[RootNavigator] Cleanup: unmounting component');
      isMounted = false;
      clearTimeout(safetyTimeout);
      if (navigationTimeout) {
        clearTimeout(navigationTimeout);
      }
    };
  }, [storesReady]); // Only depend on storesReady to avoid re-running unnecessarily

  // Show loading screen during initialization or while stores are hydrating
  if (!storesReady || isInitializing || !authChecked || showOnboarding === null) {
    console.log('[RootNavigator] Showing loading screen - storesReady:', storesReady, 'isInitializing:', isInitializing, 'authChecked:', authChecked, 'showOnboarding:', showOnboarding);
    return <LoadingScreen />;
  }

  // Show onboarding screen if needed (before navigation)
  if (showOnboarding) {
    console.log('[RootNavigator] Showing onboarding screen');
    return <OnboardingScreen onComplete={() => setShowOnboarding(false)} />;
  }

  console.log('[RootNavigator] Rendering NavigationContainer, isAuthenticated:', isAuthenticated);
  
  if (isAuthenticated) {
    console.log('[RootNavigator] Rendering MainNavigator');
  } else {
    console.log('[RootNavigator] Rendering AuthNavigator');
  }

  return (
    <NavigationContainer
      onReady={() => {
        console.log('[RootNavigator] Navigation container ready');
      }}
      onStateChange={(state) => {
        const currentRoute = state?.routes?.[state?.index || 0];
        console.log('[RootNavigator] Navigation state changed:', {
          routeName: currentRoute?.name,
          index: state?.index,
          routes: state?.routes?.map(r => r.name),
        });
      }}
    >
      <Stack.Navigator 
        screenOptions={{ headerShown: false }}
        initialRouteName={isAuthenticated ? "Main" : "Auth"}
      >
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

