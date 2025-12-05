# React Native Navigation System Guide

## Overview

This document provides comprehensive documentation for the production-grade navigation system implemented in the Attendance Management mobile app. The system combines **Drawer Navigation** and **Bottom Tab Navigation** with role-based access control.

## Architecture

### Navigation Structure

```
RootNavigator
├── AuthNavigator (Unauthenticated)
└── MainNavigator (Authenticated)
    └── DrawerNavigator
        ├── MainTabNavigator (Bottom Tabs)
        │   ├── Dashboard (Tab)
        │   ├── Attendance (Tab + Stack)
        │   ├── Chat (Tab + Stack)
        │   └── Profile (Tab)
        └── Additional Drawer Screens
            ├── AdminPanel
            ├── Employees
            ├── Reports
            ├── Documents
            ├── Settings
            ├── Notifications
            └── Help
```

## File Structure

```
src/
├── app/
│   └── navigation/
│       ├── RootNavigator.tsx          # Root navigation container
│       ├── AuthNavigator.tsx          # Authentication flow
│       ├── MainNavigator.tsx          # Main app navigation (wraps Drawer)
│       ├── DrawerNavigator.tsx        # Drawer navigation setup
│       └── MainTabNavigator.tsx        # Bottom tab navigation
├── config/
│   └── navigationMenu.ts             # Menu configuration & role logic
├── shared/
│   └── components/
│       ├── CustomDrawerContent.tsx    # Custom drawer UI
│       ├── ScreenHeader.tsx           # Reusable screen header
│       └── TabBarIcon.tsx             # Tab bar icons
└── features/
    ├── admin/
    │   └── screens/
    │       ├── AdminPanelScreen.tsx
    │       ├── EmployeesScreen.tsx
    │       └── ReportsScreen.tsx
    ├── settings/
    │   └── screens/
    │       └── SettingsScreen.tsx
    └── ... (other feature screens)
```

## Key Components

### 1. DrawerNavigator

The main drawer navigator that wraps the tab navigator and provides access to additional screens.

**Location:** `src/app/navigation/DrawerNavigator.tsx`

**Features:**
- Custom drawer content with user info
- Role-based menu items
- Integration with tab navigator
- Android and iOS optimized gestures

**Usage:**
```typescript
import { DrawerNavigator } from './DrawerNavigator';

// Used in MainNavigator
export const MainNavigator = () => <DrawerNavigator />;
```

### 2. MainTabNavigator

Bottom tab navigation with 4 main tabs: Home, Attendance, Chat, Settings.

**Location:** `src/app/navigation/MainTabNavigator.tsx`

**Tabs:**
- **Dashboard** - Main home screen
- **Attendance** - Attendance stack (List, CheckIn, Detail)
- **Chat** - Chat stack (List, Detail)
- **Profile** - User profile screen
- **Leave** - Hidden from tabs, accessible via drawer

### 3. CustomDrawerContent

Custom drawer UI component with:
- User avatar and information
- Tenant name display
- Role badge
- Role-based menu items
- Logout functionality

**Location:** `src/shared/components/CustomDrawerContent.tsx`

**Features:**
- Dynamic menu based on user role
- Active route highlighting
- Badge support for notifications
- Section grouping (Main, Admin, Settings)

### 4. Navigation Menu Configuration

Centralized menu configuration with role-based filtering.

**Location:** `src/config/navigationMenu.ts`

**Key Functions:**
- `getMenuItemsByRole(role)` - Get filtered menu items by role
- `hasRouteAccess(role, route)` - Check route access

**Menu Structure:**
```typescript
interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
  badge?: number;
  divider?: boolean;
  section?: string;
}
```

## Role-Based Access Control

### Roles

- `super_admin` - Full system access
- `admin` - Organization admin access
- `manager` - Department/team management
- `hr` - Human resources access
- `employee` - Basic employee access

### Menu Visibility

| Menu Item | super_admin | admin | manager | hr | employee |
|-----------|-------------|-------|---------|----|----------|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Attendance | ✅ | ✅ | ✅ | ✅ | ✅ |
| Leave | ✅ | ✅ | ✅ | ✅ | ✅ |
| Chat | ✅ | ✅ | ✅ | ✅ | ✅ |
| Profile | ✅ | ✅ | ✅ | ✅ | ✅ |
| Admin Panel | ✅ | ✅ | ❌ | ❌ | ❌ |
| Employees | ✅ | ✅ | ✅ | ✅ | ❌ |
| Reports | ✅ | ✅ | ✅ | ✅ | ❌ |
| Documents | ✅ | ✅ | ✅ | ✅ | ✅ |
| Settings | ✅ | ✅ | ✅ | ✅ | ✅ |

### Implementation

Menu items are filtered in `getMenuItemsByRole()`:

```typescript
const menuSections = getMenuItemsByRole(userRole);
// Returns filtered and grouped menu items
```

## Usage Examples

### Adding a New Screen

1. **Create the screen component:**
```typescript
// src/features/feature-name/screens/FeatureScreen.tsx
export const FeatureScreen: React.FC = () => {
  return (
    <View>
      <Text>Feature Screen</Text>
    </View>
  );
};
```

2. **Add to DrawerNavigator:**
```typescript
// src/app/navigation/DrawerNavigator.tsx
import { FeatureScreen } from '../../features/feature-name/screens/FeatureScreen';

<Drawer.Screen
  name="Feature"
  component={FeatureScreen}
  options={{
    drawerLabel: 'Feature',
    drawerItemStyle: { display: 'none' }, // Handled by custom drawer
  }}
/>
```

3. **Add to menu configuration:**
```typescript
// src/config/navigationMenu.ts
{
  id: 'feature',
  label: 'Feature',
  icon: 'feature-icon',
  route: 'Feature',
  roles: ['super_admin', 'admin', 'employee'],
}
```

4. **Update TypeScript types:**
```typescript
// src/types/index.ts
export type DrawerParamList = {
  // ... existing
  Feature: undefined;
};
```

### Using Screen Header

```typescript
import { ScreenHeader } from '../../shared/components/ScreenHeader';

export const MyScreen: React.FC = () => {
  return (
    <View>
      <ScreenHeader 
        title="My Screen" 
        subtitle="Description"
        showDrawerToggle={true}
      />
      {/* Screen content */}
    </View>
  );
};
```

### Programmatic Navigation

```typescript
import { useNavigation } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { DrawerParamList } from '../types';

const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();

// Navigate to drawer screen
navigation.navigate('AdminPanel');

// Navigate to tab screen
navigation.navigate('MainTabs', {
  screen: 'Dashboard',
});

// Open/close drawer
navigation.openDrawer();
navigation.closeDrawer();
```

## Best Practices

### 1. Navigation Structure

- **Keep navigation hierarchy shallow** - Avoid deep nesting
- **Use stack navigators for related screens** - Group by feature
- **Separate concerns** - Drawer for global navigation, Tabs for primary actions

### 2. Performance

- **Lazy load screens** - Use `React.lazy()` for heavy screens
- **Memoize navigation callbacks** - Use `useCallback` for handlers
- **Optimize drawer rendering** - Only render visible menu items

### 3. Type Safety

- **Always update TypeScript types** - Keep `DrawerParamList` and `MainTabParamList` in sync
- **Use typed navigation hooks** - `useNavigation<DrawerNavigationProp<DrawerParamList>>()`
- **Type route params** - Define param types for each screen

### 4. User Experience

- **Consistent navigation patterns** - Follow platform conventions
- **Clear visual feedback** - Highlight active routes
- **Smooth transitions** - Use appropriate animations
- **Accessibility** - Add proper labels and hints

### 5. Code Organization

- **Feature-based structure** - Group screens by feature
- **Reusable components** - Extract common UI patterns
- **Centralized configuration** - Keep menu config in one place
- **Separation of concerns** - Navigation logic separate from business logic

## Troubleshooting

### Common Issues

#### 1. Drawer Not Opening

**Symptoms:** Drawer doesn't respond to swipe or button press

**Solutions:**
- Check `react-native-gesture-handler` is properly installed
- Verify `react-native-reanimated` is configured in `babel.config.js`
- Ensure `GestureHandlerRootView` wraps the app (if needed)
- Check Android manifest permissions

**Babel Config:**
```javascript
// babel.config.js
module.exports = {
  plugins: [
    'react-native-reanimated/plugin', // Must be last
  ],
};
```

#### 2. Navigation Type Errors

**Symptoms:** TypeScript errors when navigating

**Solutions:**
- Update `DrawerParamList` type with new routes
- Use proper navigation prop types
- Check route names match exactly

```typescript
// Correct
navigation.navigate('AdminPanel');

// Incorrect - route doesn't exist in type
navigation.navigate('NonExistentRoute'); // TypeScript error
```

#### 3. Menu Items Not Showing

**Symptoms:** Menu items missing for certain roles

**Solutions:**
- Verify user role in auth store
- Check menu configuration includes role
- Ensure `getMenuItemsByRole()` is called correctly
- Check for typos in role names

#### 4. Tab Navigation Not Working

**Symptoms:** Tabs don't switch or show wrong content

**Solutions:**
- Verify tab navigator is properly nested in drawer
- Check screen components are correctly imported
- Ensure tab routes match `MainTabParamList`
- Verify `MainTabs` is the drawer's initial route

#### 5. Android Build Issues

**Symptoms:** App crashes or navigation doesn't work on Android

**Solutions:**
- **Check MainActivity.java:**
```java
// android/app/src/main/java/.../MainActivity.java
import com.swmansion.gesturehandler.react.RNGestureHandlerEnabledRootView;

public class MainActivity extends ReactActivity {
  @Override
  protected ReactActivityDelegate createReactActivityDelegate() {
    return new ReactActivityDelegate(this, getMainComponentName()) {
      @Override
      protected ReactRootView createRootView() {
        return new RNGestureHandlerEnabledRootView(MainActivity.this);
      }
    };
  }
}
```

- **Verify dependencies:**
```bash
npm install react-native-gesture-handler react-native-reanimated
cd android && ./gradlew clean
```

- **Check ProGuard rules** (if using):
```
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.reanimated.** { *; }
```

#### 6. iOS Build Issues

**Symptoms:** Navigation gestures not working on iOS

**Solutions:**
- Run `pod install` in `ios/` directory
- Check `Podfile` includes required pods
- Verify `react-native-gesture-handler` is linked
- Clean build: `cd ios && xcodebuild clean`

#### 7. Deep Linking Issues

**Symptoms:** Deep links don't navigate correctly

**Solutions:**
- Configure linking in `NavigationContainer`
- Update `android/app/src/main/AndroidManifest.xml`
- Update `ios/Info.plist` with URL schemes
- Test with `npx react-native run-android --url "yourapp://screen"`

### Debugging Tips

1. **Enable Navigation Logging:**
```typescript
<NavigationContainer
  onStateChange={(state) => {
    console.log('Navigation State:', JSON.stringify(state, null, 2));
  }}
>
```

2. **Check Navigation State:**
```typescript
const navigation = useNavigation();
console.log('Current Route:', navigation.getState());
```

3. **Monitor Drawer State:**
```typescript
import { useDrawerStatus } from '@react-navigation/drawer';

const isDrawerOpen = useDrawerStatus() === 'open';
```

## Suggested Enhancements

### 1. Icon Library Integration

Replace emoji icons with a proper icon library:

```bash
npm install react-native-vector-icons
# or
npm install @expo/vector-icons
```

**Update TabBarIcon:**
```typescript
import Icon from 'react-native-vector-icons/MaterialIcons';

export const TabBarIcon = ({ route, focused, color, size }) => {
  const iconMap = {
    Dashboard: 'dashboard',
    Attendance: 'access-time',
    Chat: 'chat',
    Profile: 'person',
  };
  
  return <Icon name={iconMap[route]} size={size} color={color} />;
};
```

### 2. Badge System

Implement notification badges:

```typescript
// In CustomDrawerContent
const { unreadCount } = useNotificationsStore();

// Update menu items with badges
const menuItems = menuSections.map(section => ({
  ...section,
  items: section.items.map(item => ({
    ...item,
    badge: item.id === 'notifications' ? unreadCount : undefined,
  })),
}));
```

### 3. Search Functionality

Add search to drawer menu:

```typescript
const [searchQuery, setSearchQuery] = useState('');

const filteredMenu = menuSections.map(section => ({
  ...section,
  items: section.items.filter(item =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  ),
}));
```

### 4. Recent/Favorite Items

Track and display frequently used menu items:

```typescript
interface MenuItem {
  // ... existing
  isFavorite?: boolean;
  lastAccessed?: number;
}

// Sort by favorites and recent access
const sortedItems = items.sort((a, b) => {
  if (a.isFavorite && !b.isFavorite) return -1;
  if (!a.isFavorite && b.isFavorite) return 1;
  return (b.lastAccessed || 0) - (a.lastAccessed || 0);
});
```

### 5. Dark Mode Support

Add theme support to drawer:

```typescript
import { useColorScheme } from 'react-native';

const isDark = useColorScheme() === 'dark';

const styles = StyleSheet.create({
  container: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
  },
  // ... other styles
});
```

### 6. Animation Customization

Customize drawer animations:

```typescript
<Drawer.Navigator
  screenOptions={{
    drawerType: 'slide',
    drawerStyle: {
      width: 280,
    },
    overlayColor: 'rgba(0, 0, 0, 0.5)',
    drawerAnimationType: 'slide', // or 'fade', 'none'
  }}
>
```

### 7. Multi-Tenant Support

Enhance tenant switching in drawer:

```typescript
const { tenantList, switchTenant } = useTenantStore();

// Add tenant switcher in drawer header
<TouchableOpacity onPress={() => setShowTenantPicker(true)}>
  <Text>{currentTenant.name}</Text>
  <Text>Switch Tenant</Text>
</TouchableOpacity>
```

### 8. Analytics Integration

Track navigation events:

```typescript
import analytics from '@react-native-firebase/analytics';

navigation.addListener('focus', () => {
  analytics().logScreenView({
    screen_name: route.name,
    screen_class: route.name,
  });
});
```

## Testing

### Unit Tests

```typescript
// __tests__/navigationMenu.test.ts
import { getMenuItemsByRole, hasRouteAccess } from '../config/navigationMenu';

describe('Navigation Menu', () => {
  it('should filter menu items by role', () => {
    const items = getMenuItemsByRole('admin');
    expect(items).toBeDefined();
    expect(items[0].items.some(item => item.id === 'admin-panel')).toBe(true);
  });

  it('should check route access', () => {
    expect(hasRouteAccess('admin', 'AdminPanel')).toBe(true);
    expect(hasRouteAccess('employee', 'AdminPanel')).toBe(false);
  });
});
```

### Integration Tests

```typescript
// __tests__/DrawerNavigator.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { DrawerNavigator } from '../app/navigation/DrawerNavigator';

describe('DrawerNavigator', () => {
  it('should render drawer', () => {
    const { getByText } = render(<DrawerNavigator />);
    expect(getByText('Dashboard')).toBeDefined();
  });
});
```

## Conclusion

This navigation system provides a robust, scalable foundation for the Attendance Management mobile app. It follows React Navigation best practices, implements role-based access control, and maintains type safety throughout.

For questions or issues, refer to:
- [React Navigation Documentation](https://reactnavigation.org/)
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)

---

**Last Updated:** November 2024
**Version:** 1.0.0

