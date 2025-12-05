/**
 * Main Tab Navigator
 * Bottom tab navigation with stack navigators for each tab
 * This is extracted from MainNavigator to be used inside DrawerNavigator
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { DrawerActions, useNavigation } from '@react-navigation/native';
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
import type {
  MainTabParamList,
  AttendanceStackParamList,
  ChatStackParamList,
  LeaveStackParamList,
} from '../../types';
import { TabBarIcon } from '../../shared/components/TabBarIcon';

const Tab = createBottomTabNavigator<MainTabParamList>();
const AttendanceStack = createStackNavigator<AttendanceStackParamList>();
const ChatStack = createStackNavigator<ChatStackParamList>();
const LeaveStack = createStackNavigator<LeaveStackParamList>();
const DashboardStack = createStackNavigator<{ Dashboard: undefined }>();
const ProfileStack = createStackNavigator<{ Profile: undefined }>();

/**
 * Header with drawer toggle button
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
export const MainTabNavigator: React.FC = () => {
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
      {/* Leave tab removed from bottom tabs - accessible via drawer */}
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

