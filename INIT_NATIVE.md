# 📱 Initialize Native Folders (Android & iOS)
## Generate android/ and ios/ folders for React Native

---

## ⚠️ Important

The `android` and `ios` folders contain native code and are required to build and run the app. They need to be generated using React Native CLI.

---

## 🚀 Quick Method (Recommended)

### Option 1: Using the Script

```bash
# Make script executable
chmod +x init-native.sh

# Run the script
./init-native.sh
```

### Option 2: Manual Method

```bash
# Create a temporary React Native project
mkdir temp-rn-init
cd temp-rn-init
npx @react-native-community/cli@latest init TempProject --skip-install --skip-git-init

# Copy android and ios folders to your project
cp -r TempProject/android ../android
cp -r TempProject/ios ../ios

# Clean up
cd ..
rm -rf temp-rn-init
```

---

## 📋 After Initialization

### 1. Install iOS Dependencies (macOS only)

```bash
cd ios
pod install
cd ..
```

### 2. Update App Name in Native Projects

**iOS (`ios/AttendanceMobile/Info.plist`):**
```xml
<key>CFBundleDisplayName</key>
<string>Attendance</string>
```

**Android (`android/app/src/main/res/values/strings.xml`):**
```xml
<resources>
    <string name="app_name">Attendance</string>
</resources>
```

### 3. Update Package Name (if needed)

**Android (`android/app/build.gradle`):**
```gradle
applicationId "com.attendance.mobile"
```

**iOS (`ios/AttendanceMobile.xcodeproj/project.pbxproj`):**
- Update `PRODUCT_BUNDLE_IDENTIFIER` to `com.attendance.mobile`

---

## ✅ Verify Setup

```bash
# Check folders exist
ls -la android/
ls -la ios/

# Test build (iOS)
npm run ios

# Test build (Android)
npm run android
```

---

## 🐛 Troubleshooting

### iOS: Pod Install Fails
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android: Gradle Sync Fails
```bash
cd android
./gradlew clean
cd ..
```

### Metro Bundler Issues
```bash
npm start -- --reset-cache
```

---

## 📝 Notes

- The native folders are large (100MB+)
- They should be committed to git (unless using a monorepo)
- Don't manually edit native code unless necessary
- Use React Native CLI commands for native changes

---

**After initialization, you can run the app!** 🎉

