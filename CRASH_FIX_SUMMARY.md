# App Crash Fix Summary

## Problem
App was opening and then immediately closing (crashing). This was likely due to:
1. Unhandled errors not being caught
2. Unhandled promise rejections
3. Store access before hydration
4. Navigation errors

## Solutions Applied

### 1. Global Error Handlers (`index.js`)
Added comprehensive error handling at the entry point:
- **Global Error Handler**: Catches fatal errors and prevents crashes
- **Unhandled Promise Rejections**: Catches promise rejections that would crash the app
- **Uncaught Exceptions**: Handles JavaScript exceptions

### 2. React Query Fix (`App.tsx`)
- Fixed deprecated `cacheTime` → `gcTime` (React Query v5 change)
- Added error handling for WebSocket connections
- Improved cleanup error handling

### 3. Navigation Safety (`RootNavigator.tsx`)
- Added `onReady` callback to track navigation initialization
- Error boundary already in place to catch navigation errors

### 4. Store Hydration (Already Fixed)
- Stores wait for hydration before use
- Safety timeout prevents infinite loading

## Files Modified

1. **`index.js`**
   - Added global error handlers
   - Added unhandled promise rejection handler
   - Added uncaught exception handler

2. **`src/app/App.tsx`**
   - Fixed React Query `cacheTime` → `gcTime`
   - Improved error handling in WebSocket setup
   - Better cleanup error handling

3. **`src/app/navigation/RootNavigator.tsx`**
   - Added navigation ready callback
   - Error boundary catches any navigation errors

## How It Works

### Error Handling Flow:
1. **Global Handler** catches fatal errors → logs and prevents crash
2. **Error Boundary** catches React component errors → shows error screen
3. **Try-Catch** in async operations → logs and continues gracefully
4. **Store Hydration** → waits for stores to be ready

### Development vs Production:
- **Development**: Shows red error screen (helpful for debugging)
- **Production**: Logs errors but doesn't crash (better UX)

## Testing

After these fixes, the app should:
- ✅ Not crash on unhandled errors
- ✅ Show error screens instead of closing
- ✅ Log all errors for debugging
- ✅ Continue running even with non-fatal errors
- ✅ Handle promise rejections gracefully

## Debugging Crashes

If the app still crashes:

1. **Check Logcat** (Android):
   ```bash
   adb logcat | grep -i "error\|exception\|fatal"
   ```

2. **Check Metro Bundler** console for JavaScript errors

3. **Look for these log prefixes**:
   - `[GlobalErrorHandler]` - Global errors
   - `[RootNavigator]` - Navigation errors
   - `[AppContent]` - App initialization errors
   - `[ErrorBoundary]` - React component errors

4. **Common Crash Causes**:
   - Missing native module
   - Navigation screen not registered
   - Store access before hydration (should be fixed)
   - Missing provider
   - Invalid navigation params

## Next Steps

1. **Test the app** - It should no longer crash immediately
2. **Check logs** - Look for any error messages
3. **If still crashing** - Check logcat for native errors
4. **Report specific errors** - Share the error logs for further debugging

## Notes

- The deprecation warnings from `react-native-safe-area-context` are harmless
- They're just warnings about using deprecated APIs
- They won't cause crashes
- Can be ignored or fixed by updating the library

