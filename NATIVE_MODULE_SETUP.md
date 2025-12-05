# Native Module Setup for Bridgeless Mode

## Issue
"Trying to call native module before CatalystInstance has been set!" error occurs when native modules are accessed before the React Native bridge is ready in bridgeless mode (New Architecture).

## Required Setup

### 1. Enable Screens (CRITICAL)
Add this at the top of `App.tsx`:
```typescript
import { enableScreens } from 'react-native-screens';
enableScreens(); // MUST be called before any navigation
```

### 2. Proper Initialization Order
1. `enableScreens()` - First, before any components
2. `GestureHandlerRootView` - Wrap app
3. `SafeAreaProvider` - After bridge is ready (600ms delay)
4. `NavigationContainer` - After stores hydrate AND bridge ready (800ms+ delay)

### 3. Package Requirements
Ensure these packages are installed and properly linked:
- `react-native-screens` - ✅ Required for NavigationContainer
- `react-native-gesture-handler` - ✅ Required for navigation gestures
- `react-native-safe-area-context` - ✅ Required for SafeAreaProvider
- `react-native-reanimated` - ✅ Required for animations

### 4. Babel Configuration
Ensure `babel.config.js` has:
```javascript
plugins: [
  'react-native-reanimated/plugin', // Must be last
]
```

### 5. Android Configuration
In `android/gradle.properties`:
```properties
newArchEnabled=true  # Bridgeless mode enabled
hermesEnabled=true   # Hermes engine
```

### 6. Native Module Initialization Delays
For bridgeless mode, add delays:
- SafeAreaProvider: 600ms
- NavigationContainer: 800ms minimum
- Additional navigation delay: 500ms after initialization

## Verification

Check logs for:
```
[App] SafeAreaProvider ready
[App] Bridge ready, allowing navigation
[RootNavigator] Navigation container ready
```

## Troubleshooting

If you still see native module errors:

1. **Clean build**:
   ```bash
   cd android && ./gradlew clean && cd ..
   npm start -- --reset-cache
   ```

2. **Rebuild native modules**:
   ```bash
   npm run android
   ```

3. **Check package versions**:
   - react-native-screens: ^3.29.0
   - react-native-gesture-handler: ^2.14.0
   - react-native-safe-area-context: ^4.8.2

4. **Verify autolinking**:
   ```bash
   npx react-native config
   ```

## Related Files
- `src/app/App.tsx` - Main app entry with initialization delays
- `src/app/navigation/RootNavigator.tsx` - Navigation setup
- `android/app/src/main/java/com/tempproject/MainApplication.kt` - Native setup
- `android/gradle.properties` - New Architecture config

