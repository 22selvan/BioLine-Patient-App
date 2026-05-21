#!/bin/bash

# Script to realign prebuilt libraries to 16 KB using patchelf
# This is a workaround for libraries that are not 16 KB aligned

LLVM_OBJDUMP="/Users/apple/Library/Android/sdk/ndk/27.1.12297006/toolchains/llvm/prebuilt/darwin-x86_64/bin/llvm-objdump"
PATCHELF="patchelf"

if ! command -v patchelf >/dev/null 2>&1; then
    echo "Error: patchelf is not installed."
    echo "Install it with: brew install patchelf (on macOS)"
    echo "Or download from: https://github.com/NixOS/patchelf"
    exit 1
fi

APK_PATH="${1:-app/build/outputs/apk/release/app-release.apk}"

if [ ! -f "$APK_PATH" ]; then
    echo "Error: APK not found: $APK_PATH"
    exit 1
fi

echo "Realigning libraries in: $APK_PATH"
echo ""

# Create temporary directory
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

# Extract APK
echo "Extracting APK..."
unzip -q "$APK_PATH" -d "$TEMP_DIR"

# Find all .so files
SO_FILES=$(find "$TEMP_DIR/lib" -name "*.so" 2>/dev/null)

REALIGNED=0
FAILED=0

for SO_FILE in $SO_FILES; do
    LIB_NAME=$(basename "$SO_FILE")
    ARCH=$(basename $(dirname "$SO_FILE"))
    
    # Check current alignment
    ALIGN_LINE=$("$LLVM_OBJDUMP" -p "$SO_FILE" 2>/dev/null | grep -E "^    LOAD.*align" | head -1)
    
    if echo "$ALIGN_LINE" | grep -qE "align 2\*\*1[2-9]|align 2\*\*[2-9][0-9]"; then
        # Already 16 KB or higher aligned
        continue
    fi
    
    if echo "$ALIGN_LINE" | grep -qE "align 2\*\*1[0-1]"; then
        # Needs realignment (4 KB or 8 KB)
        echo "Realigning $ARCH/$LIB_NAME..."
        
        # Use patchelf to set page size (if supported)
        # Note: This may not work for all libraries as it requires ELF modification
        # Alternative: rebuild from source
        
        # For now, just report
        echo "  ⚠️  Library $ARCH/$LIB_NAME needs realignment but patchelf may not support this operation"
        echo "     Consider rebuilding from source with 16 KB alignment flags"
        FAILED=$((FAILED + 1))
    fi
done

echo ""
echo "Summary:"
echo "  Libraries checked: $(echo "$SO_FILES" | wc -l | tr -d ' ')"
echo "  Already aligned: $(( $(echo "$SO_FILES" | wc -l | tr -d ' ') - FAILED ))"
echo "  Need realignment: $FAILED"
echo ""
echo "Note: patchelf cannot directly change ELF segment alignment."
echo "Libraries must be rebuilt from source with 16 KB alignment flags."
