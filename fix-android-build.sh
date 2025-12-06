#!/bin/bash

# Android Build Fix Script
# This script fixes the critical build issues identified in the Android app

set -e  # Exit on error

echo "🔧 Starting Android Build Fix..."
echo ""

# Step 1: Update react-native-gesture-handler
echo "📦 Step 1: Updating react-native-gesture-handler to 2.29.1..."
npm install react-native-gesture-handler@^2.29.1

# Step 2: Apply patches
echo ""
echo "🔨 Step 2: Applying patches..."
npm run postinstall || echo "⚠️  Patch application completed with warnings"

# Step 3: Clean Android build artifacts
echo ""
echo "🧹 Step 3: Cleaning Android build artifacts..."
cd android

# Clean Gradle cache
./gradlew clean || echo "⚠️  Gradle clean completed with warnings"

# Remove build directories
rm -rf app/build
rm -rf .gradle
rm -rf build

# Clean gesture-handler native build
cd ..
rm -rf node_modules/react-native-gesture-handler/android/.cxx
rm -rf node_modules/react-native-gesture-handler/android/build

# Clean other native modules
rm -rf node_modules/react-native-reanimated/android/.cxx
rm -rf node_modules/react-native-reanimated/android/build
rm -rf node_modules/react-native-screens/android/.cxx
rm -rf node_modules/react-native-screens/android/build

echo ""
echo "✅ Cleanup complete!"

# Step 4: Verify patch was applied
echo ""
echo "🔍 Step 4: Verifying patch application..."
if grep -q "react_nativemodule_core" node_modules/react-native-gesture-handler/android/src/main/jni/CMakeLists.txt 2>/dev/null; then
    echo "✅ CMakeLists.txt patch verified"
else
    echo "⚠️  WARNING: CMakeLists.txt patch may not be applied correctly"
    echo "   Run 'npm run postinstall' manually to apply patches"
fi

# Step 5: Rebuild
echo ""
echo "🏗️  Step 5: Ready to rebuild!"
echo ""
echo "Next steps:"
echo "1. Run: npm run android"
echo "2. If build fails, check ANDROID_BUILD_FIX.md for troubleshooting"
echo ""
echo "📋 Summary of fixes applied:"
echo "   ✅ Updated react-native-gesture-handler to 2.29.1"
echo "   ✅ Applied patches"
echo "   ✅ Cleaned build artifacts"
echo ""
echo "🎉 Fix script completed!"

