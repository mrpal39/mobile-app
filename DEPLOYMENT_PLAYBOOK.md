# 🚀 Deployment Playbook
## Production Deployment Guide for iOS & Android

---

## 📋 Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing (unit, integration, E2E)
- [ ] Code coverage ≥ 80%
- [ ] No linting errors
- [ ] TypeScript compilation successful
- [ ] No console.log statements in production code
- [ ] Error boundaries implemented

### Configuration
- [ ] Environment variables set correctly
- [ ] API endpoints verified
- [ ] WebSocket URLs configured
- [ ] Push notification certificates configured
- [ ] Analytics keys configured
- [ ] Crash reporting enabled

### Assets
- [ ] App icons (all required sizes)
- [ ] Splash screens
- [ ] App Store screenshots
- [ ] Privacy policy URL
- [ ] Terms of service URL
- [ ] Support URL

### Versioning
- [ ] Version number incremented
- [ ] Build number incremented
- [ ] Changelog updated
- [ ] Release notes prepared

---

## 🍎 iOS Deployment

### Prerequisites
- macOS with Xcode installed
- Apple Developer account ($99/year)
- App Store Connect access
- Certificates and provisioning profiles

### Step 1: Configure Signing

1. Open Xcode project
2. Select project in navigator
3. Go to "Signing & Capabilities"
4. Select team
5. Enable "Automatically manage signing"

### Step 2: Update Version

```bash
# Update version in Info.plist or project settings
# Version: 1.0.0
# Build: 1
```

### Step 3: Build Archive

```bash
# Option 1: Xcode GUI
# Product → Archive

# Option 2: Command Line
cd ios
xcodebuild -workspace AttendanceMobile.xcworkspace \
  -scheme AttendanceMobile \
  -configuration Release \
  -archivePath build/AttendanceMobile.xcarchive \
  archive
```

### Step 4: Upload to App Store Connect

```bash
# Option 1: Xcode Organizer
# Window → Organizer → Distribute App

# Option 2: Command Line (xcrun altool)
xcrun altool --upload-app \
  --type ios \
  --file build/AttendanceMobile.ipa \
  --apiKey YOUR_API_KEY \
  --apiIssuer YOUR_ISSUER_ID
```

### Step 5: TestFlight Beta Testing

1. Go to App Store Connect
2. Select your app
3. Go to "TestFlight" tab
4. Add internal/external testers
5. Submit for review

### Step 6: Production Release

1. Go to App Store Connect
2. Select version to release
3. Fill in metadata:
   - Description
   - Keywords
   - Screenshots
   - App preview video
4. Submit for review
5. Wait for approval (typically 24-48 hours)

---

## 🤖 Android Deployment

### Prerequisites
- Android Studio installed
- Google Play Developer account ($25 one-time)
- Google Play Console access
- Keystore file for signing

### Step 1: Generate Signing Key

```bash
# Generate keystore (first time only)
keytool -genkeypair \
  -v -storetype PKCS12 \
  -keystore attendance-release.keystore \
  -alias attendance-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### Step 2: Configure Signing

Create `android/key.properties`:
```properties
storeFile=../attendance-release.keystore
storePassword=YOUR_STORE_PASSWORD
keyAlias=attendance-key
keyPassword=YOUR_KEY_PASSWORD
```

Update `android/app/build.gradle`:
```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
keystoreProperties.load(new FileInputStream(keystorePropertiesFile))

android {
    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

### Step 3: Update Version

Update `android/app/build.gradle`:
```gradle
android {
    defaultConfig {
        versionCode 1
        versionName "1.0.0"
    }
}
```

### Step 4: Build Release APK/AAB

```bash
# Build App Bundle (recommended)
cd android
./gradlew bundleRelease

# Or build APK
./gradlew assembleRelease
```

Output:
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`
- APK: `android/app/build/outputs/apk/release/app-release.apk`

### Step 5: Upload to Google Play Console

1. Go to Google Play Console
2. Select your app
3. Go to "Production" → "Create new release"
4. Upload AAB file
5. Fill in release notes
6. Review and roll out

### Step 6: Internal/Alpha/Beta Testing

1. Create internal/alpha/beta track
2. Upload build to track
3. Add testers
4. Test before production release

---

## 🔐 Security Checklist

### iOS
- [ ] App Transport Security configured
- [ ] Certificate pinning implemented
- [ ] No hardcoded secrets
- [ ] Keychain access configured
- [ ] Biometric authentication tested

### Android
- [ ] ProGuard/R8 enabled
- [ ] Code obfuscation enabled
- [ ] No hardcoded secrets
- [ ] EncryptedSharedPreferences used
- [ ] Network security config set

---

## 📊 Monitoring Setup

### Crash Reporting
- [ ] Sentry configured
- [ ] Crash reporting tested
- [ ] Error tracking enabled

### Analytics
- [ ] Firebase Analytics configured
- [ ] Custom events tracked
- [ ] User properties set

### Performance
- [ ] Performance monitoring enabled
- [ ] Network monitoring configured
- [ ] App startup time tracked

---

## 🧪 Testing Before Release

### Functional Testing
- [ ] All features work as expected
- [ ] Login/logout flows
- [ ] Attendance check-in/out
- [ ] Chat functionality
- [ ] Offline mode
- [ ] Push notifications

### Device Testing
- [ ] iOS: iPhone SE, iPhone 12, iPhone 14 Pro Max
- [ ] Android: Various screen sizes
- [ ] Different OS versions
- [ ] Tablet devices

### Network Testing
- [ ] WiFi connection
- [ ] Cellular connection
- [ ] Offline mode
- [ ] Slow network (3G)
- [ ] Network switching

---

## 📱 Post-Deployment

### Monitor
- [ ] Crash reports
- [ ] User feedback
- [ ] Performance metrics
- [ ] API errors
- [ ] App Store reviews

### Hotfix Process
1. Fix critical bugs
2. Increment patch version
3. Build and test
4. Submit hotfix release
5. Monitor closely

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/mobile-ci.yml
name: Mobile CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm test
      - run: npm run test:coverage

  build-android:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
      - run: npm install
      - run: cd android && ./gradlew assembleRelease

  build-ios:
    needs: test
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm install
      - run: cd ios && pod install
      - run: xcodebuild -workspace AttendanceMobile.xcworkspace -scheme AttendanceMobile archive
```

---

## 📝 Release Notes Template

```markdown
## Version 1.0.0

### Features
- Initial release
- Login with biometric authentication
- Attendance check-in/out
- Real-time chat
- Offline mode support

### Bug Fixes
- Fixed token refresh issue
- Fixed WebSocket reconnection

### Improvements
- Improved app performance
- Enhanced UI/UX

### Known Issues
- None
```

---

## 🆘 Troubleshooting

### iOS Build Issues
- Clean build folder: `Product → Clean Build Folder`
- Reset derived data
- Check signing certificates

### Android Build Issues
- Clean build: `./gradlew clean`
- Invalidate caches in Android Studio
- Check keystore configuration

### App Store Rejection
- Review rejection reason
- Fix issues
- Resubmit with explanation

---

**Next Steps**: Follow this playbook for each release

