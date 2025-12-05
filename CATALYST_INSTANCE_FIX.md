# CatalystInstance Error Fix

## Error
```
Trying to call native module before CatalystInstance has been set!
addViewAt: failed to insert view [8] into parent [11] at index 0
```

## Root Cause
The `NavigationContainer` was being rendered before the React Native bridge (CatalystInstance) was fully initialized. This is a common issue in bridgeless mode (New Architecture) where native modules need more time to initialize.

## Solution Applied

### 1. Added Navigation Ready State
Added a `navigationReady` state to track when it's safe to render the `NavigationContainer`:

```typescript
const [navigationReady, setNavigationReady] = useState(false);
```

### 2. Added Additional Delay
Added a 300ms delay after initialization completes before allowing `NavigationContainer` to render:

```typescript
// Delay to ensure React Native bridge is ready
setTimeout(() => {
  if (isMounted) {
    setIsInitializing(false);
    // Additional delay before allowing NavigationContainer to render
    setTimeout(() => {
      if (isMounted) {
        setNavigationReady(true);
      }
    }, 300); // Additional 300ms delay for NavigationContainer
  }
}, 300);
```

### 3. Conditional NavigationContainer Rendering
The `NavigationContainer` now only renders when `navigationReady` is true:

```typescript
// Show loading screen during initialization
if (!storesReady || isInitializing || !authChecked || showOnboarding === null || !navigationReady) {
  return <LoadingScreen />;
}

// Only render NavigationContainer after bridge is fully ready
return (
  <NavigationContainer>
    {/* ... */}
  </NavigationContainer>
);
```

### 4. Error Handling
Both normal initialization and error paths now set `navigationReady`:

```typescript
// Normal path
setTimeout(() => {
  setNavigationReady(true);
}, 300);

// Error path
catch (error) {
  // ... error handling
  setTimeout(() => {
    setNavigationReady(true);
  }, 300);
}
```

### 5. Safety Timeout
The safety timeout also sets `navigationReady`:

```typescript
const safetyTimeout = setTimeout(() => {
  // ... other initialization
  setTimeout(() => {
    setNavigationReady(true);
  }, 300);
}, 5000);
```

## Initialization Sequence

The navigation now follows this sequence:

1. **App.tsx**: Waits for bridge ready (800ms delay)
2. **AppContent**: Waits for stores to hydrate AND bridge ready
3. **AttendanceNavigation**: 
   - Waits for stores to hydrate
   - Checks onboarding status
   - Checks authentication
   - Loads tenant (if authenticated)
   - Waits 300ms for initialization
   - Waits additional 300ms for NavigationContainer
   - Renders NavigationContainer

**Total delay**: ~1.4 seconds minimum (800ms + 300ms + 300ms)

## Why This Works

1. **Bridge Initialization**: The App.tsx already waits 800ms for the bridge
2. **Native Module Initialization**: The additional 300ms delay ensures native modules (especially react-native-screens) are fully initialized
3. **NavigationContainer Safety**: Only rendering NavigationContainer after all checks pass prevents the CatalystInstance error

## Testing

After this fix, you should see:
- ✅ No "CatalystInstance" errors
- ✅ NavigationContainer renders successfully
- ✅ Smooth app startup
- ✅ All navigation features work correctly

## Related Files

- `src/app/App.tsx` - Bridge readiness checks
- `src/app/navigation/AttendanceNavigation.tsx` - Navigation ready state
- `NATIVE_MODULE_SETUP.md` - Native module setup guide

## Notes

- The delays are necessary for bridgeless mode (New Architecture)
- In older React Native versions, these delays might not be needed
- The total delay is acceptable for app startup (users see loading screen)
- This pattern matches the old RootNavigator which had similar delays

