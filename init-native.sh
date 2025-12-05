#!/bin/bash

# Script to initialize React Native native folders (android/ios)
# This script creates the native project structure without overwriting existing source code

set -e

# Get the project directory (where script is located)
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Initializing React Native native folders..."
echo "📁 Project directory: $PROJECT_DIR"

# Check if android or ios folders already exist
if [ -d "$PROJECT_DIR/android" ] || [ -d "$PROJECT_DIR/ios" ]; then
    echo "⚠️  android or ios folders already exist!"
    read -p "Do you want to backup and recreate them? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if [ -d "$PROJECT_DIR/android" ]; then
            mv "$PROJECT_DIR/android" "$PROJECT_DIR/android.backup.$(date +%s)"
        fi
        if [ -d "$PROJECT_DIR/ios" ]; then
            mv "$PROJECT_DIR/ios" "$PROJECT_DIR/ios.backup.$(date +%s)"
        fi
    else
        echo "❌ Aborting. Please remove or backup existing folders manually."
        exit 1
    fi
fi

# Create a temporary directory for React Native init
TEMP_DIR=$(mktemp -d)
echo "📦 Creating temporary project in $TEMP_DIR..."

cd "$TEMP_DIR"

# Initialize a new React Native project (using new CLI)
npx @react-native-community/cli@latest init TempProject --skip-install --skip-git-init

# Copy android and ios folders to our project
echo "📱 Copying android folder..."
cp -r TempProject/android "$PROJECT_DIR/android"

echo "🍎 Copying ios folder..."
cp -r TempProject/ios "$PROJECT_DIR/ios"

# Clean up
cd "$PROJECT_DIR"
rm -rf "$TEMP_DIR"

echo "✅ Native folders created successfully!"
echo ""
echo "Next steps:"
echo "1. cd ios && pod install && cd .."
echo "2. npm start"
echo "3. npm run ios (or npm run android)"
