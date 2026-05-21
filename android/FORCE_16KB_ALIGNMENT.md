# Force All Libraries to 16 KB Alignment

## Problem
Currently, 22 out of 60 libraries are only 4 KB aligned (armeabi-v7a and x86 architectures). These are mostly prebuilt libraries from React Native and dependencies.

## Solution: Force Source Builds

To ensure all 60 libraries are 16 KB aligned, we need to force React Native and dependencies to rebuild from source with 16 KB alignment flags.

### Step 1: Clean Build Environment

```bash
cd android
./gradlew clean
rm -rf app/build
rm -rf build
rm -rf .gradle
```

### Step 2: Delete Prebuilt Libraries

The prebuilt libraries are typically in:
- `node_modules/react-native/android/` 
- `node_modules/*/android/build/`

You may need to delete prebuilt `.so` files to force rebuilds. However, **be careful** as this might break the build if source isn't available.

### Step 3: Configure React Native to Build from Source

Add to `android/gradle.properties`:

```properties
# Force React Native to build from source (if supported)
REACT_NATIVE_BUILD_FROM_SOURCE=true
```

### Step 4: Rebuild with 16 KB Flags

The configuration is already in place:
- ✅ `android/app/build.gradle` has `ndk.ldFlags` set
- ✅ `android/gradle.properties` has `android.ndk.ldFlags` set

Now rebuild:

```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

### Step 5: Verify Alignment

```bash
cd android
./check-elf-alignment.sh
```

## Alternative: Update React Native

React Native 0.79.0 might not have 16 KB aligned prebuilts for all architectures. Consider:

1. **Upgrade to React Native 0.80+** (if available) which may have better 16 KB support
2. **Check React Native GitHub** for 16 KB alignment patches
3. **Build React Native from source** with 16 KB flags

## Manual Approach: Rebuild Specific Libraries

If you need to rebuild specific libraries:

1. Navigate to the library's Android directory
2. Add 16 KB alignment flags to their build.gradle
3. Rebuild that specific library

## Current Configuration Status

✅ **AGP 8.8.2** - Supports 16 KB alignment
✅ **NDK r27.1.12297006** - Supports flexible page sizes  
✅ **Linker flags configured** - `-Wl,-z,max-page-size=16384`
⚠️ **Prebuilt libraries** - Need to be rebuilt from source

## Important Notes

- **Prebuilt libraries** from `node_modules` won't be affected by your build flags
- You may need to **patch React Native** or wait for an update
- **arm64-v8a** libraries are already 16 KB aligned (38 libraries)
- The 22 failing libraries are all **32-bit** (armeabi-v7a and x86)

## Testing

After rebuilding, verify all libraries:

```bash
cd android
./check-elf-alignment.sh | grep -E "Summary|PASS|FAIL"
```

Expected result: All 60 libraries should show ✅ PASS.

