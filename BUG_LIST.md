# Mobile App Bug List

## Critical Bugs (P0 - Must Fix Immediately)

### 1. TypeScript Configuration Error ✅ FIXED
**File:** `tsconfig.json`  
**Line:** 3  
**Issue:** `customConditions` option can only be used when `moduleResolution` is set to 'node16', 'nodenext', or 'bundler', but it's set to 'node'.  
**Impact:** TypeScript compilation fails  
**Fix:** Changed `moduleResolution` to 'bundler' and `module` to 'esnext'

### 2. Buffer Usage in React Native (TokenManager) ✅ FIXED
**File:** `src/core/auth/TokenManager.ts`  
**Line:** 105  
**Issue:** `Buffer` is a Node.js API and not available in React Native environment  
**Impact:** App will crash when trying to decode JWT tokens  
**Fix:** Replaced `Buffer.from()` with `atob()` for React Native compatibility, with proper base64 padding handling

### 3. SecureStorage iOS removeItem Clears All Credentials ✅ FIXED
**File:** `src/core/storage/SecureStorage.ts`  
**Line:** 63-74  
**Issue:** On iOS, `removeItem()` calls `resetInternetCredentials()` which clears ALL stored credentials, not just the specific key  
**Impact:** Removing one token will delete all stored tokens  
**Fix:** Implemented unique service name per key (`${SERVICE_NAME}.${key}`) to enable individual key removal on iOS

### 4. LeaveStore Using Wrong Storage Type ✅ FIXED
**File:** `src/store/leaveStore.ts`  
**Line:** 206  
**Issue:** `persist` middleware is using `SecureStorage` directly, but it expects a storage adapter with `getItem`, `setItem`, `removeItem` methods that return promises  
**Impact:** Store persistence will fail silently  
**Fix:** Created `ZustandSecureStorage` adapter that wraps SecureStorage and works with Zustand's `createJSONStorage`

## High Priority Bugs (P1 - Fix Soon)

### 5. Potential Infinite Loop in AuthStore refreshToken ✅ FIXED
**File:** `src/store/authStore.ts`  
**Line:** 96-109  
**Issue:** If `refreshToken()` fails, it calls `logout()`, which might trigger another refresh attempt  
**Impact:** Infinite loop of refresh attempts  
**Fix:** Added guards to prevent recursive refresh attempts by checking `isLoading` and `isAuthenticated` state before refreshing

### 6. Missing Cleanup for Reconnect Timeout in WebSocket ✅ VERIFIED
**File:** `src/core/websocket/WebSocketClient.ts`  
**Line:** 152-169  
**Issue:** `reconnectTimeout` is not cleared when WebSocket is manually closed or component unmounts  
**Impact:** Memory leak and potential reconnection after manual close  
**Status:** Verified that `close()` method already clears `reconnectTimeout` - no fix needed

### 7. Race Condition in Token Refresh (ApiClient) ✅ FIXED
**File:** `src/core/api/ApiClient.ts`  
**Line:** 72-123  
**Issue:** Multiple simultaneous 401 responses could trigger multiple refresh attempts if `isRefreshing` check fails  
**Impact:** Multiple refresh token requests, potential token invalidation  
**Fix:** Implemented single `refreshPromise` that all concurrent requests wait for, ensuring only one refresh happens at a time

### 8. Missing Permission Checks for Camera/Location
**File:** `src/features/attendance/screens/CheckInScreen.tsx`  
**Line:** 36-66, 80-108  
**Issue:** No permission requests before accessing camera or location  
**Impact:** App crashes on devices without permissions  
**Fix:** Add permission checks using `react-native-permissions` before accessing camera/location

### 9. Complex Initialization Logic with Race Conditions
**File:** `src/app/navigation/RootNavigator.tsx`  
**Line:** 57-173  
**Issue:** Multiple timeouts, async operations, and state updates without proper synchronization  
**Impact:** Unpredictable navigation behavior, potential crashes  
**Fix:** Simplify initialization logic, use proper state machine or reducer pattern

### 10. Token Refresh Handler Not Cleared on Logout
**File:** `src/core/auth/TokenManager.ts`  
**Line:** 166-168  
**Issue:** `refreshHandler` and `refreshTimer` are not cleared when tokens are cleared  
**Impact:** Scheduled refresh might execute after logout  
**Fix:** Clear handler and timer in `clear()` method

## Medium Priority Bugs (P2 - Should Fix)

### 11. Console.log Statements in Production Code
**Files:** Multiple files (123 instances found)  
**Issue:** Extensive console.log statements throughout the codebase  
**Impact:** Performance impact, potential information leakage  
**Fix:** Replace with proper logging library (e.g., react-native-logs) with environment-based levels

### 12. Missing Error Handling in Photo Upload
**File:** `src/features/attendance/screens/CheckInScreen.tsx`  
**Line:** 125-129  
**Issue:** Photo is sent as base64/URI directly without proper upload handling  
**Impact:** Large payloads, potential API failures  
**Fix:** Implement proper file upload with multipart/form-data

### 13. AuthProvider Missing Dependency in useEffect
**File:** `src/app/providers/AuthProvider.tsx`  
**Line:** 17-49  
**Issue:** `refreshToken` function is in dependency array but it's a Zustand action (stable reference)  
**Impact:** Potential unnecessary re-renders (minor)  
**Fix:** Remove from dependencies or use useCallback if needed

### 14. WebSocket URL Construction Logic Issue
**File:** `src/core/tenant/TenantResolver.ts`  
**Line:** 95-106  
**Issue:** WebSocket URL construction doesn't handle all edge cases (missing protocol, malformed URLs)  
**Impact:** WebSocket connection failures  
**Fix:** Add URL validation and proper protocol handling

### 15. Missing Type Safety in ApiClient Error Handling
**File:** `src/core/api/ApiClient.ts`  
**Line:** 256-270  
**Issue:** `handleError` uses `any` type and doesn't handle all error scenarios  
**Impact:** Potential runtime errors not properly caught  
**Fix:** Add proper type guards and comprehensive error handling

### 16. Token Expiry Check Uses Date.now() Instead of Token Exp
**File:** `src/core/auth/TokenManager.ts`  
**Line:** 62-72  
**Issue:** Relies on `token_meta.access_expires_at` which might not be accurate  
**Impact:** Tokens might be considered expired when they're not, or vice versa  
**Fix:** Decode JWT and check `exp` claim directly (after fixing Buffer issue)

### 17. Missing Cleanup in RootNavigator useEffect
**File:** `src/app/navigation/RootNavigator.tsx`  
**Line:** 165-172  
**Issue:** `navigationTimeout` cleanup might not execute if component unmounts during async operations  
**Impact:** State updates on unmounted component  
**Fix:** Ensure all async operations check `isMounted` before state updates

### 18. SecureStorage iOS Keychain Implementation Issue
**File:** `src/core/storage/SecureStorage.ts`  
**Line:** 22-29  
**Issue:** Using `setInternetCredentials` with service name and key as username - this is not the correct Keychain API usage  
**Impact:** Keys might not be stored/retrieved correctly  
**Fix:** Use proper Keychain API with service/account/key structure

## Low Priority Bugs (P3 - Nice to Have)

### 19. Hardcoded Delays in App Initialization
**File:** `src/app/App.tsx`  
**Line:** 43, 118  
**Issue:** Hardcoded delays (100ms, 400ms) for native module initialization  
**Impact:** Unnecessary delays, potential timing issues on different devices  
**Fix:** Use proper native module ready callbacks

### 20. Missing Input Validation in CheckInScreen
**File:** `src/core/auth/TokenManager.ts`  
**Line:** 89-92  
**Issue:** `validateTokenStructure` only checks for 3 parts, doesn't validate JWT format  
**Impact:** Invalid tokens might pass validation  
**Fix:** Add proper JWT format validation

### 21. Inconsistent Error Messages
**Files:** Multiple files  
**Issue:** Error messages are inconsistent, some are user-friendly, others are technical  
**Impact:** Poor user experience  
**Fix:** Standardize error messages with user-friendly language

### 22. Missing Loading States in Some Screens
**Files:** Various screen components  
**Issue:** Not all async operations show loading indicators  
**Impact:** Poor UX during data fetching  
**Fix:** Add consistent loading states

### 23. WebSocket Message Queue Could Grow Indefinitely
**File:** `src/core/websocket/WebSocketClient.ts`  
**Line:** 22, 232-234  
**Issue:** `messageQueue` has no size limit  
**Impact:** Memory leak if connection stays offline for long  
**Fix:** Add max queue size and oldest-first eviction

### 24. Missing Retry Logic for Photo Upload
**File:** `src/features/attendance/screens/CheckInScreen.tsx`  
**Line:** 110-149  
**Issue:** No retry mechanism if photo upload fails  
**Impact:** User has to retry manually  
**Fix:** Add automatic retry with exponential backoff

### 25. Token Refresh Safety Margin Hardcoded
**File:** `src/core/auth/TokenManager.ts`  
**Line:** 70, 146  
**Issue:** Uses `TOKEN_CONFIG.REFRESH_SAFETY_SECONDS` but calculation might be off  
**Impact:** Tokens might refresh too early or too late  
**Fix:** Verify calculation and add unit tests

## Code Quality Issues

### 26. Excessive Debug Logging
**Files:** `RootNavigator.tsx`, `App.tsx`, and others  
**Issue:** Too many console.log statements for debugging  
**Impact:** Performance, code readability  
**Fix:** Remove or gate behind debug flag

### 27. Missing JSDoc Comments
**Files:** Various utility functions  
**Issue:** Some functions lack proper documentation  
**Impact:** Poor code maintainability  
**Fix:** Add comprehensive JSDoc comments

### 28. Inconsistent Naming Conventions
**Files:** Various files  
**Issue:** Mix of camelCase and snake_case in some places  
**Impact:** Code inconsistency  
**Fix:** Standardize naming conventions

### 29. Missing Unit Tests
**Files:** Most files  
**Issue:** Very limited test coverage  
**Impact:** High risk of regressions  
**Fix:** Add comprehensive unit tests for critical paths

### 30. Type Safety Issues
**Files:** Multiple files using `any` type  
**Issue:** Use of `any` type reduces type safety  
**Impact:** Potential runtime errors  
**Fix:** Replace `any` with proper types or `unknown` with type guards

## Security Concerns

### 31. Tokens Stored in AsyncStorage (AuthStore)
**File:** `src/store/authStore.ts`  
**Line:** 148  
**Issue:** Using AsyncStorage for token persistence (not encrypted)  
**Impact:** Tokens accessible if device is compromised  
**Fix:** Already using SecureStorage in TokenManager, but Zustand persist uses AsyncStorage - need custom storage adapter

### 32. Base64 Photo in Request Body
**File:** `src/features/attendance/screens/CheckInScreen.tsx`  
**Line:** 128  
**Issue:** Sending photo as base64 in JSON body  
**Impact:** Large payloads, potential memory issues  
**Fix:** Use multipart/form-data for file uploads

### 33. WebSocket Token in URL Query Params
**File:** `src/core/websocket/WebSocketClient.ts`  
**Line:** 62-69  
**Issue:** Access token passed in URL query parameters (visible in logs)  
**Impact:** Token exposure in logs/network traces  
**Fix:** Use WebSocket subprotocol or header if supported, or accept the risk with proper logging controls

## Performance Issues

### 34. No Request Debouncing
**Files:** Various API calls  
**Issue:** No debouncing for rapid user interactions  
**Impact:** Unnecessary API calls  
**Fix:** Add debouncing for user-triggered actions

### 35. Large Bundle Size Potential
**Files:** Dependencies  
**Issue:** Multiple large libraries included  
**Impact:** Slow app startup  
**Fix:** Code splitting, lazy loading, tree shaking

### 36. No Image Optimization
**File:** `src/features/attendance/screens/CheckInScreen.tsx`  
**Line:** 84, 100  
**Issue:** Images captured at full quality without compression  
**Impact:** Large file sizes, slow uploads  
**Fix:** Add image compression before upload

---

## Summary

- **Critical (P0):** 4 bugs
- **High Priority (P1):** 6 bugs  
- **Medium Priority (P2):** 8 bugs
- **Low Priority (P3):** 6 bugs
- **Code Quality:** 5 issues
- **Security:** 3 concerns
- **Performance:** 3 issues

**Total: 35 bugs and issues identified**

## Recommended Fix Order

1. Fix TypeScript config (blocks compilation)
2. Fix Buffer usage in TokenManager (causes crashes)
3. Fix SecureStorage iOS removeItem (data loss)
4. Fix LeaveStore storage adapter (persistence broken)
5. Fix permission checks (crashes)
6. Fix token refresh race conditions (security/stability)
7. Remove/fix console.log statements (performance)
8. Add proper error handling and loading states (UX)
9. Address security concerns
10. Performance optimizations

