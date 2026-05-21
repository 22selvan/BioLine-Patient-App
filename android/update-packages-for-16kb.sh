#!/bin/bash

# Script to find packages that need updates for 16 KB support
# and provide update commands

set -e

cd "$(dirname "$0")/.."

echo "=========================================="
echo "Package Update Analysis for 16 KB Support"
echo "=========================================="
echo ""

# First, check if APK exists, if not build it
if [ ! -f "android/app/build/outputs/apk/release/app-release.apk" ]; then
    echo "Building APK first..."
    cd android
    ./gradlew assembleRelease > /dev/null 2>&1
    cd ..
fi

# Run the find script
echo "Analyzing libraries..."
echo ""
cd android
./find-16kb-issues.sh > /tmp/16kb_analysis.txt 2>&1
cd ..

# Extract package names that need updates
PACKAGES_TO_UPDATE=()

# Check package.json for packages that might need updates
echo "Checking packages with native code..."
echo ""

# Key packages that commonly have native libraries
NATIVE_PACKAGES=(
    "react-native"
    "react-native-reanimated"
    "react-native-screens"
    "@shopify/react-native-skia"
    "react-native-pdf"
    "react-native-gesture-handler"
    "react-native-maps"
    "react-native-webview"
    "react-native-image-picker"
    "react-native-permissions"
)

echo "Current versions vs Latest available:"
echo "======================================"
echo ""

for PKG in "${NATIVE_PACKAGES[@]}"; do
    # Get current version from package.json
    CURRENT=$(grep -E "\"$PKG\"" package.json | head -1 | sed -E 's/.*"'"$PKG"'":\s*"([^"]+)".*/\1/' || echo "not found")
    
    if [ "$CURRENT" != "not found" ] && [ -n "$CURRENT" ]; then
        echo -n "  $PKG: $CURRENT"
        
        # Check for latest version (if npm is available)
        if command -v npm >/dev/null 2>&1; then
            LATEST=$(npm view "$PKG" version 2>/dev/null || echo "unknown")
            if [ "$LATEST" != "unknown" ] && [ "$LATEST" != "$CURRENT" ]; then
                echo " → Latest: $LATEST (UPDATE AVAILABLE)"
                PACKAGES_TO_UPDATE+=("$PKG@$LATEST")
            else
                echo " (latest)"
            fi
        else
            echo ""
        fi
    fi
done

echo ""
echo "=========================================="
echo "Update Commands"
echo "=========================================="
echo ""

if [ ${#PACKAGES_TO_UPDATE[@]} -gt 0 ]; then
    echo "Packages with updates available:"
    echo ""
    echo "  npm install \\"
    for PKG in "${PACKAGES_TO_UPDATE[@]}"; do
        echo "    $PKG \\"
    done | sed '$ s/ \\$//'
    echo ""
else
    echo "All checked packages are up to date."
    echo ""
    echo "However, they may still not support 16 KB alignment."
    echo "Check package release notes for 16 KB support."
    echo ""
fi

echo "To update all packages to latest versions:"
echo "  npm update react-native react-native-reanimated react-native-screens @shopify/react-native-skia react-native-pdf react-native-gesture-handler react-native-maps react-native-webview react-native-image-picker react-native-permissions"
echo ""

echo "=========================================="
echo "16 KB Support Status"
echo "=========================================="
echo ""

# Show the analysis results
if [ -f /tmp/16kb_analysis.txt ]; then
    cat /tmp/16kb_analysis.txt
fi

echo ""
echo "=========================================="
echo "Recommended Actions"
echo "=========================================="
echo ""
echo "1. Update all packages to latest versions"
echo "2. Check each package's GitHub/release notes for 16 KB support"
echo "3. If packages don't support 16 KB:"
echo "   - Remove 32-bit architectures (armeabi-v7a, x86) from gradle.properties"
echo "   - This will keep only 64-bit libraries (all 16 KB aligned)"
echo ""
echo "4. After updates, rebuild and verify:"
echo "   cd android"
echo "   ./gradlew clean assembleRelease"
echo "   ./check-elf-alignment.sh"
echo ""

