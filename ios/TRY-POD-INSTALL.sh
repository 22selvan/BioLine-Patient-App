#!/bin/bash

# Script to try pod install with the codegen error workaround

set -e

echo "=========================================="
echo "Attempting pod install with codegen fix"
echo "=========================================="
echo ""

cd "$(dirname "$0")"

# Set UTF-8 encoding
export LANG=en_US.UTF-8

# Clean everything
echo "Step 1: Cleaning..."
rm -rf Pods Podfile.lock build/generated
echo "✓ Cleaned"

# The codegen_utils.rb file has been patched to handle errors
echo ""
echo "Step 2: Running pod install..."
echo "Note: Codegen errors will be caught and pod install will continue"
echo ""

if pod install; then
    echo ""
    echo "✅ SUCCESS! Pod install completed!"
    echo ""
    echo "Next steps:"
    echo "1. Open Bioline_patient.xcworkspace in Xcode (NOT .xcodeproj)"
    echo "2. Product → Clean Build Folder (Shift+Cmd+K)"
    echo "3. Build the project"
else
    echo ""
    echo "❌ Pod install still failed"
    echo ""
    echo "If you see codegen errors, they should have been caught."
    echo "Check the output above for other errors."
    exit 1
fi








