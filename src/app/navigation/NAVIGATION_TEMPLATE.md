# Base Navigation System - UrbanBuddy Pattern

## Overview

This navigation system is based on the UrbanBuddy routing pattern, adapted for the Attendance Management System. It provides:

- ✅ Single NavigationContainer with conditional rendering
- ✅ Role-based navigation (employee/admin/manager/hr)
- ✅ Tab navigation for main screens
- ✅ Stack navigation for detail screens
- ✅ Onboarding flow
- ✅ Authentication flow

## File Structure

```
src/app/navigation/
├── BaseNavigation.tsx      # Main navigation component (UrbanBuddy pattern)
├── AttendanceNavigation.tsx # Original attendance navigation
└── NAVIGATION_TEMPLATE.md   # This file
```

## Key Features

### 1. Conditional Rendering

The navigation automatically shows different screens based on:
- **Onboarding Status**: First launch → Onboarding screen
- **Authentication Status**: Not authenticated → Auth flow
- **User Role**: Employee vs Admin/Manager → Different tab navigators

### 2. Role-Based Navigation

#### Employee Flow
- Dashboard Tab
- Attendance Tab
- Chat Tab
- Profile Tab
- Leave (accessible via drawer)

#### Admin/Manager Flow
- Dashboard Tab
- Attendance Tab
- Chat Tab
- Profile Tab
- Additional screens: Admin Panel, Employees, Reports

### 3. Tab Navigators

Two separate tab navigators:
- `EmployeeTabNavigator`: For regular employees
- `AdminTabNavigator`: For admins/managers

### 4. Stack Navigation

Detail screens are added to the stack:
- CheckIn
- ChatDetail
- AttendanceDetail
- LeaveDetail
- LeaveBalance
- LeaveApproval (admin only)
- AdminPanel (admin only)
- Employees (admin only)
- Reports (admin only)

## Usage

### Basic Usage

```typescript
import BaseNavigation from './navigation/BaseNavigation';

// In your App.tsx
export const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BaseNavigation />
    </GestureHandlerRootView>
  );
};
```

### Customization

1. **Add New Screens**:
   ```typescript
   // Import your screen
   import { NewScreen } from '../../features/new/screens/NewScreen';
   
   // Add to stack
   <Stack.Screen 
     name="NewScreen" 
     component={NewScreen}
     options={{ headerShown: true, title: 'New Screen' }}
   />
   ```

2. **Modify Tab Navigator**:
   ```typescript
   // In EmployeeTabNavigator or AdminTabNavigator
   <Tab.Screen
     name="NewTab"
     component={NewScreen}
     options={{ title: 'New Tab' }}
   />
   ```

3. **Change User Roles**:
   ```typescript
   // Modify the isAdmin check
   const isAdmin = ['admin', 'manager', 'hr', 'super_admin'].includes(userRole);
   ```

## Navigation Flow

```
NavigationContainer
└── Stack.Navigator
    ├── Onboarding (if first launch)
    ├── Auth Flow (if not authenticated)
    │   └── AuthStack.Navigator
    │       ├── Login
    │       ├── BiometricSetup
    │       └── ForgotPassword
    └── Main Flow (if authenticated)
        ├── Employee Flow
        │   ├── EmployeeTabNavigator
        │   │   ├── Dashboard Tab
        │   │   ├── Attendance Tab
        │   │   ├── Chat Tab
        │   │   └── Profile Tab
        │   └── Stack Screens
        │       ├── CheckIn
        │       ├── ChatDetail
        │       ├── AttendanceDetail
        │       └── Leave screens
        └── Admin Flow
            ├── AdminTabNavigator
            │   ├── Dashboard Tab
            │   ├── Attendance Tab
            │   ├── Chat Tab
            │   └── Profile Tab
            └── Stack Screens
                ├── AdminPanel
                ├── Employees
                ├── Reports
                └── All employee screens
```

## State Management

The navigation uses:
- `useAuthStore`: For authentication state and user info
- `useTenantStore`: For tenant information
- `AsyncStorage`: For onboarding status

## Comparison with UrbanBuddy

| Feature | UrbanBuddy | BaseNavigation (Attendance) |
|---------|-----------|----------------------------|
| Pattern | ✅ Same | ✅ Same |
| Conditional Rendering | ✅ Yes | ✅ Yes |
| Role-Based | customer/provider | employee/admin |
| Tab Navigation | ✅ Yes | ✅ Yes |
| Stack Navigation | ✅ Yes | ✅ Yes |
| Onboarding | ✅ Yes | ✅ Yes |
| Auth Flow | ✅ Yes | ✅ Yes |

## Benefits

1. **Consistent Pattern**: Same structure as UrbanBuddy
2. **Easy to Maintain**: Single file for navigation logic
3. **Role-Based**: Automatic screen routing based on user role
4. **Type-Safe**: Full TypeScript support
5. **Scalable**: Easy to add new screens and flows

## Migration from AttendanceNavigation

If you want to switch from `AttendanceNavigation` to `BaseNavigation`:

1. Update `App.tsx`:
   ```typescript
   // Before
   import { AttendanceNavigation } from './navigation/AttendanceNavigation';
   
   // After
   import BaseNavigation from './navigation/BaseNavigation';
   ```

2. Replace in render:
   ```typescript
   // Before
   <AttendanceNavigation />
   
   // After
   <BaseNavigation />
   ```

3. Test all navigation flows

## Next Steps

- [ ] Add more screens as needed
- [ ] Customize tab icons
- [ ] Add custom headers
- [ ] Implement deep linking
- [ ] Add navigation guards

---

**Last Updated**: 2024  
**Based On**: UrbanBuddy Navigation Pattern  
**React Native**: 0.74.5

