# Store Hydration Fix

## Problem
The app was not opening because Zustand persist stores were being accessed before they finished rehydrating from AsyncStorage. This caused the app to hang or crash silently.

## Solution

### 1. Added Hydration State Tracking
- Added `_hasHydrated` flag to both `authStore` and `tenantStore`
- Stores now track when they've finished rehydrating from AsyncStorage
- Added `setHasHydrated` action to mark stores as ready

### 2. Updated Store Rehydration Callbacks
- Enhanced `onRehydrateStorage` callbacks to properly set hydration state
- Added error handling for rehydration failures
- Ensures stores are marked as hydrated even if rehydration fails

### 3. RootNavigator Waits for Hydration
- RootNavigator now checks if stores are hydrated before initializing
- Added safety timeout (3 seconds) to prevent infinite waiting
- App will proceed even if stores don't hydrate (with warning)

## Files Modified

1. **`src/store/authStore.ts`**
   - Added `_hasHydrated` state
   - Added `setHasHydrated` action
   - Enhanced `onRehydrateStorage` callback

2. **`src/store/tenantStore.ts`**
   - Added `_hasHydrated` state
   - Added `setHasHydrated` action
   - Added `onRehydrateStorage` callback

3. **`src/app/navigation/RootNavigator.tsx`**
   - Checks store hydration status before initializing
   - Added safety timeout for hydration
   - Waits for both stores to be ready before proceeding

## How It Works

1. **Store Initialization**: When the app starts, Zustand persist middleware begins rehydrating from AsyncStorage
2. **Hydration Tracking**: Once rehydration completes (or fails), stores set `_hasHydrated = true`
3. **RootNavigator Waits**: RootNavigator checks if both stores are hydrated before running initialization
4. **Safety Timeout**: If stores don't hydrate within 3 seconds, the app proceeds anyway (prevents infinite loading)
5. **Initialization**: Once stores are ready, normal initialization proceeds (checkAuth, loadTenant, etc.)

## Testing

After this fix, the app should:
- ✅ Open without hanging on loading screen
- ✅ Properly restore authentication state
- ✅ Load tenant information if authenticated
- ✅ Show login screen if not authenticated
- ✅ Handle rehydration errors gracefully

## Debugging

If the app still doesn't open:

1. **Check console logs** for hydration warnings
2. **Clear AsyncStorage** if corrupted:
   ```bash
   # Android
   adb shell pm clear com.tempproject
   
   # Or in app: Settings > Apps > Your App > Clear Data
   ```
3. **Check if stores are hydrating**:
   - Look for `[AuthStore] Rehydration error` or `[TenantStore] Rehydration error` in logs
4. **Verify AsyncStorage permissions** in AndroidManifest.xml

## Related Issues

- Zustand persist stores must be rehydrated before use
- AsyncStorage can be slow on some devices
- First app launch may take longer (no cached data)

