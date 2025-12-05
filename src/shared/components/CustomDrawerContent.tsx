/**
 * Custom Drawer Content Component
 * Custom drawer UI with avatar, tenant name, role, and role-based menu items
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useAuthStore } from '../../store/authStore';
import { useTenantStore } from '../../store/tenantStore';
import { getMenuItemsByRole } from '../../config/navigationMenu';
import type { UserRole } from '../../config/constants';
import type { DrawerParamList, MainTabParamList } from '../../types';
import { TabBarIcon } from './TabBarIcon';

interface DrawerMenuItemProps {
  label: string;
  icon: string;
  onPress: () => void;
  isActive?: boolean;
  badge?: number;
}

/**
 * Individual drawer menu item component
 */
const DrawerMenuItem: React.FC<DrawerMenuItemProps> = ({
  label,
  icon,
  onPress,
  isActive = false,
  badge,
}) => {
  return (
    <TouchableOpacity
      style={[styles.menuItem, isActive && styles.menuItemActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemContent}>
        <View style={styles.menuItemIcon}>
          <TabBarIcon route={icon} focused={isActive} color={isActive ? '#007AFF' : '#8E8E93'} size={24} />
        </View>
        <Text style={[styles.menuItemLabel, isActive && styles.menuItemLabelActive]}>
          {label}
        </Text>
        {badge !== undefined && badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

/**
 * Drawer header with user info
 */
const DrawerHeader: React.FC = () => {
  const { user } = useAuthStore();
  const { currentTenant } = useTenantStore();

  const fullName = user
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email
    : 'Guest User';

  const roleDisplay = user?.role
    ? user.role
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : 'Employee';

  const avatarUri = user?.avatar || undefined;

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </Text>
            </View>
          )}
        </View>

        {/* User Info */}
        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {fullName}
          </Text>
          <Text style={styles.userEmail} numberOfLines={1}>
            {user?.email || 'user@example.com'}
          </Text>
          {currentTenant && (
            <View style={styles.tenantContainer}>
              <Text style={styles.tenantLabel}>Tenant:</Text>
              <Text style={styles.tenantName} numberOfLines={1}>
                {currentTenant.name}
              </Text>
            </View>
          )}
          <View style={styles.roleContainer}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{roleDisplay}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

/**
 * Main Custom Drawer Content Component
 */
export const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { user, logout } = useAuthStore();
  const { navigation, state } = props;
  const currentRoute = state.routes[state.index]?.name;

  const userRole: UserRole = (user?.role as UserRole) || 'employee';
  const menuSections = getMenuItemsByRole(userRole);

  const handleMenuItemPress = (route: string) => {
    // Close drawer first
    navigation.closeDrawer();
    
    // Small delay to ensure drawer closes before navigation
    setTimeout(() => {
      // Navigate to the route
      // For MainTabs screens, navigate to MainTabs with screen param
      if (route === 'Dashboard' || route === 'Attendance' || route === 'Chat' || route === 'Profile' || route === 'Leave') {
        // Navigate to MainTabs first, then to the specific tab
        navigation.navigate('MainTabs', {
          screen: route as keyof MainTabParamList,
        });
      } else {
        // Navigate to drawer screens directly
        navigation.navigate(route as keyof DrawerParamList);
      }
    }, 100);
  };

  const handleLogout = async () => {
    try {
      await logout();
      // Navigation will be handled by RootNavigator based on auth state
    } catch (error) {
      console.error('[CustomDrawerContent] Logout error:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header with user info */}
      <DrawerHeader />

      {/* Menu Items */}
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {menuSections.map((section) => (
          <View key={section.id} style={styles.section}>
            {section.title ? (
              <Text style={styles.sectionTitle}>{section.title}</Text>
            ) : null}
            {section.items.map((item) => {
              // Skip divider items (they're handled separately)
              if (item.divider) {
                return <View key={item.id} style={styles.divider} />;
              }

              const isActive = currentRoute === item.route;
              return (
                <DrawerMenuItem
                  key={item.id}
                  label={item.label}
                  icon={item.icon}
                  onPress={() => handleMenuItemPress(item.route)}
                  isActive={isActive}
                  badge={item.badge}
                />
              );
            })}
          </View>
        ))}
      </DrawerContentScrollView>

      {/* Footer with Logout */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <TabBarIcon route="log-out" focused={false} color="#FF3B30" size={24} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  header: {
    backgroundColor: '#007AFF',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E5E5EA',
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#007AFF',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  tenantContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tenantLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    marginRight: 4,
  },
  tenantName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
    flex: 1,
  },
  roleContainer: {
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 8,
    letterSpacing: 0.5,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemActive: {
    backgroundColor: '#F0F8FF',
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemIcon: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuItemLabel: {
    fontSize: 16,
    color: '#000000',
    flex: 1,
  },
  menuItemLabelActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  logoutText: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '500',
    marginLeft: 12,
  },
});

