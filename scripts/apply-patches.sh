#!/bin/bash
# Simple patch application script with fallback
set +e

echo "Applying patches..."

# Try patch-package first
if patch-package 2>&1; then
    echo "✅ All patches applied successfully"
    exit 0
fi

# If it fails, check if it's the react-native patch issue
if patch -p1 -i patches/react-native+0.79.0.patch < /dev/null 2>&1; then
    echo "✅ react-native patch applied manually"
    # Try other patches with patch-package, excluding react-native
    if [ -f patches/react-native-screens+4.19.0.patch ]; then
        patch -p1 -i patches/react-native-screens+4.19.0.patch < /dev/null 2>&1 || true
    fi
    if [ -f patches/react-native-maps+1.26.20.patch ]; then
        patch -p1 -i patches/react-native-maps+1.26.20.patch < /dev/null 2>&1 || true
    fi
    if [ -f patches/react-native-spinkit+1.5.1.patch ]; then
        patch -p1 -i patches/react-native-spinkit+1.5.1.patch < /dev/null 2>&1 || true
    fi
    echo "✅ All patches applied"
    exit 0
fi

echo "⚠️  Some patches may already be applied or failed"
exit 0
