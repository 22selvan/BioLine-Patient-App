# Package Update Guide for 16 KB Support

## Quick Start

Run the analysis script to find which packages need updates:

```bash
cd android
./find-16kb-issues.sh
```

Or get a complete update report:

```bash
cd android
./update-packages-for-16kb.sh
```

## Packages That Need 16 KB Support

Based on the analysis, these packages have native libraries that may need 16 KB alignment:

### Core React Native Packages
- **react-native** (0.79.0) - Core framework
  - Libraries: libreactnative.so, libjsi.so, libhermes.so, libfbjni.so
  - Status: 64-bit (arm64-v8a, x86_64) are 16 KB aligned
  - Issue: 32-bit (armeabi-v7a, x86) are 4 KB aligned

### React Native Modules
- **react-native-reanimated** (^3.17.4)
  - Libraries: libreanimated.so, libworklets.so
  - Check: https://github.com/software-mansion/react-native-reanimated

- **react-native-screens** (^4.10.0)
  - Libraries: librnscreens.so
  - Check: https://github.com/software-mansion/react-native-screens

- **@shopify/react-native-skia** (^2.4.7)
  - Libraries: librnskia.so
  - Check: https://github.com/Shopify/react-native-skia

- **react-native-pdf** (^7.0.3)
  - Libraries: libpdfium.so, libpdfiumandroid.so
  - Check: https://github.com/wonday/react-native-pdf

### Other Native Modules
- **react-native-gesture-handler** (^2.25.0)
- **react-native-maps** (^1.26.20)
- **react-native-webview** (^13.13.5)
- **react-native-image-picker** (^8.2.1)
- **react-native-permissions** (^5.4.0)

## Update Process

### Step 1: Check Current Versions

```bash
npm list react-native react-native-reanimated react-native-screens @shopify/react-native-skia react-native-pdf
```

### Step 2: Check for Updates

```bash
npm outdated
```

### Step 3: Update Packages

Update all packages to latest versions:

```bash
npm update react-native react-native-reanimated react-native-screens @shopify/react-native-skia react-native-pdf react-native-gesture-handler react-native-maps react-native-webview react-native-image-picker react-native-permissions
```

Or update all packages:

```bash
npm update
```

### Step 4: Check Release Notes

For each package, check:
1. GitHub releases: `https://github.com/[org]/[repo]/releases`
2. Changelog for 16 KB support mentions
3. Android 15 compatibility notes

### Step 5: Rebuild and Verify

```bash
cd android
./gradlew clean
./gradlew assembleRelease
./check-elf-alignment.sh
```

## Package-Specific Checks

### React Native
- **Current**: 0.79.0
- **Check**: https://github.com/facebook/react-native/releases
- **16 KB Support**: Check if 0.80+ has 16 KB aligned prebuilts

### react-native-reanimated
- **Current**: ^3.17.4
- **Check**: https://github.com/software-mansion/react-native-reanimated/releases
- **Note**: May need to rebuild from source

### react-native-screens
- **Current**: ^4.10.0
- **Check**: https://github.com/software-mansion/react-native-screens/releases

### @shopify/react-native-skia
- **Current**: ^2.4.7
- **Check**: https://github.com/Shopify/react-native-skia/releases

### react-native-pdf
- **Current**: ^7.0.3
- **Check**: https://github.com/wonday/react-native-pdf/releases
- **Note**: PDFium library may need special handling

## Alternative: Remove 32-bit Support

If you don't need 32-bit device support, you can remove those architectures:

**In `android/gradle.properties`:**
```properties
# Change from:
reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64

# To:
reactNativeArchitectures=arm64-v8a,x86_64
```

This will:
- ✅ Remove all 4 KB aligned libraries (22 libraries)
- ✅ Keep only 64-bit libraries (all 16 KB aligned)
- ✅ Reduce APK size
- ✅ Ensure 100% 16 KB alignment

**Note**: This means your app won't run on 32-bit devices (very old Android devices).

## Verification

After updating packages, verify alignment:

```bash
cd android
./check-elf-alignment.sh
```

Expected result: All libraries should show ✅ PASS.

## Troubleshooting

### Packages Still Not 16 KB Aligned

1. **Check if package has 16 KB support**: Look in GitHub issues/PRs
2. **Contact maintainers**: Open an issue requesting 16 KB support
3. **Consider alternatives**: Find packages that support 16 KB
4. **Remove 32-bit**: If not needed, remove armeabi-v7a and x86

### Build Errors After Updates

1. Clear caches:
   ```bash
   cd android
   ./gradlew clean
   rm -rf node_modules
   npm install
   ```

2. Rebuild:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

## Resources

- [Android 16 KB Page Size Guide](https://developer.android.com/guide/practices/page-sizes)
- [React Native Android Setup](https://reactnative.dev/docs/signed-apk-android)
- [NDK 16 KB Alignment](https://developer.android.com/ndk/guides/build#16kb)
