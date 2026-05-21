#!/bin/bash

# Script to fix ReactCodegen missing files issue

set -e

echo "🔧 Fixing ReactCodegen build issues..."
echo ""

cd "$(dirname "$0")"

# Step 1: Clean generated files
echo "1. Cleaning generated codegen files..."
rm -rf build/generated/ios/*

# Step 2: Ensure build directory structure exists
echo "2. Creating build directory structure..."
mkdir -p build/generated/ios

# Step 3: Clean pods and reinstall
echo "3. Cleaning pods..."
rm -rf Pods/
rm -f Podfile.lock

echo "4. Reinstalling pods (this will regenerate codegen files)..."
export LANG=en_US.UTF-8
pod install

echo ""
echo "✅ Codegen fix complete!"
echo ""
echo "Next steps:"
echo "1. Close Xcode completely"
echo "2. Open Xcode"
echo "3. Open Bioline_patient.xcworkspace (NOT .xcodeproj)"
echo "4. Product → Clean Build Folder (Shift+Cmd+K)"
echo "5. Build the project"









