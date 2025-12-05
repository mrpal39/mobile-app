# Navigation System - Attendance App

## Available Navigation Systems

### 1. BaseNavigation.tsx (NEW - UrbanBuddy Pattern)
- ✅ Based on UrbanBuddy routing system
- ✅ Single NavigationContainer with conditional rendering
- ✅ Role-based navigation (employee/admin)
- ✅ Simplified structure
- ✅ Easy to customize

**Usage:**
```typescript
import BaseNavigation from './navigation/BaseNavigation';

// In App.tsx
<BaseNavigation />
```

### 2. AttendanceNavigation.tsx (Original)
- ✅ Full-featured with drawer navigation
- ✅ Complex structure with multiple navigators
- ✅ More screens and features
- ✅ Used in production

**Usage:**
```typescript
import { AttendanceNavigation } from './navigation/AttendanceNavigation';

// In App.tsx
<AttendanceNavigation />
```

## Quick Comparison

| Feature | BaseNavigation | AttendanceNavigation |
|---------|---------------|---------------------|
| Pattern | UrbanBuddy | Custom |
| Drawer | ❌ No | ✅ Yes |
| Tabs | ✅ Yes | ✅ Yes |
| Stack | ✅ Yes | ✅ Yes |
| Complexity | Simple | Complex |
| Role-Based | ✅ Yes | ✅ Yes |
| Onboarding | ✅ Yes | ✅ Yes |

## Which One to Use?

### Use BaseNavigation if:
- You want a simpler structure
- You prefer UrbanBuddy pattern
- You don't need drawer navigation
- You want easier customization

### Use AttendanceNavigation if:
- You need drawer navigation
- You want all existing features
- You're already using it in production
- You need the full feature set

## Switching Between Navigation Systems

### Switch to BaseNavigation:

1. Update `App.tsx`:
```typescript
// Before
import { AttendanceNavigation } from './navigation/AttendanceNavigation';

// After
import BaseNavigation from './navigation/BaseNavigation';
```

2. Update render:
```typescript
// Before
<AttendanceNavigation />

// After
<BaseNavigation />
```

### Switch back to AttendanceNavigation:

1. Update `App.tsx`:
```typescript
// Before
import BaseNavigation from './navigation/BaseNavigation';

// After
import { AttendanceNavigation } from './navigation/AttendanceNavigation';
```

2. Update render:
```typescript
// Before
<BaseNavigation />

// After
<AttendanceNavigation />
```

## File Structure

```
src/app/navigation/
├── BaseNavigation.tsx          # NEW: UrbanBuddy pattern
├── AttendanceNavigation.tsx    # Original: Full-featured
├── AuthNavigator.tsx           # Auth flow
├── DrawerNavigator.tsx         # Drawer navigation
├── MainNavigator.tsx           # Main navigation wrapper
├── MainTabNavigator.tsx        # Tab navigation
├── RootNavigator.tsx           # Root navigation (legacy)
├── README.md                   # This file
└── NAVIGATION_TEMPLATE.md      # BaseNavigation documentation
```

## Documentation

- **BaseNavigation**: See `NAVIGATION_TEMPLATE.md`
- **AttendanceNavigation**: See existing navigation docs
- **UrbanBuddy Pattern**: See UrbanBuddy navigation files

---

**Last Updated**: 2024

