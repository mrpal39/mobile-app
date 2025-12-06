# 📱 Attendance Mobile App
## Production-Grade React Native Application

Enterprise-ready mobile application for the Attendance Management System with multi-tenant support, real-time chat, offline-first architecture, and robust security.

---

## 🚀 Quick Start

### ⚠️ First Time Setup: Initialize Native Folders

**The `android` and `ios` folders are required but not included in the repo. Generate them first:**

```bash
# Method 1: Use the script (recommended)
npm run init-native

# Method 2: Manual command
mkdir temp && cd temp && npx @react-native-community/cli@latest init TempProject --skip-install --skip-git-init && cp -r TempProject/android ../android && cp -r TempProject/ios ../ios && cd .. && rm -rf temp
```

**After generating native folders (iOS only):**
```bash
cd ios && pod install && cd ..
```

### Installation

```bash
# Install dependencies
npm install

# Start Metro bundler
npm start

# Run on iOS (in a new terminal)
npm run ios

# Run on Android (in a new terminal)
npm run android
```

### Troubleshooting

If you encounter Metro bundler issues:

```bash
# Clear Metro cache
npm start -- --reset-cache

# Clear watchman
watchman watch-del-all

# Clear node modules and reinstall
rm -rf node_modules
npm install
```

---

## 📁 Project Structure

```
mobile-app/
├── src/
│   ├── app/              # App entry & providers
│   ├── core/             # Core business logic
│   ├── features/         # Feature modules
│   ├── shared/          # Shared components
│   └── types/           # TypeScript types
├── android/             # Android native code (generated)
├── ios/                 # iOS native code (generated)
└── __tests__/           # Test files
```

---

## 🔐 Security Features

- ✅ Encrypted token storage (Keychain/EncryptedSharedPreferences)
- ✅ Biometric authentication (Face ID, Touch ID, Fingerprint)
- ✅ Token rotation with JTI validation
- ✅ Secure API communication (HTTPS only)

---

## 🏢 Multi-Tenant Support

- Dynamic host resolution
- Tenant-aware API routing
- Header-based tenant identification
- Isolated data per tenant

---

## 📡 API Integration

- Automatic token refresh
- Exponential backoff retry
- Request/response interceptors
- Offline queue management

---

## 🔌 WebSocket

- Auto-reconnect with exponential backoff
- Keepalive ping/pong
- Message queue for offline
- Tenant-aware connection

---

## 🧪 Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests (requires Detox setup)
npm run e2e:ios
npm run e2e:android
```

---

## 📚 Documentation

- [Architecture Blueprint](./ARCHITECTURE.md)
- [Testing Strategy](./TESTING_STRATEGY.md)
- [Deployment Playbook](./DEPLOYMENT_PLAYBOOK.md)
- [API Integration Checklist](./API_INTEGRATION_CHECKLIST.md)
- [Security Improvement Plan](./SECURITY_IMPROVEMENT_PLAN.md)
- [Native Folder Setup](./INIT_NATIVE.md) - **Read this first if android/ios folders are missing**

---

## 🛠️ Development

### Environment Variables

Create `.env` file:

```env
API_BASE_URL=http://localhost:8000
WS_BASE_URL=ws://localhost:8000
API_VERSION=v2
```

### Code Style

- ESLint for linting
- Prettier for formatting
- TypeScript strict mode

```bash
# Lint
npm run lint

# Fix linting issues
npm run lint:fix

# Type check
npm run type-check
```

---

## 🐛 Common Issues

### Missing android/ios Folders
**Error:** `android/` or `ios/` folder not found

**Solution:**
```bash
npm run init-native
# Or see INIT_NATIVE.md for manual method
```

### Metro Bundler Not Found
- Ensure `metro.config.js` exists in root directory
- Run `npm start -- --reset-cache`

### iOS Build Issues
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Issues
```bash
cd android
./gradlew clean
cd ..
```

### SQLite Storage Warning
- The warning about `react-native-sqlite-storage` is harmless
- The package still works despite the configuration warning

---

## 📄 License

Proprietary - All rights reserved

---

## 👥 Team

Built with ❤️ by the Attendance Team
# mobile-app
