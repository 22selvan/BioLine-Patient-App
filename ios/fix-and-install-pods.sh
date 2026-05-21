#!/bin/bash

# Script to fix codegen errors and install pods
# This handles the "Unknown prop type for environment: undefined" error

set -e

echo "=========================================="
echo "Fixing codegen error and installing pods"
echo "=========================================="
echo ""

# Set UTF-8 encoding (required for CocoaPods)
export LANG=en_US.UTF-8

# Clean everything
echo "Step 1: Cleaning previous installations..."
rm -rf Pods Podfile.lock build/generated
echo "✓ Cleaned"

# Clean codegen cache in node_modules
echo ""
echo "Step 2: Cleaning codegen cache..."
cd ..
rm -rf node_modules/.cache 2>/dev/null || true
cd ios
echo "✓ Codegen cache cleaned"

# Try pod install
echo ""
echo "Step 3: Running pod install..."
echo ""

# Run pod install and capture output
if pod install 2>&1 | tee /tmp/pod-install.log; then
    echo ""
    echo "✓ Pod install completed successfully!"
    exit 0
else
    echo ""
    echo "⚠ Pod install encountered errors"
    echo ""
    echo "Checking if codegen error is fatal..."
    
    # Check if Podfile.lock was created despite the error
    if [ -f "Podfile.lock" ]; then
        echo "✓ Podfile.lock was created - pods may be partially installed"
        echo ""
        echo "The codegen error might be non-fatal."
        echo "Try building the project in Xcode to see if it works."
        exit 0
    else
        echo "✗ Podfile.lock was not created"
        echo ""
        echo "Full error log saved to: /tmp/pod-install.log"
        echo "Review the log to identify the specific error."
        exit 1
    fi
fi








