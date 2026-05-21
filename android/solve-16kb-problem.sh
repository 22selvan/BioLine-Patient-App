#!/bin/bash

# Complete solution to solve 16 KB alignment problem
# This script provides two options:
# 1. Quick fix: Remove 32-bit architectures (recommended)
# 2. Update packages and rebuild

set -e

cd "$(dirname "$0")"

echo "=========================================="
echo "16 KB Alignment Problem Solver"
echo "=========================================="
echo ""
echo "Current situation:"
echo "  - 38 libraries: 16 KB aligned (all 64-bit)"
echo "  - 22 libraries: 4 KB aligned (all 32-bit)"
echo ""
echo "Two solutions available:"
echo ""
echo "Option 1: QUICK FIX (Recommended)"
echo "  Remove 32-bit architectures (armeabi-v7a, x86)"
echo "  Result: All 60 libraries will be 16 KB aligned"
echo "  Trade-off: App won't run on very old 32-bit devices"
echo ""
echo "Option 2: UPDATE PACKAGES"
echo "  Update React Native and dependencies to latest versions"
echo "  Result: May get 16 KB aligned prebuilts"
echo "  Trade-off: Major version update, may have breaking changes"
echo ""
read -p "Choose option (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo "Applying Quick Fix: Removing 32-bit architectures..."
        echo ""
        
        # Backup gradle.properties
        cp gradle.properties gradle.properties.backup
        
        # Update gradle.properties
        if grep -q "reactNativeArchitectures=" gradle.properties; then
            sed -i '' 's/reactNativeArchitectures=.*/reactNativeArchitectures=arm64-v8a,x86_64/' gradle.properties
        else
            echo "reactNativeArchitectures=arm64-v8a,x86_64" >> gradle.properties
        fi
        
        echo "✅ Updated gradle.properties"
        echo "   Changed: reactNativeArchitectures=arm64-v8a,x86_64"
        echo ""
        
        echo "Cleaning and rebuilding..."
        ./gradlew clean > /dev/null 2>&1
        ./gradlew assembleRelease
        
        echo ""
        echo "Verifying alignment..."
        if [ -f "check-elf-alignment.sh" ]; then
            ./check-elf-alignment.sh
        fi
        
        echo ""
        echo "✅ Quick fix applied!"
        echo "   All libraries should now be 16 KB aligned."
        echo "   To revert: cp gradle.properties.backup gradle.properties"
        ;;
    2)
        echo ""
        echo "Updating packages..."
        echo ""
        
        cd ..
        
        echo "Step 1: Updating packages..."
        npm update react-native react-native-reanimated react-native-screens react-native-pdf @shopify/react-native-skia
        
        echo ""
        echo "Step 2: Installing dependencies..."
        npm install
        
        echo ""
        echo "Step 3: Cleaning Android build..."
        cd android
        ./gradlew clean > /dev/null 2>&1
        rm -rf app/build build .gradle/caches
        
        echo ""
        echo "Step 4: Rebuilding APK..."
        ./gradlew assembleRelease
        
        echo ""
        echo "Step 5: Verifying alignment..."
        if [ -f "check-elf-alignment.sh" ]; then
            ./check-elf-alignment.sh
        else
            echo "  Run manually: ./check-elf-alignment.sh"
        fi
        
        echo ""
        echo "✅ Packages updated!"
        echo "   Check the alignment results above."
        echo "   If libraries still show 4 KB, consider Option 1 (remove 32-bit)."
        ;;
    *)
        echo "Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "=========================================="
echo "Done!"
echo "=========================================="
