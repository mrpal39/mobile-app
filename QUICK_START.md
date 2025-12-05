# ⚡ Quick Start Guide
## Get the app running in 5 minutes

---

## ⚠️ Prerequisites

Before starting, you need to initialize the native folders (android/ios):

```bash
# Option 1: Use the script (recommended)
npm run init-native

# Option 2: Manual method
mkdir temp && cd temp && npx @react-native-community/cli@latest init TempProject --skip-install --skip-git-init && cp -r TempProject/android ../android && cp -r TempProject/ios ../ios && cd .. && rm -rf temp
```

---

## Step 1: Install Dependencies

```bash
cd mobile-app
npm install
```

---

## Step 2: Initialize Native Folders (First Time Only)

```bash
# Run the initialization script
npm run init-native

# Or manually (see INIT_NATIVE.md)
```

**After initialization:**
```bash
# iOS (macOS only)
cd ios && pod install && cd ..
```

---

## Step 3: Start Metro Bundler

```bash
npm start
```

**Expected output:**
```
Metro waiting on port 8081
Loading dependency graph...
```

If you see "No Metro config found" error:
- ✅ This is now fixed! The `metro.config.js` file has been created.
- Run `npm start` again

---

## Step 4: Run on iOS (macOS only)

**In a new terminal:**
```bash
npm run ios
```

---

## Step 5: Run on Android

**Make sure Android emulator is running or device connected:**
```bash
npm run android
```

---

## ✅ That's It!

The app should now launch on your device/simulator.

---

## 🐛 Troubleshooting

### Missing android/ios folders
**Error:** `android/` or `ios/` folder not found

**Solution:**
```bash
npm run init-native
```

### SQLite Storage Warning
**Warning:** `Package react-native-sqlite-storage contains invalid configuration`

**Solution:** This warning is **harmless**. The package still works. You can ignore it.

### Metro Cache Issues
```bash
npm start -- --reset-cache
```

### iOS Pod Install Issues
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Still Having Issues?
- Check [SETUP.md](./SETUP.md) for detailed setup instructions
- Check [INIT_NATIVE.md](./INIT_NATIVE.md) for native folder initialization
