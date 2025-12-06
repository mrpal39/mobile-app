/**
 * @format
 * React Native App Entry Point
 * 
 * CRITICAL: Import order matters for React Native navigation and native modules
 * 
 * 1. react-native-gesture-handler MUST be imported FIRST
 * 2. react-native-reanimated MUST be imported SECOND (before any components)
 * 3. react-native-screens enableScreens() MUST be called before NavigationContainer
 * 4. AppRegistry.registerComponent MUST be called last
 */

// STEP 1: Import gesture-handler FIRST (required for React Navigation)
import 'react-native-gesture-handler';

// STEP 2: Import reanimated SECOND (required for animations)
import 'react-native-reanimated';

// STEP 3: Enable native screens BEFORE any navigation components
// This MUST be called at the top level, before any imports that use navigation
// CRITICAL: This must be enabled for react-native-screens to work properly
import { enableScreens } from 'react-native-screens';
enableScreens();

// STEP 4: Import React Native core
import { AppRegistry, ErrorUtils } from 'react-native';

// STEP 5: Import app component (after all native module setup)
import { App } from './src/app/App';
import { name as appName } from './app.json';

// Global error handler to prevent app crashes
// Note: ErrorUtils may not be available in bridgeless mode (New Architecture)
// if (ErrorUtils && typeof ErrorUtils.getGlobalHandler === 'function') {
//   try {
//     const originalHandler = ErrorUtils.getGlobalHandler();

//     ErrorUtils.setGlobalHandler((error, isFatal) => {
//       console.error('[GlobalErrorHandler] Fatal error:', error);
//       console.error('[GlobalErrorHandler] Stack:', error.stack);
//       console.error('[GlobalErrorHandler] Is fatal:', isFatal);

//       // In development, show the error
//       if (__DEV__) {
//         // Call original handler to show red screen in dev
//         if (originalHandler) {
//           originalHandler(error, isFatal);
//         }
//       } else {
//         // In production, try to recover or show error screen
//         // Don't crash the app - let ErrorBoundary handle it
//         console.error('[GlobalErrorHandler] Error caught, app will continue');
//       }
//     });
//   } catch (error) {
//     console.warn('[index.js] ErrorUtils not available (bridgeless mode?), skipping global handler setup');
//   }
// } else {
//   console.warn('[index.js] ErrorUtils not available (bridgeless mode), using fallback error handling');
// }

// Handle unhandled promise rejections
// if (typeof global !== 'undefined' && global.Promise) {
//   try {
//     const originalUnhandledRejection = global.onunhandledrejection;
    
//     global.onunhandledrejection = (event) => {
//       console.error('[GlobalErrorHandler] Unhandled promise rejection:', event.reason);
//       console.error('[GlobalErrorHandler] Promise rejection stack:', event.reason?.stack);
      
//       // Prevent default crash behavior
//       event.preventDefault?.();
      
//       // Call original handler if it exists
//       if (originalUnhandledRejection) {
//         originalUnhandledRejection(event);
//       }
//     };
//   } catch (error) {
//     console.warn('[index.js] Failed to set up promise rejection handler:', error);
//   }
// }

// // Handle uncaught exceptions
// if (typeof global !== 'undefined') {
//   try {
//     const originalUncaughtException = global.onerror;
    
//     global.onerror = (message, source, lineno, colno, error) => {
//       console.error('[GlobalErrorHandler] Uncaught exception:', {
//         message,
//         source,
//         lineno,
//         colno,
//         error,
//       });
      
//       // Call original handler if it exists
//       if (originalUncaughtException) {
//         return originalUncaughtException(message, source, lineno, colno, error);
//       }
      
//       // Return false to prevent default crash
//       return false;
//     };
//   } catch (error) {
//     console.warn('[index.js] Failed to set up uncaught exception handler:', error);
//   }
// }

// STEP 6: Register the app component - this MUST happen last
// The app name must match what's in MainActivity.kt (getMainComponentName)
console.log(`[index.js] Registering app component: ${appName}`);
AppRegistry.registerComponent(appName, () => App);
console.log(`[index.js] App component registered successfully`);
