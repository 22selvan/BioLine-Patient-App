#!/bin/bash

# Comprehensive script to update packages and fix 16 KB alignment issues

set -e

cd "$(dirname "$0")/.."

echo "=========================================="
echo "Updating Packages for 16 KB Support"
echo "=========================================="
echo ""

# Step 1: Check current versions
echo "Step 1: Checking current package versions..."
echo ""

PACKAGES=(
    "react-native"
    "react-native-reanimated"
    "react-native-screens"
    "react-native-pdf"
    "@shopify/react-native-skia"
)

for PKG in "${PACKAGES[@]}"; do
    CURRENT=$(grep -E "\"$PKG\"" package.json | head -1 | sed -E 's/.*"'"$PKG"'":\s*"([^"]+)".*/\1/' || echo "not found")
    if [ "$CURRENT" != "not found" ] && [ -n "$CURRENT" ]; then
        echo "  $PKG: $CURRENT"
    fi
done

echo ""
echo "Step 2: Checking for updates..."
echo ""

# Step 2: Update packages
echo "Updating packages to latest versions..."
echo ""

npm update react-native react-native-reanimated react-native-screens react-native-pdf @shopify/react-native-skia

echo ""
echo "Step 3: Cleaning build artifacts..."
echo ""

cd android
./gradlew clean > /dev/null 2>&1 || true
rm -rf app/build
rm -rf build
rm -rf .gradle/caches

echo ""
echo "Step 4: Rebuilding APK..."
echo ""

./gradlew assembleRelease

echo ""
echo "Step 5: Verifying 16 KB alignment..."
echo ""

if [ -f "check-elf-alignment.sh" ]; then
    ./check-elf-alignment.sh
else
    echo "  ⚠️  Alignment check script not found"
fi

echo ""
echo "=========================================="
echo "Update Complete!"
echo "=========================================="
echo ""
echo "If libraries still show 4 KB alignment:"
echo "  1. Check package release notes for 16 KB support"
echo "  2. Consider removing 32-bit architectures:"
echo "     Edit android/gradle.properties:"
echo "     reactNativeArchitectures=arm64-v8a,x86_64"
echo ""

