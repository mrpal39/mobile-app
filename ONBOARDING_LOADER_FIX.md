# 🔴 Onboarding Loader Never Hides - Root Cause Analysis

## 🎯 ROOT CAUSE IDENTIFIED

**Primary Issue**: The loader condition on line 616 has **6 conditions** that ALL must be true before hiding the loader. If ANY condition fails, the loader stays visible forever.

**Problematic Condition**:
```typescript
if (!storesReady || isInitializing || !authChecked || showOnboarding === null || !navigationReady || !nativeViewReady) {
  return <LoadingScreen />; // STUCK HERE
}
```

### Critical Issues Found:

1. **`showOnboarding === null`** - If AsyncStorage check times out or fails, this stays `null`
2. **`isInitializing`** - If initialization errors occur, this might never be set to `false`
3. **Race Condition** - Multiple async operations with timeouts can cause state to never resolve
4. **No Fallback** - If `hasCompletedOnboarding()` hangs, the safety timeout sets `showOnboarding = false` but other conditions might still block

## 🔍 SPECIFIC PROBLEMS

### Problem 1: AsyncStorage Timeout Race Condition
**Location**: Line 511-515
```typescript
const onboardingPromise = hasCompletedOnboarding();
const timeoutPromise = new Promise<boolean>((resolve) => {
  setTimeout(() => resolve(false), 2000); // ⚠️ TIMEOUT TOO SHORT
});
onboardingCompleted = await Promise.race([onboardingPromise, timeoutPromise]);
```

**Issue**: If AsyncStorage is slow (common on first launch or with encryption), the 2-second timeout fires first, defaulting to `false`, which means `showOnboarding = true` even if user already completed onboarding.

### Problem 2: Multiple Sequential Delays
**Location**: Lines 562-578
```typescript
setTimeout(() => { // 500ms - bridge
  setTimeout(() => { // 500ms - navigation
    setTimeout(() => { // 400ms - native views
      setNativeViewReady(true);
    }, 400);
  }, 500);
}, 500);
```

**Issue**: Total delay is 1400ms, but if ANY step fails or component unmounts, `nativeViewReady` never gets set to `true`, loader stays forever.

### Problem 3: Safety Timeout Doesn't Set All States
**Location**: Line 483-498
```typescript
const safetyTimeout = setTimeout(() => {
  setAuthChecked(true);
  setIsInitializing(false);
  if (showOnboarding === null) {
    setShowOnboarding(false);
  }
  // ⚠️ MISSING: navigationReady and nativeViewReady
}, 3000);
```

**Issue**: Safety timeout only sets 3 of 6 required states. `navigationReady` and `nativeViewReady` are missing, so loader still shows.

## ✅ FIXES REQUIRED

