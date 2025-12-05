# 🛠️ Setup Guide
## Complete Setup Instructions for Mobile App

---

## Prerequisites Installation

### 1. Install Node.js
```bash
# Check if Node.js is installed
node --version  # Should be 18+

# If not installed, download from nodejs.org
# Or use nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### 2. Install React Native CLI
```bash
npm install -g react-native-cli
```

### 3. iOS Setup (macOS only)
```bash
# Install Xcode from App Store
# Install CocoaPods
sudo gem install cocoapods

# Install iOS dependencies
cd ios
pod install
cd ..
```

### 4. Android Setup
```bash
# Install Android Studio
# Set up Android SDK
# Add to ~/.bash_profile or ~/.zshrc:
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## Project Setup

### 1. Install Dependencies
```bash
cd mobile-app
npm install
```

### 2. iOS Setup
```bash
cd ios
pod install
cd ..
```

### 3. Create Environment File
```bash
# Create .env file
cat > .env << EOF
API_BASE_URL=http://localhost:8000
WS_BASE_URL=ws://localhost:8000
API_VERSION=v2
EOF
```

### 4. Start Metro Bundler
```bash
npm start
```

### 5. Run on Device/Simulator

**iOS:**
```bash
# In a new terminal
npm run ios
```

**Android:**
```bash
# Make sure Android emulator is running or device is connected
npm run android
```

---

## Troubleshooting

### Metro Bundler Issues

**Error: No Metro config found**
```bash
# Ensure metro.config.js exists
ls -la metro.config.js

# If missing, it should be created automatically
# If still missing, create it manually (see metro.config.js in repo)
```

**Error: Metro bundler cache issues**
```bash
# Clear cache and restart
npm start -- --reset-cache

# Or
watchman watch-del-all
rm -rf node_modules
npm install
npm start -- --reset-cache
```

### SQLite Storage Warning

The warning about `react-native-sqlite-storage` is harmless. If you want to fix it:

```bash
# Option 1: Ignore it (recommended for now)
# The package still works despite the warning

# Option 2: Migrate to react-native-sqlite-2
npm uninstall react-native-sqlite-storage
npm install react-native-sqlite-2
# Then update imports in your code
```

### iOS Build Issues

```bash
# Clean and reinstall pods
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..

# Clean Xcode build
# In Xcode: Product -> Clean Build Folder (Shift+Cmd+K)
```

### Android Build Issues

```bash
# Clean Gradle cache
cd android
./gradlew clean
./gradlew cleanBuildCache
cd ..

# If still issues, delete .gradle folder
rm -rf android/.gradle
```

### TypeScript Errors

```bash
# Check TypeScript configuration
npm run type-check

# If errors, ensure tsconfig.json is correct
# See tsconfig.json in repo
```

---

## Verification

### Check Installation
```bash
# Check Node version
node --version  # Should be 18+

# Check React Native CLI
react-native --version

# Check dependencies
npm list --depth=0

# Check TypeScript
npx tsc --version
```

### Test Metro Bundler
```bash
# Start Metro
npm start

# Should see:
# Metro waiting on port 8081
# Loading dependency graph...
```

### Test Build
```bash
# iOS
npm run ios

# Android
npm run android
```

---

## Next Steps

1. ✅ Verify Metro bundler starts without errors
2. ✅ Test app on iOS simulator/device
3. ✅ Test app on Android emulator/device
4. ✅ Verify API connection
5. ✅ Test authentication flow
6. ✅ Test attendance check-in/out

---

## Need Help?

- Check [README.md](./README.md) for general info
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details
- Check React Native docs: https://reactnative.dev/docs/getting-started

