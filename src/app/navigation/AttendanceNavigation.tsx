/**
 * Attendance Navigation
 * Unified navigation structure following urbanbuddy pattern
 * Single NavigationContainer with conditional rendering based on auth state and user role
 */

import React, { useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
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

  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [navigationMountReady, setNavigationMountReady] = useState(false);

  useEffect(() => {
    if (!authHydrated || !tenantHydrated) {
      return;
    }

    let mounted = true;

    const initialize = async () => {
      try {
        const onboardingCompleted = await hasCompletedOnboarding();
        if (!mounted) return;
        setShowOnboarding(!onboardingCompleted);

        await checkAuth();
        if (!mounted) return;

        const authed = useAuthStore.getState().isAuthenticated;
        if (authed) {
          await loadTenant();
          if (!mounted) return;
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[AttendanceNavigation] init error:', error);
        }
      } finally {
        if (!mounted) return;
        setLoading(false);
        InteractionManager.runAfterInteractions(() => {
          requestAnimationFrame(() => {
            if (mounted) {
              setNavigationMountReady(true);
            }
          });
        });
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, [authHydrated, tenantHydrated, checkAuth, loadTenant]);

  const shouldShowLoader = loading || showOnboarding === null || !navigationMountReady;
  if (shouldShowLoader) {
    return <LoadingScreen />;
  }

  if (showOnboarding) {
    return <OnboardingScreen onComplete={() => setShowOnboarding(false)} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          ) : (
            <RootStack.Screen name="Main" component={DrawerNavigator} />
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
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

