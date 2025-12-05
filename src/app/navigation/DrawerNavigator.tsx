/**
 * Drawer Navigator
 * Drawer navigation wrapper that integrates with Tab Navigator
 */

import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { CustomDrawerContent } from '../../shared/components/CustomDrawerContent';
import { MainTabNavigator } from './MainTabNavigator';
import { AdminPanelScreen } from '../../features/admin/screens/AdminPanelScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { EmployeesScreen } from '../../features/admin/screens/EmployeesScreen';
import { ReportsScreen } from '../../features/admin/screens/ReportsScreen';
import { DocumentsScreen } from '../../features/documents/screens/DocumentsScreen';
import { NotificationsScreen } from '../../features/notifications/screens/NotificationsScreen';
import { HelpScreen } from '../../features/help/screens/HelpScreen';
import type { DrawerParamList } from '../../types';

const Drawer = createDrawerNavigator<DrawerParamList>();

/**
 * Drawer Navigator Component
 * Main drawer navigation that wraps the tab navigator and additional screens
 */
export const DrawerNavigator: React.FC = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front', // 'front' | 'back' | 'slide' | 'permanent'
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
        // Android-specific options
        drawerHideStatusBarOnOpen: false,
        drawerStatusBarAnimation: 'slide',
        // iOS-specific options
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

