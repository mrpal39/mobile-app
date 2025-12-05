/**
 * Main Navigator
 * Navigation structure for authenticated users
 * Now uses DrawerNavigator which wraps TabNavigator
 */

import React from 'react';
import { DrawerNavigator } from './DrawerNavigator';

/**
 * Main Navigator
 * Wraps the DrawerNavigator which contains TabNavigator
 * This provides the drawer sidebar + bottom tabs combination
 */
export const MainNavigator: React.FC = () => {
  return <DrawerNavigator />;
};
