/**
 * Attendance Navigation
 * Unified navigation structure following urbanbuddy pattern
 * Single NavigationContainer with conditional rendering based on auth state and user role
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../store/authStore';
import { useTenantStore } from '../../store/tenantStore';
import { LoadingScreen } from '../../shared/components/LoadingScreen';
import { OnboardingScreen, hasCompletedOnboarding } from '../../features/onboarding/screens/OnboardingScreen';
import { CustomDrawerContent } from '../../shared/components/CustomDrawerContent';
import { TabBarIcon } from '../../shared/components/TabBarIcon';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// Auth Screens
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { BiometricSetupScreen } from '../../features/auth/screens/BiometricSetupScreen';
import { ForgotPasswordScreen } from '../../features/auth/screens/ForgotPasswordScreen';

// Main Screens
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { AttendanceScreen } from '../../features/attendance/screens/AttendanceScreen';
import { ChatListScreen } from '../../features/chat/screens/ChatListScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { CheckInScreen } from '../../features/attendance/screens/CheckInScreen';
import { ChatDetailScreen } from '../../features/chat/screens/ChatDetailScreen';
import { AttendanceHistoryScreen } from '../../features/attendance/screens/AttendanceHistoryScreen';
import { LeaveListScreen } from '../../features/leave/screens/LeaveListScreen';
import { CreateLeaveRequestScreen } from '../../features/leave/screens/CreateLeaveRequestScreen';
import { LeaveDetailScreen } from '../../features/leave/screens/LeaveDetailScreen';
import { LeaveBalanceScreen } from '../../features/leave/screens/LeaveBalanceScreen';
import { LeaveApprovalScreen } from '../../features/leave/screens/LeaveApprovalScreen';

// Drawer Screens
import { AdminPanelScreen } from '../../features/admin/screens/AdminPanelScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { EmployeesScreen } from '../../features/admin/screens/EmployeesScreen';
import { ReportsScreen } from '../../features/admin/screens/ReportsScreen';
import { DocumentsScreen } from '../../features/documents/screens/DocumentsScreen';
import { NotificationsScreen } from '../../features/notifications/screens/NotificationsScreen';
import { HelpScreen } from '../../features/help/screens/HelpScreen';

import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  AttendanceStackParamList,
  ChatStackParamList,
  LeaveStackParamList,
  DrawerParamList,
} from '../../types';

const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();
const AttendanceStack = createStackNavigator<AttendanceStackParamList>();
const ChatStack = createStackNavigator<ChatStackParamList>();
const LeaveStack = createStackNavigator<LeaveStackParamList>();
const DashboardStack = createStackNavigator<{ Dashboard: undefined }>();
const ProfileStack = createStackNavigator<{ Profile: undefined }>();

/**
 * Drawer Toggle Button Component
 */
const DrawerToggleButton: React.FC = () => {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      style={styles.drawerButton}
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
    >
      <Text style={styles.drawerButtonText}>☰</Text>
    </TouchableOpacity>
  );
};

/**
 * Attendance Stack Navigator
 */
const AttendanceNavigator: React.FC = () => {
  return (
    <AttendanceStack.Navigator
      screenOptions={{
        headerLeft: () => <DrawerToggleButton />,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <AttendanceStack.Screen
        name="AttendanceList"
        component={AttendanceScreen}
        options={{ title: 'Attendance' }}
      />
      <AttendanceStack.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{ title: 'Check In' }}
      />
      <AttendanceStack.Screen
        name="AttendanceDetail"
        component={AttendanceHistoryScreen}
        options={{ title: 'Attendance Detail' }}
      />
    </AttendanceStack.Navigator>
  );
};

/**
 * Chat Stack Navigator
 */
const ChatNavigator: React.FC = () => {
  return (
    <ChatStack.Navigator
      screenOptions={{
        headerLeft: () => <DrawerToggleButton />,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <ChatStack.Screen
        name="ChatList"
        component={ChatListScreen}
        options={{ title: 'Chat' }}
      />
      <ChatStack.Screen
        name="ChatDetail"
        component={ChatDetailScreen}
        options={{ title: 'Conversation' }}
      />
    </ChatStack.Navigator>
  );
};

/**
 * Leave Stack Navigator
 */
const LeaveNavigator: React.FC = () => {
  return (
    <LeaveStack.Navigator
      screenOptions={{
        headerLeft: () => <DrawerToggleButton />,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <LeaveStack.Screen
        name="LeaveList"
        component={LeaveListScreen}
        options={{ title: 'Leave' }}
      />
      <LeaveStack.Screen
        name="CreateLeaveRequest"
        component={CreateLeaveRequestScreen}
        options={{ title: 'New Leave Request' }}
      />
      <LeaveStack.Screen
        name="LeaveDetail"
        component={LeaveDetailScreen}
        options={{ title: 'Leave Details' }}
      />
      <LeaveStack.Screen
        name="LeaveBalance"
        component={LeaveBalanceScreen}
        options={{ title: 'Leave Balance' }}
      />
      <LeaveStack.Screen
        name="LeaveApproval"
        component={LeaveApprovalScreen}
        options={{ title: 'Leave Approvals' }}
      />
    </LeaveStack.Navigator>
  );
};

/**
 * Dashboard Stack Navigator
 */
const DashboardNavigator: React.FC = () => {
  return (
    <DashboardStack.Navigator
      screenOptions={{
        headerLeft: () => <DrawerToggleButton />,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <DashboardStack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Home' }}
      />
    </DashboardStack.Navigator>
  );
};

/**
 * Profile Stack Navigator
 */
const ProfileNavigator: React.FC = () => {
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerLeft: () => <DrawerToggleButton />,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <ProfileStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Settings' }}
      />
    </ProfileStack.Navigator>
  );
};

/**
 * Main Tab Navigator
 * Bottom tab navigation with Home, Attendance, Chat, Settings (Profile)
 */
const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => (
          <TabBarIcon route={route.name} focused={focused} color={color} size={size} />
        ),
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardNavigator}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceNavigator}
        options={{ title: 'Attendance' }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatNavigator}
        options={{ title: 'Chat' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{ title: 'Settings' }}
      />
      {/* Leave tab hidden from bottom tabs - accessible via drawer */}
      <Tab.Screen
        name="Leave"
        component={LeaveNavigator}
        options={{
          title: 'Leave',
          tabBarButton: () => null, // Hide from tab bar but keep in navigator
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Drawer Navigator
 * Wraps the Tab Navigator and provides drawer menu
 */
const DrawerNavigator: React.FC = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: 280,
          backgroundColor: '#FFFFFF',
        },
        overlayColor: 'rgba(0, 0, 0, 0.5)',
        drawerActiveTintColor: '#007AFF',
        drawerInactiveTintColor: '#8E8E93',
        drawerLabelStyle: {
          marginLeft: -20,
          fontSize: 16,
        },
        drawerHideStatusBarOnOpen: false,
        drawerStatusBarAnimation: 'slide',
        drawerPosition: 'left',
        swipeEnabled: true,
        swipeEdgeWidth: 50,
      }}
    >
      {/* Main Tab Navigator - This is the primary content */}
      <Drawer.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{
          drawerLabel: 'Home',
          drawerItemStyle: { display: 'none' }, // Hide from drawer menu (handled by custom drawer)
        }}
      />

      {/* Admin Panel - Only visible to admin/super_admin */}
      <Drawer.Screen
        name="AdminPanel"
        component={AdminPanelScreen}
        options={{
          drawerLabel: 'Admin Panel',
          drawerItemStyle: { display: 'none' }, // Handled by custom drawer
        }}
      />

      {/* Employees - Only visible to admin/super_admin/hr/manager */}
      <Drawer.Screen
        name="Employees"
        component={EmployeesScreen}
        options={{
          drawerLabel: 'Employees',
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Reports - Only visible to admin/super_admin/hr/manager */}
      <Drawer.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          drawerLabel: 'Reports',
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Documents */}
      <Drawer.Screen
        name="Documents"
        component={DocumentsScreen}
        options={{
          drawerLabel: 'Documents',
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Settings */}
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          drawerLabel: 'Settings',
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Notifications */}
      <Drawer.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          drawerLabel: 'Notifications',
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Help */}
      <Drawer.Screen
        name="Help"
        component={HelpScreen}
        options={{
          drawerLabel: 'Help & Support',
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer.Navigator>
  );
};

/**
 * Auth Navigator
 * Navigation stack for authentication screens
 */
const AuthNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animationTypeForReplace: 'push',
      }}
      initialRouteName="Login"
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
};

/**
 * Attendance Navigation Component
 * Main navigation component following urbanbuddy pattern
 * Single NavigationContainer with conditional rendering
 */
export const AttendanceNavigation: React.FC = () => {
  const { isAuthenticated, checkAuth, _hasHydrated: authHydrated } = useAuthStore();
  const { loadTenant, _hasHydrated: tenantHydrated } = useTenantStore();
  const [isInitializing, setIsInitializing] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [navigationReady, setNavigationReady] = useState(false);

  // Wait for stores to be hydrated
  // Use shorter timeout since App.tsx already handles initial hydration
  const storesReady = authHydrated && tenantHydrated;

  // Safety timeout: if stores don't hydrate within 1 second, proceed anyway
  useEffect(() => {
    if (storesReady) return; // Already ready, no need for timeout
    
    const timeout = setTimeout(() => {
      if (!authHydrated) {
        console.warn('[AttendanceNavigation] Auth store hydration timeout, proceeding anyway');
        useAuthStore.getState().setHasHydrated(true);
      }
      if (!tenantHydrated) {
        console.warn('[AttendanceNavigation] Tenant store hydration timeout, proceeding anyway');
        useTenantStore.getState().setHasHydrated(true);
      }
    }, 1000); // Reduced from 3 seconds

    return () => clearTimeout(timeout);
  }, [authHydrated, tenantHydrated, storesReady]);

  // Initialize navigation state
  useEffect(() => {
    if (!storesReady) {
      return;
    }

    let isMounted = true;

    // Safety timeout: force initialization to complete after 3 seconds
    const safetyTimeout = setTimeout(() => {
      if (isMounted) {
        console.warn('[AttendanceNavigation] Initialization timeout, proceeding anyway');
        setAuthChecked(true);
        setIsInitializing(false);
        if (showOnboarding === null) {
          setShowOnboarding(false);
        }
        // Set navigation ready after safety timeout as well
        setTimeout(() => {
          if (isMounted) {
            setNavigationReady(true);
          }
        }, 200); // Reduced delay
      }
    }, 3000); // Reduced from 5 seconds

    const initialize = async () => {
      try {
        // Check onboarding status first
        let onboardingCompleted = false;
        try {
          const onboardingPromise = hasCompletedOnboarding();
          const timeoutPromise = new Promise<boolean>((resolve) => {
            setTimeout(() => resolve(false), 2000);
          });
          onboardingCompleted = await Promise.race([onboardingPromise, timeoutPromise]);
        } catch (onboardingError) {
          console.error('[AttendanceNavigation] Error checking onboarding status:', onboardingError);
          onboardingCompleted = false;
        }

        if (!isMounted) return;

        const shouldShowOnboarding = !onboardingCompleted;
        setShowOnboarding(shouldShowOnboarding);

        // Check authentication status
        let authenticated = false;
        try {
          const authPromise = checkAuth();
          const timeoutPromise = new Promise<boolean>((resolve) => {
            setTimeout(() => resolve(false), 3000);
          });
          authenticated = await Promise.race([authPromise, timeoutPromise]);
        } catch (authError) {
          console.error('[AttendanceNavigation] Auth check error:', authError);
          authenticated = false;
        }

        if (!isMounted) return;

        // Load tenant if authenticated
        if (authenticated) {
          try {
            const tenantPromise = loadTenant();
            const timeoutPromise = new Promise<void>((resolve) => {
              setTimeout(() => resolve(), 2000);
            });
            await Promise.race([tenantPromise, timeoutPromise]);
          } catch (error) {
            console.error('[AttendanceNavigation] Failed to load tenant:', error);
          }
        }

        if (!isMounted) return;

        clearTimeout(safetyTimeout);
        setAuthChecked(true);

        // Short delay to ensure React Native bridge is ready
        // Reduced delays for faster startup
        setTimeout(() => {
          if (isMounted) {
            setIsInitializing(false);
            // Minimal delay before allowing NavigationContainer to render
            setTimeout(() => {
              if (isMounted) {
                setNavigationReady(true);
              }
            }, 100); // Reduced from 300ms
          }
        }, 100); // Reduced from 300ms
      } catch (error) {
        console.error('[AttendanceNavigation] Initialization error:', error);
        clearTimeout(safetyTimeout);
        if (isMounted) {
          setShowOnboarding(false);
          setAuthChecked(true);
          setIsInitializing(false);
          // Set navigation ready after error as well, with delay
          setTimeout(() => {
            if (isMounted) {
              setNavigationReady(true);
            }
          }, 300);
        }
      }
    };

    initialize();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimeout);
    };
  }, [storesReady, checkAuth, loadTenant]);

  // Show loading screen during initialization
  if (!storesReady || isInitializing || !authChecked || showOnboarding === null || !navigationReady) {
    return <LoadingScreen />;
  }

  // Show onboarding screen if needed
  if (showOnboarding) {
    return <OnboardingScreen onComplete={() => setShowOnboarding(false)} />;
  }

  // Main navigation with conditional rendering
  // Only render NavigationContainer after bridge is fully ready
  return (
    <NavigationContainer
      onReady={() => {
        console.log('[AttendanceNavigation] Navigation container ready');
      }}
      onStateChange={(state) => {
        const currentRoute = state?.routes?.[state?.index || 0];
        console.log('[AttendanceNavigation] Navigation state changed:', {
          routeName: currentRoute?.name,
          index: state?.index,
        });
      }}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth flow
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          // Main app flow with drawer + tabs
          <RootStack.Screen name="Main" component={DrawerNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  drawerButton: {
    marginLeft: 16,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerButtonText: {
    fontSize: 24,
    color: '#000000',
  },
});

