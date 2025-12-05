/**
 * Tab Bar Icon Component
 * Custom tab bar icons for bottom navigation
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TabBarIconProps {
  route: string;
  focused: boolean;
  color: string;
  size: number;
}

// Simple icon component (replace with actual icons from react-native-vector-icons)
// Supports both route names and icon names for drawer menu
export const TabBarIcon: React.FC<TabBarIconProps> = ({ route, focused, color, size }) => {
  const getIcon = () => {
    // Map route/icon names to emoji icons
    const iconMap: Record<string, string> = {
      // Tab routes
      Dashboard: '📊',
      Attendance: '⏰',
      Leave: '📅',
      Chat: '💬',
      Profile: '👤',
      // Drawer menu icons
      home: '🏠',
      calendar: '📅',
      briefcase: '💼',
      'message-circle': '💬',
      user: '👤',
      settings: '⚙️',
      users: '👥',
      'bar-chart': '📊',
      'file-text': '📄',
      bell: '🔔',
      'help-circle': '❓',
      'log-out': '🚪',
    };

    return iconMap[route] || '•';
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.icon, { color, fontSize: size }]}>{getIcon()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    textAlign: 'center',
  },
});

