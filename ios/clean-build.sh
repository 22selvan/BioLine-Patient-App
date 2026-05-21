#!/bin/bash

# Script to clean Xcode build artifacts and resolve PIF transfer session errors

echo "🧹 Cleaning Xcode build artifacts..."

# Kill any running build processes
echo "1. Stopping build service..."
killall XCBBuildService 2>/dev/null || true
killall xcodebuild 2>/dev/null || true

# Clean iOS build folder
echo "2. Cleaning iOS build folder..."
cd "$(dirname "$0")"
rm -rf build/

# Clean DerivedData
echo "3. Cleaning DerivedData..."
rm -rf ~/Library/Developer/Xcode/DerivedData/*

# Clean Swift Package Manager caches
echo "4. Cleaning Swift Package Manager caches..."
rm -rf ~/Library/Caches/org.swift.swiftpm
rm -rf ~/Library/org.swift.swiftpm

# Clean module cache
echo "5. Cleaning module cache..."
rm -rf ~/Library/Developer/Xcode/UserData/ModuleCache.noindex

echo "✅ Cleanup complete!"
echo ""
echo "Next steps:"
echo "1. Close Xcode completely (Cmd+Q)"
echo "2. Reopen Xcode"
echo "3. Open your project"
echo "4. Clean Build Folder: Product → Clean Build Folder (Shift+Cmd+K)"
echo "5. Try building again"









