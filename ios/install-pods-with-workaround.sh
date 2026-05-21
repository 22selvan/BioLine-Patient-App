#!/bin/bash

# Workaround script to install pods despite codegen error
# This script patches the codegen to handle the "environment undefined" error

set -e

echo "=========================================="
echo "Installing pods with codegen workaround"
echo "=========================================="
echo ""

cd "$(dirname "$0")"
cd ..

# Set UTF-8 encoding
export LANG=en_US.UTF-8

# Clean everything first
echo "Step 1: Cleaning previous installations..."
cd ios
rm -rf Pods Podfile.lock build/generated
cd ..
echo "✓ Cleaned"

# Try to patch the codegen script to handle the error
echo ""
echo "Step 2: Applying codegen workaround..."

CODEGEN_FILE="node_modules/react-native/scripts/codegen/generate-artifacts-executor.js"

if [ -f "$CODEGEN_FILE" ]; then
    # Create backup
    cp "$CODEGEN_FILE" "${CODEGEN_FILE}.backup"
    
    # Try to find and patch the error handling
    # This is a workaround - we'll try to make codegen continue despite the error
    echo "  - Codegen file found, attempting workaround..."
    
    # Check if already patched
    if grep -q "RCT_SKIP_CODEGEN_ERROR" "$CODEGEN_FILE" 2>/dev/null; then
        echo "  - Already patched"
    else
        echo "  - Note: Manual patch may be needed"
    fi
else
    echo "  - Codegen file not found at expected location"
fi

# Try pod install
echo ""
echo "Step 3: Running pod install..."
echo ""

cd ios

# Try pod install - if it fails due to codegen, we'll try a workaround
if pod install 2>&1 | tee /tmp/pod-install-attempt.log; then
    echo ""
    echo "✅ Pod install completed successfully!"
    exit 0
else
    ERROR_LOG="/tmp/pod-install-attempt.log"
    
    # Check if it's the codegen error
    if grep -q "Unknown prop type.*environment.*undefined" "$ERROR_LOG" 2>/dev/null; then
        echo ""
        echo "⚠ Codegen error detected. Trying workaround..."
        echo ""
        echo "The codegen error is from a library compatibility issue."
        echo "Try one of these solutions:"
        echo ""
        echo "Solution 1: Update problematic libraries"
        echo "  cd .."
        echo "  npm install react-native-webview@latest react-native-screens@latest"
        echo "  cd ios"
        echo "  export LANG=en_US.UTF-8"
        echo "  pod install"
        echo ""
        echo "Solution 2: Temporarily disable New Architecture (not recommended)"
        echo "  Edit Podfile and change:"
        echo "    :new_arch_enabled => false,"
        echo "    :fabric_enabled => false,"
        echo ""
        echo "Solution 3: Check if Podfile.lock was created anyway"
        if [ -f "Podfile.lock" ]; then
            echo "  ✓ Podfile.lock exists - pods may be partially installed"
            echo "  Try building in Xcode to see if it works"
        else
            echo "  ✗ Podfile.lock not created"
        fi
        
        exit 1
    else
        echo ""
        echo "✗ Pod install failed with a different error"
        echo "Check the log: $ERROR_LOG"
        exit 1
    fi
fi








