/**
 * Authentication Navigator
 * Navigation stack for authentication screens
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { BiometricSetupScreen } from '../../features/auth/screens/BiometricSetupScreen';
import { ForgotPasswordScreen } from '../../features/auth/screens/ForgotPasswordScreen';
import type { AuthStackParamList } from '../../types';

const Stack = createStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => {
  console.log('[AuthNavigator] Rendering');
  
  React.useEffect(() => {
    console.log('[AuthNavigator] Mounted');
    return () => {
      console.log('[AuthNavigator] Unmounted');
    };
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationTypeForReplace: 'push',
      }}
      initialRouteName="Login"
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
};

