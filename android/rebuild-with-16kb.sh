#!/bin/bash

# Script to clean and rebuild the project with 16 KB alignment
# This forces a complete rebuild which may help with alignment

set -e

echo "=========================================="
echo "Rebuilding with 16 KB Alignment"
echo "=========================================="
echo ""

cd "$(dirname "$0")"

echo "Step 1: Cleaning build artifacts..."
./gradlew clean
rm -rf app/build
rm -rf build
rm -rf .gradle/caches

echo ""
echo "Step 2: Verifying configuration..."
echo "  - AGP version: $(grep 'classpath.*gradle' build.gradle | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
echo "  - NDK version: $(grep 'ndkVersion' build.gradle | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
echo "  - 16 KB flags configured: $(grep -q 'max-page-size=16384' gradle.properties && echo 'YES' || echo 'NO')"

echo ""
echo "Step 3: Building release APK..."
./gradlew assembleRelease

echo ""
echo "Step 4: Verifying 16 KB alignment..."
if [ -f "check-elf-alignment.sh" ]; then
    ./check-elf-alignment.sh
else
    echo "  ⚠️  Alignment check script not found. Run manually:"
    echo "     ./check-elf-alignment.sh"
fi

echo ""
echo "=========================================="
echo "Build complete!"
echo "=========================================="
echo ""
echo "APK location: app/build/outputs/apk/release/app-release.apk"
echo ""
echo "To verify alignment manually:"
echo "  cd android"
echo "  ./check-elf-alignment.sh"
