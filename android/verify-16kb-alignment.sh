#!/bin/bash

# Script to verify 16 KB alignment of APK files
# Usage: ./verify-16kb-alignment.sh [apk-path]

# Find zipalign in Android SDK
ZIPALIGN_PATH=$(find ~/Library/Android/sdk -name "zipalign" 2>/dev/null | head -1)

if [ -z "$ZIPALIGN_PATH" ]; then
    echo "Error: zipalign not found. Please ensure Android SDK is installed."
    exit 1
fi

# Determine APK path
if [ -n "$1" ]; then
    APK_PATH="$1"
elif [ -f "app/build/outputs/apk/release/app-release.apk" ]; then
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
elif [ -f "app/build/outputs/apk/debug/app-debug.apk" ]; then
    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
else
    echo "Error: APK file not found. Please specify the path or build the app first."
    echo "Usage: $0 [apk-path]"
    exit 1
fi

if [ ! -f "$APK_PATH" ]; then
    echo "Error: APK file not found: $APK_PATH"
    exit 1
fi

echo "Verifying 16 KB alignment for: $APK_PATH"
echo "Using zipalign: $ZIPALIGN_PATH"
echo ""

$ZIPALIGN_PATH -c -P 16 -v 4 "$APK_PATH"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ SUCCESS: APK is properly aligned for 16 KB page sizes!"
else
    echo ""
    echo "❌ ERROR: APK alignment verification failed!"
    exit 1
fi

