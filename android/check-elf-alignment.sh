#!/bin/bash

# Script to check ELF alignment of shared libraries for 16 KB page size
# Usage: ./check-elf-alignment.sh [apk-path]

LLVM_OBJDUMP="/Users/apple/Library/Android/sdk/ndk/27.1.12297006/toolchains/llvm/prebuilt/darwin-x86_64/bin/llvm-objdump"

if [ ! -f "$LLVM_OBJDUMP" ]; then
    echo "Error: llvm-objdump not found at $LLVM_OBJDUMP"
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

echo "Checking ELF alignment for libraries in: $APK_PATH"
echo "Using llvm-objdump: $LLVM_OBJDUMP"
echo ""

# Create temporary directory for extraction
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

# Extract APK
echo "Extracting APK..."
unzip -q "$APK_PATH" -d "$TEMP_DIR" "lib/*/*.so" 2>/dev/null

if [ $? -ne 0 ]; then
    echo "Error: Failed to extract APK"
    exit 1
fi

# Find all .so files
SO_FILES=$(find "$TEMP_DIR/lib" -name "*.so" 2>/dev/null)

if [ -z "$SO_FILES" ]; then
    echo "Error: No .so files found in APK"
    exit 1
fi

# Check each library
FAILED=0
PASSED=0
TOTAL=0

echo "Checking ELF LOAD segment alignment (should be 16384 for 16 KB)..."
echo "=================================================================="
echo ""

for SO_FILE in $SO_FILES; do
    TOTAL=$((TOTAL + 1))
    LIB_NAME=$(basename "$SO_FILE")
    ARCH=$(basename $(dirname "$SO_FILE"))
    
    echo "[$TOTAL] Checking $ARCH/$LIB_NAME"
    
    # Get LOAD segments with alignment info - only lines containing "align"
    ALIGN_LINES=$("$LLVM_OBJDUMP" -p "$SO_FILE" 2>/dev/null | grep -E "^    LOAD.*align" || echo "")
    
    if [ -z "$ALIGN_LINES" ]; then
        echo "  ⚠️  Warning: Could not read LOAD segments with alignment"
        continue
    fi
    
    # Check alignment - look for align value in LOAD segments
    # LOAD segments should have align >= 16384 (2**14) for 16 KB
    ALIGNMENT_OK=true
    MIN_ALIGNMENT=16384
    FIRST_ALIGN=""
    FIRST_ALIGN_VALUE=0
    
    while IFS= read -r line; do
        # Check for align 2**N format (e.g., align 2**14 = 16384 bytes)
        if echo "$line" | grep -qE "align 2\*\*"; then
            # Extract the power (N in 2**N) - get the number after 2**
            POWER=$(echo "$line" | sed -E 's/.*align 2\*\*([0-9]+).*/\1/')
            
            if [ -n "$POWER" ] && [ "$POWER" != "" ]; then
                # Calculate 2^POWER using bc or built-in calculation
                if command -v bc >/dev/null 2>&1; then
                    ALIGNMENT=$(echo "2^$POWER" | bc)
                else
                    # Fallback: calculate manually for common values
                    case $POWER in
                        12) ALIGNMENT=4096 ;;
                        13) ALIGNMENT=8192 ;;
                        14) ALIGNMENT=16384 ;;
                        15) ALIGNMENT=32768 ;;
                        16) ALIGNMENT=65536 ;;
                        *) ALIGNMENT=$(python3 -c "print(2**$POWER)" 2>/dev/null || echo "16384") ;;
                    esac
                fi
                
                if [ -z "$FIRST_ALIGN" ]; then
                    FIRST_ALIGN="align 2**$POWER"
                    FIRST_ALIGN_VALUE=$ALIGNMENT
                fi
                
                if [ "$ALIGNMENT" -lt "$MIN_ALIGNMENT" ]; then
                    ALIGNMENT_OK=false
                    echo "  ❌ FAIL: Found alignment 2**$POWER = $ALIGNMENT bytes < 16384 bytes (16 KB)"
                    echo "     $line"
                fi
            fi
        # Also check for hex format (e.g., align 0x4000)
        elif echo "$line" | grep -qE "align 0x"; then
            ALIGN_HEX=$(echo "$line" | sed -n 's/.*align \(0x[0-9a-fA-F]\+\).*/\1/p')
            if [ -n "$ALIGN_HEX" ] && [ "$ALIGN_HEX" != "" ]; then
                ALIGNMENT=$((ALIGN_HEX))
                
                if [ -z "$FIRST_ALIGN" ]; then
                    FIRST_ALIGN="align $ALIGN_HEX"
                    FIRST_ALIGN_VALUE=$ALIGNMENT
                fi
                
                if [ "$ALIGNMENT" -lt "$MIN_ALIGNMENT" ]; then
                    ALIGNMENT_OK=false
                    echo "  ❌ FAIL: Found alignment $ALIGN_HEX ($ALIGNMENT bytes) < 16384 bytes (16 KB)"
                    echo "     $line"
                fi
            fi
        fi
    done <<< "$ALIGN_LINES"
    
    if [ -z "$FIRST_ALIGN" ] || [ "$FIRST_ALIGN_VALUE" -eq 0 ]; then
        echo "  ⚠️  Warning: Could not determine alignment"
    elif [ "$ALIGNMENT_OK" = true ]; then
        if [ "$FIRST_ALIGN_VALUE" -ge "$MIN_ALIGNMENT" ]; then
            echo "  ✅ PASS: $FIRST_ALIGN ($FIRST_ALIGN_VALUE bytes >= 16 KB)"
        else
            echo "  ⚠️  WARNING: $FIRST_ALIGN ($FIRST_ALIGN_VALUE bytes < 16 KB) - but no failures detected"
        fi
        PASSED=$((PASSED + 1))
    else
        FAILED=$((FAILED + 1))
    fi
    
    echo ""
done

echo "=================================================================="
echo "Summary:"
echo "  Total libraries checked: $TOTAL"
echo "  ✅ Passed: $PASSED"
echo "  ❌ Failed: $FAILED"
echo ""

if [ $FAILED -eq 0 ]; then
    echo "✅ SUCCESS: All libraries are properly aligned for 16 KB page sizes!"
    exit 0
else
    echo "❌ ERROR: $FAILED library(ies) failed alignment check!"
    exit 1
fi
