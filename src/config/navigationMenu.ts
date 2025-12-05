/**
 * Navigation Menu Configuration
 * Role-based menu items configuration for drawer navigation
 */

import type { UserRole } from './constants';

export interface MenuItem {
  id: string;
  label: string;
  icon: string; // Icon name for TabBarIcon or custom icon component
  route: string;
  roles: UserRole[]; // Roles that can access this menu item
  badge?: number; // Optional badge count
  divider?: boolean; // Add divider before this item
  section?: string; // Group items by section
}

export interface MenuSection {
  id: string;
  title: string;
  items: MenuItem[];
}

/**
 * All available menu items
 * Add new menu items here and they will be filtered by role
 */
export const MENU_ITEMS: MenuItem[] = [
  // Main Navigation
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'home',
    route: 'Dashboard',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: 'calendar',
    route: 'Attendance',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
  },
  {
    id: 'leave',
    label: 'Leave',
    icon: 'briefcase',
    route: 'Leave',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
  },
  {
    id: 'chat',
    label: 'Chat',
    icon: 'message-circle',
    route: 'Chat',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'user',
    route: 'Profile',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
  },

  // Divider
  {
    id: 'divider-1',
    label: '',
    icon: '',
    route: '',
    roles: [],
    divider: true,
  },

  // Admin Section
  {
    id: 'admin-panel',
    label: 'Admin Panel',
    icon: 'settings',
    route: 'AdminPanel',
    roles: ['super_admin', 'admin'],
    section: 'admin',
  },
  {
    id: 'employees',
    label: 'Employees',
    icon: 'users',
    route: 'Employees',
    roles: ['super_admin', 'admin', 'hr', 'manager'],
    section: 'admin',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'bar-chart',
    route: 'Reports',
    roles: ['super_admin', 'admin', 'hr', 'manager'],
    section: 'admin',
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: 'file-text',
    route: 'Documents',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
    section: 'admin',
  },

  // Divider
  {
    id: 'divider-2',
    label: '',
    icon: '',
    route: '',
    roles: [],
    divider: true,
  },

  // Settings Section
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    route: 'Settings',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
    section: 'settings',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'bell',
    route: 'Notifications',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
    section: 'settings',
  },
  {
    id: 'help',
    label: 'Help & Support',
    icon: 'help-circle',
    route: 'Help',
    roles: ['super_admin', 'admin', 'manager', 'employee', 'hr'],
    section: 'settings',
  },
];

/**
 * Get menu items filtered by user role
 * @param role - User role
 * @returns Filtered menu items grouped by sections
 */
export const getMenuItemsByRole = (role: UserRole): MenuSection[] => {
  // Filter items by role
  const filteredItems = MENU_ITEMS.filter(
    (item) => item.roles.includes(role) || item.divider
  );

  // Group items by section
  const sections: Record<string, MenuItem[]> = {
    main: [],
    admin: [],
    settings: [],
    other: [],
  };

  filteredItems.forEach((item) => {
    if (item.divider) {
      // Dividers are added to the current section
      return;
    }

    const section = item.section || 'main';
    if (!sections[section]) {
      sections[section] = [];
    }
    sections[section].push(item);
  });

  // Build section array with dividers
  const result: MenuSection[] = [];

  // Main section
  if (sections.main.length > 0) {
    result.push({
      id: 'main',
      title: '',
      items: sections.main,
    });
  }

  // Admin section (only if has items)
  if (sections.admin.length > 0) {
    result.push({
      id: 'admin',
      title: 'Administration',
      items: sections.admin,
    });
  }

  // Settings section
  if (sections.settings.length > 0) {
    result.push({
      id: 'settings',
      title: 'Settings',
      items: sections.settings,
    });
  }

  // Other section
  if (sections.other.length > 0) {
    result.push({
      id: 'other',
      title: '',
      items: sections.other,
    });
  }

  return result;
};

/**
 * Check if user has access to a specific route
 * @param role - User role
 * @param route - Route name
 * @returns boolean
 */
export const hasRouteAccess = (role: UserRole, route: string): boolean => {
  const item = MENU_ITEMS.find((item) => item.route === route);
  if (!item) return false;
  return item.roles.includes(role);
};

