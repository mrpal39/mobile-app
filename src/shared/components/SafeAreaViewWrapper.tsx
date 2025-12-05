/**
 * SafeAreaView Wrapper
 * Handles SafeAreaView initialization in bridgeless mode
 * Uses regular View to avoid native module initialization issues
 */

import React from 'react';
import { View, ViewStyle, Platform, StatusBar } from 'react-native';

interface SafeAreaViewWrapperProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

export const SafeAreaViewWrapper: React.FC<SafeAreaViewWrapperProps> = ({
  style,
  children,
}) => {
  // Use regular View with StatusBar height padding to avoid native module issues
  // This prevents "native module before CatalystInstance" errors in bridgeless mode
  const safeAreaStyle: ViewStyle = {
    ...style,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  };

  return (
    <View style={safeAreaStyle}>
      {children}
    </View>
  );
};

