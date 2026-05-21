#!/bin/bash

# Script to find which packages have libraries that don't support 16 KB alignment
# and provide update recommendations

LLVM_OBJDUMP="/Users/apple/Library/Android/sdk/ndk/27.1.12297006/toolchains/llvm/prebuilt/darwin-x86_64/bin/llvm-objdump"
APK_PATH="${1:-app/build/outputs/apk/release/app-release.apk}"

if [ ! -f "$APK_PATH" ]; then
    echo "Error: APK not found: $APK_PATH"
    echo "Usage: $0 [apk-path]"
    echo "Building APK first..."
    cd "$(dirname "$0")"
    ./gradlew assembleRelease > /dev/null 2>&1
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
fi

echo "=========================================="
echo "Finding 16 KB Alignment Issues"
echo "=========================================="
echo ""
echo "Analyzing: $APK_PATH"
echo ""

# Create temporary directory
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

# Extract APK
echo "Extracting APK..."
unzip -q "$APK_PATH" -d "$TEMP_DIR" "lib/*/*.so" 2>/dev/null

# Function to get package name for a library
get_package_name() {
    local lib_name="$1"
    case "$lib_name" in
        "libreactnative.so") echo "react-native" ;;
        "libjsi.so") echo "react-native" ;;
        "libhermes.so") echo "react-native (Hermes)" ;;
        "libhermestooling.so") echo "react-native (Hermes)" ;;
        "libfbjni.so") echo "react-native" ;;
        "libc++_shared.so") echo "Android NDK C++ Runtime" ;;
        "libreanimated.so") echo "react-native-reanimated" ;;
        "librnscreens.so") echo "react-native-screens" ;;
        "librnskia.so") echo "@shopify/react-native-skia" ;;
        "libworklets.so") echo "react-native-reanimated" ;;
        "libnative-filters.so") echo "react-native (Image Processing)" ;;
        "libnative-imagetranscoder.so") echo "react-native (Image Processing)" ;;
        "libimagepipeline.so") echo "react-native (Fresco)" ;;
        "libpdfium.so") echo "react-native-pdf (PDFium)" ;;
        "libpdfiumandroid.so") echo "react-native-pdf (PDFium)" ;;
        *) echo "Unknown (library: $lib_name)" ;;
    esac
}

# Find all .so files
SO_FILES=$(find "$TEMP_DIR/lib" -name "*.so" 2>/dev/null | sort)

FAILED_LIBS=""
FAILED_ARCHS=""
FAILED_PACKAGES=""

echo "Checking libraries..."
echo ""

for SO_FILE in $SO_FILES; do
    LIB_NAME=$(basename "$SO_FILE")
    ARCH=$(basename $(dirname "$SO_FILE"))
    
    # Get LOAD segments with alignment
    ALIGN_LINE=$("$LLVM_OBJDUMP" -p "$SO_FILE" 2>/dev/null | grep -E "^    LOAD.*align" | head -1)
    
    if [ -z "$ALIGN_LINE" ]; then
        continue
    fi
    
    # Check if it's 16 KB aligned (2**14 or higher)
    if echo "$ALIGN_LINE" | grep -qE "align 2\*\*1[4-9]|align 2\*\*[2-9][0-9]"; then
        # 16 KB or higher - OK
        continue
    fi
    
    # Check if it's 4 KB (2**12) or 8 KB (2**13)
    if echo "$ALIGN_LINE" | grep -qE "align 2\*\*1[0-3]"; then
        POWER=$(echo "$ALIGN_LINE" | sed -E 's/.*align 2\*\*([0-9]+).*/\1/')
        case $POWER in
            12) ALIGN_SIZE=4096 ;;
            13) ALIGN_SIZE=8192 ;;
            *) ALIGN_SIZE="unknown" ;;
        esac
        
        FAILED_LIBS="$FAILED_LIBS $LIB_NAME"
        FAILED_ARCHS="$FAILED_ARCHS $ARCH"
        
        # Find package
        PACKAGE=$(get_package_name "$LIB_NAME")
        FAILED_PACKAGES="$FAILED_PACKAGES $PACKAGE"
        
        echo "  ❌ $ARCH/$LIB_NAME: ${ALIGN_SIZE} bytes (needs 16 KB) - Package: $PACKAGE"
    fi
done

echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="
echo ""

# Count libraries
FAILED_COUNT=$(echo "$FAILED_LIBS" | wc -w | tr -d ' ')

echo "Libraries with 16 KB alignment issues: $FAILED_COUNT"
echo ""
echo "Packages that need updates:"
echo ""

# Count packages (simple approach)
echo "$FAILED_PACKAGES" | tr ' ' '\n' | grep -v '^$' | sort | uniq -c | sort -rn | while read COUNT PACKAGE; do
    echo "  - $PACKAGE ($COUNT library/ies)"
done

echo ""
echo "=========================================="
echo "Update Recommendations"
echo "=========================================="
echo ""

# Check package.json for current versions
if [ -f "../package.json" ]; then
    echo "Current package versions:"
    echo ""
    
    for PACKAGE in "${!PACKAGE_COUNT[@]}"; do
        # Extract package name (remove extra info in parentheses)
        PKG_NAME=$(echo "$PACKAGE" | sed 's/ (.*//')
        
        # Map to npm package name
        case $PKG_NAME in
            "react-native")
                PKG_NAME="react-native"
                ;;
            "react-native-reanimated")
                PKG_NAME="react-native-reanimated"
                ;;
            "react-native-screens")
                PKG_NAME="react-native-screens"
                ;;
            "@shopify/react-native-skia")
                PKG_NAME="@shopify/react-native-skia"
                ;;
            "react-native-pdf")
                PKG_NAME="react-native-pdf"
                ;;
            *)
                PKG_NAME=""
                ;;
        esac
        
        if [ -n "$PKG_NAME" ] && [ "$PKG_NAME" != "Android NDK C++ Runtime" ] && [ "$PKG_NAME" != "Unknown" ]; then
            CURRENT_VERSION=$(grep -E "\"$PKG_NAME\"" ../package.json | head -1 | sed -E 's/.*"'"$PKG_NAME"'":\s*"([^"]+)".*/\1/')
            if [ -n "$CURRENT_VERSION" ]; then
                echo "  $PKG_NAME: $CURRENT_VERSION"
            fi
        fi
    done
fi

echo ""
echo "=========================================="
echo "Next Steps"
echo "=========================================="
echo ""
echo "1. Update packages to latest versions:"
echo "   npm update react-native react-native-reanimated react-native-screens @shopify/react-native-skia react-native-pdf"
echo ""
echo "2. Check for 16 KB support in package release notes"
echo ""
echo "3. If packages don't support 16 KB yet:"
echo "   - Contact package maintainers"
echo "   - Consider removing 32-bit architectures (armeabi-v7a, x86)"
echo "   - Wait for updates with 16 KB support"
echo ""
echo "4. Rebuild and verify:"
echo "   cd android"
echo "   ./gradlew clean assembleRelease"
echo "   ./check-elf-alignment.sh"
echo ""
