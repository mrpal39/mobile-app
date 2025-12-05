/**
 * Base Navigation System
 * Reusable navigation structure based on UrbanBuddy pattern
 * 
 * Features:
 * - Single NavigationContainer with conditional rendering
 * - Role-based navigation (employee/admin/manager/hr)
 * - Tab navigation for main screens
 * - Stack navigation for detail screens
 * - Onboarding flow
 * - Authentication flow
 */

import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../store/authStore';
import { useTenantStore } from '../../store/tenantStore';

// Import your screens
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { AttendanceScreen } from '../../features/attendance/screens/AttendanceScreen';
import { ChatListScreen } from '../../features/chat/screens/ChatListScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { BiometricSetupScreen } from '../../features/auth/screens/BiometricSetupScreen';
import { ForgotPasswordScreen } from '../../features/auth/screens/ForgotPasswordScreen';
import { OnboardingScreen, hasCompletedOnboarding } from '../../features/onboarding/screens/OnboardingScreen';
import { LeaveListScreen } from '../../features/leave/screens/LeaveListScreen';
import { AdminPanelScreen } from '../../features/admin/screens/AdminPanelScreen';
import { EmployeesScreen } from '../../features/admin/screens/EmployeesScreen';
import { ReportsScreen } from '../../features/admin/screens/ReportsScreen';
import { LoadingScreen } from '../../shared/components/LoadingScreen';
import { TabBarIcon } from '../../shared/components/TabBarIcon';

// Import additional screens as needed
import { CheckInScreen } from '../../features/attendance/screens/CheckInScreen';
import { ChatDetailScreen } from '../../features/chat/screens/ChatDetailScreen';
import { AttendanceHistoryScreen } from '../../features/attendance/screens/AttendanceHistoryScreen';
import { CreateLeaveRequestScreen } from '../../features/leave/screens/CreateLeaveRequestScreen';
import { LeaveDetailScreen } from '../../features/leave/screens/LeaveDetailScreen';
import { LeaveBalanceScreen } from '../../features/leave/screens/LeaveBalanceScreen';
import { LeaveApprovalScreen } from '../../features/leave/screens/LeaveApprovalScreen';

import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
} from '../../types';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();

// Define user roles
type UserRole = 'employee' | 'admin' | 'manager' | 'hr' | 'super_admin';

/**
 * Employee Tab Navigator
 * Bottom tab navigation for regular employees
 */
const EmployeeTabNavigator = () => {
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
        component={DashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{ title: 'Attendance' }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatListScreen}
        options={{ title: 'Chat' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Settings' }}
      />
      {/* Leave tab hidden from bottom tabs - accessible via drawer */}
      <Tab.Screen
        name="Leave"
        component={LeaveListScreen}
        options={{
          title: 'Leave',
          tabBarButton: () => null, // Hide from tab bar but keep in navigator
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Admin Tab Navigator
 * Bottom tab navigation for admins/managers
 */
const AdminTabNavigator = () => {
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
        component={DashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{ title: 'Attendance' }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatListScreen}
        options={{ title: 'Chat' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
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
 * Base Navigation Component
 * Main navigation component following UrbanBuddy pattern
 * 
 * Single NavigationContainer with conditional rendering based on:
 * - Onboarding status (first launch)
 * - Authentication status
 * - User role (employee/admin/manager/hr)
 */
const BaseNavigation: React.FC = () => {
  const { isAuthenticated, _hasHydrated: authHydrated } = useAuthStore();
  const { _hasHydrated: tenantHydrated } = useTenantStore();
  const [isInitializing, setIsInitializing] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState<boolean | null>(null);
  const [navigationReady, setNavigationReady] = React.useState(false);

  // Wait for stores to be hydrated
  const storesReady = authHydrated && tenantHydrated;

  // Check onboarding status
  React.useEffect(() => {
    if (!storesReady) return;

    const checkOnboarding = async () => {
      try {
        const completed = await hasCompletedOnboarding();
        setShowOnboarding(!completed);
      } catch (error) {
        console.error('[BaseNavigation] Error checking onboarding:', error);
        setShowOnboarding(false);
      }
    };

    checkOnboarding();
  }, [storesReady]);

  // Initialize navigation
  React.useEffect(() => {
    if (!storesReady || showOnboarding === null) return;

    let isMounted = true;

    // Safety timeout
    const safetyTimeout = setTimeout(() => {
      if (isMounted) {
        setIsInitializing(false);
        setNavigationReady(true);
      }
    }, 2000);

    // Initialize with delay
    const initTimer = setTimeout(() => {
      if (isMounted) {
        setIsInitializing(false);
        // Additional delay for NavigationContainer
        setTimeout(() => {
          if (isMounted) {
            setNavigationReady(true);
          }
        }, 300);
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(safetyTimeout);
      clearTimeout(initTimer);
    };
  }, [storesReady, showOnboarding]);

  // Show loading screen during initialization
  if (!storesReady || isInitializing || showOnboarding === null || !navigationReady) {
    return <LoadingScreen />;
  }

  // Show onboarding screen if needed
  if (showOnboarding) {
    return <OnboardingScreen onComplete={() => setShowOnboarding(false)} />;
  }

  // Get user role from auth store
  const user = useAuthStore.getState().user;
  const userRole: UserRole = (user?.role as UserRole) || 'employee';
  const isAdmin = ['admin', 'manager', 'hr', 'super_admin'].includes(userRole);

  return (
    <NavigationContainer
      onReady={() => {
        console.log('[BaseNavigation] Navigation container ready');
      }}
      onStateChange={(state) => {
        const currentRoute = state?.routes?.[state?.index || 0];
        console.log('[BaseNavigation] Navigation state changed:', {
          routeName: currentRoute?.name,
          index: state?.index,
        });
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth flow
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : isAdmin ? (
          // Admin/Manager flow
          <>
            <Stack.Screen name="Main" component={AdminTabNavigator} />
            
            {/* Additional admin screens */}
            <Stack.Screen 
              name="AdminPanel" 
              component={AdminPanelScreen}
              options={{ headerShown: true, title: 'Admin Panel' }}
            />
            <Stack.Screen 
              name="Employees" 
              component={EmployeesScreen}
              options={{ headerShown: true, title: 'Employees' }}
            />
            <Stack.Screen 
              name="Reports" 
              component={ReportsScreen}
              options={{ headerShown: true, title: 'Reports' }}
            />
            
            {/* Common screens */}
            <Stack.Screen 
              name="CheckIn" 
              component={CheckInScreen}
              options={{ headerShown: true, title: 'Check In' }}
            />
            <Stack.Screen 
              name="ChatDetail" 
              component={ChatDetailScreen}
              options={{ headerShown: true, title: 'Conversation' }}
            />
            <Stack.Screen 
              name="AttendanceDetail" 
              component={AttendanceHistoryScreen}
              options={{ headerShown: true, title: 'Attendance Detail' }}
            />
            <Stack.Screen 
              name="CreateLeaveRequest" 
              component={CreateLeaveRequestScreen}
              options={{ headerShown: true, title: 'New Leave Request' }}
            />
            <Stack.Screen 
              name="LeaveDetail" 
              component={LeaveDetailScreen}
              options={{ headerShown: true, title: 'Leave Details' }}
            />
            <Stack.Screen 
              name="LeaveBalance" 
              component={LeaveBalanceScreen}
              options={{ headerShown: true, title: 'Leave Balance' }}
            />
            <Stack.Screen 
              name="LeaveApproval" 
              component={LeaveApprovalScreen}
              options={{ headerShown: true, title: 'Leave Approvals' }}
            />
          </>
        ) : (
          // Employee flow
          <>
            <Stack.Screen name="Main" component={EmployeeTabNavigator} />
            
            {/* Common employee screens */}
            <Stack.Screen 
              name="CheckIn" 
              component={CheckInScreen}
              options={{ headerShown: true, title: 'Check In' }}
            />
            <Stack.Screen 
              name="ChatDetail" 
              component={ChatDetailScreen}
              options={{ headerShown: true, title: 'Conversation' }}
            />
            <Stack.Screen 
              name="AttendanceDetail" 
              component={AttendanceHistoryScreen}
              options={{ headerShown: true, title: 'Attendance Detail' }}
            />
            <Stack.Screen 
              name="CreateLeaveRequest" 
              component={CreateLeaveRequestScreen}
              options={{ headerShown: true, title: 'New Leave Request' }}
            />
            <Stack.Screen 
              name="LeaveDetail" 
              component={LeaveDetailScreen}
              options={{ headerShown: true, title: 'Leave Details' }}
            />
            <Stack.Screen 
              name="LeaveBalance" 
              component={LeaveBalanceScreen}
              options={{ headerShown: true, title: 'Leave Balance' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default BaseNavigation;

