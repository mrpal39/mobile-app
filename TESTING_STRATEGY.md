# 🧪 Testing Strategy
## Comprehensive Testing Plan for Mobile Application

---

## 📋 Testing Overview

### Testing Pyramid

```
        /\
       /E2E\          (10%)
      /------\
     /Integration\    (30%)
    /------------\
   /   Unit Tests  \  (60%)
  /----------------\
```

### Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: Critical paths covered
- **E2E Tests**: All user flows covered

---

## 🔬 Unit Testing

### Framework
- **Jest** + **React Native Testing Library**
- **Location**: `__tests__/unit/`

### What to Test

#### Core Services
- ✅ `TokenManager` - Token storage, validation, refresh scheduling
- ✅ `AuthService` - Login, logout, token refresh
- ✅ `ApiClient` - Request/response handling, retry logic
- ✅ `TenantResolver` - Host resolution, tenant context
- ✅ `WebSocketClient` - Connection, reconnection, message handling
- ✅ `SecureStorage` - Platform-specific storage operations
- ✅ `BiometricAuth` - Biometric operations

#### Utilities
- ✅ Date formatting
- ✅ Validation functions
- ✅ Retry logic
- ✅ Error handling

#### Hooks
- ✅ Custom React hooks
- ✅ State management hooks

### Example Test

```typescript
// __tests__/unit/core/auth/TokenManager.test.ts
import { TokenManager } from '../../../src/core/auth/TokenManager';
import { SecureStorage } from '../../../src/core/storage/SecureStorage';

jest.mock('../../../src/core/storage/SecureStorage');

describe('TokenManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('persist', () => {
    it('should store tokens securely', async () => {
      const tokens = {
        access: 'access_token',
        refresh: 'refresh_token',
      };

      await TokenManager.persist(tokens);

      expect(SecureStorage.setItem).toHaveBeenCalledWith(
        'attendance_access_token',
        'access_token'
      );
      expect(SecureStorage.setItem).toHaveBeenCalledWith(
        'attendance_refresh_token',
        'refresh_token'
      );
    });
  });

  describe('isAccessTokenExpired', () => {
    it('should return true if token is expired', async () => {
      const expiredMeta = {
        access_expires_at: Date.now() - 1000,
      };
      SecureStorage.getObject.mockResolvedValue(expiredMeta);

      const isExpired = await TokenManager.isAccessTokenExpired();
      expect(isExpired).toBe(true);
    });
  });
});
```

---

## 🔗 Integration Testing

### Framework
- **Jest** + **React Native Testing Library**
- **Location**: `__tests__/integration/`

### What to Test

#### API Integration
- ✅ Login flow with real API
- ✅ Token refresh flow
- ✅ Tenant resolution
- ✅ Error handling

#### State Management
- ✅ Auth store updates
- ✅ Tenant store updates
- ✅ Offline queue management

#### Navigation
- ✅ Route guards
- ✅ Deep linking
- ✅ Navigation flows

### Example Test

```typescript
// __tests__/integration/auth/login.test.ts
import { authService } from '../../../src/core/auth/AuthService';
import { tokenManager } from '../../../src/core/auth/TokenManager';
import { tenantResolver } from '../../../src/core/tenant/TenantResolver';

describe('Login Integration', () => {
  it('should complete full login flow', async () => {
    const credentials = {
      username: 'test@example.com',
      password: 'password123',
    };

    const result = await authService.login(credentials);

    expect(result.user).toBeDefined();
    expect(result.tokens.access).toBeDefined();
    expect(result.tokens.refresh).toBeDefined();

    // Verify tokens stored
    const storedToken = await tokenManager.getAccessToken();
    expect(storedToken).toBe(result.tokens.access);

    // Verify tenant stored
    const tenant = await tenantResolver.getTenant();
    expect(tenant).toBeDefined();
  });
});
```

---

## 🎭 E2E Testing

### Framework
- **Detox** (React Native E2E testing)
- **Location**: `__tests__/e2e/`

### Test Scenarios

#### Authentication Flow
1. ✅ Login with valid credentials
2. ✅ Login with invalid credentials
3. ✅ Biometric login
4. ✅ Token refresh
5. ✅ Logout

#### Attendance Flow
1. ✅ Check-in with location
2. ✅ Check-in with photo
3. ✅ Start/end break
4. ✅ Check-out
5. ✅ View attendance history

#### Chat Flow
1. ✅ Open chat list
2. ✅ Start new conversation
3. ✅ Send message
4. ✅ Receive message
5. ✅ Typing indicators

#### Offline Flow
1. ✅ Check-in while offline
2. ✅ Queue sync when online
3. ✅ Conflict resolution

### Example Test

```typescript
// __tests__/e2e/auth/login.e2e.ts
import { by, element, waitFor } from 'detox';

describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should login successfully', async () => {
    // Enter credentials
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    
    // Tap login button
    await element(by.id('login-button')).tap();
    
    // Wait for navigation to dashboard
    await waitFor(element(by.id('dashboard-screen')))
      .toBeVisible()
      .withTimeout(5000);
    
    // Verify user is logged in
    await expect(element(by.id('user-name'))).toBeVisible();
  });

  it('should show error for invalid credentials', async () => {
    await element(by.id('email-input')).typeText('invalid@example.com');
    await element(by.id('password-input')).typeText('wrongpassword');
    await element(by.id('login-button')).tap();
    
    await waitFor(element(by.id('error-message')))
      .toBeVisible()
      .withTimeout(3000);
  });
});
```

---

## 🛠️ Test Configuration

### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation)/)',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{ts,tsx}',
    '!src/**/__tests__/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### Detox Configuration

```javascript
// .detoxrc.js
module.exports = {
  testRunner: {
    args: {
      '$0': 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/AttendanceMobile.app',
      build: 'xcodebuild -workspace ios/AttendanceMobile.xcworkspace -scheme AttendanceMobile -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 14 Pro',
      },
    },
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_5_API_33',
      },
    },
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
  },
};
```

---

## 📊 Test Execution

### Run All Tests
```bash
npm test
```

### Run Unit Tests
```bash
npm run test:unit
```

### Run Integration Tests
```bash
npm run test:integration
```

### Run E2E Tests
```bash
# iOS
npm run e2e:ios

# Android
npm run e2e:android
```

### Coverage Report
```bash
npm run test:coverage
```

---

## 🐛 Debugging Tests

### Unit/Integration
- Use `console.log` in tests
- Use Jest's `--verbose` flag
- Use VS Code debugger

### E2E
- Use Detox's `--debug-synchronization` flag
- Use `device.takeScreenshot()` in tests
- Check Detox logs

---

## ✅ Test Checklist

### Pre-Commit
- [ ] All unit tests pass
- [ ] No linting errors
- [ ] Type checking passes

### Pre-Merge
- [ ] All tests pass (unit + integration)
- [ ] Coverage meets threshold
- [ ] E2E tests pass on CI

### Pre-Release
- [ ] Full test suite passes
- [ ] Manual QA completed
- [ ] Performance tests pass

---

**Next Steps**: Implement tests as you build features

