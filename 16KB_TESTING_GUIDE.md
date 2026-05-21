# 16 KB Page Size Testing Guide

This guide explains how to test your app on a 16 KB page size environment to verify 16 KB support.

## Prerequisites

- Android SDK with Android 15 (API 35) or higher
- Android Emulator or physical device

## Option 1: Android Emulator with 16 KB System Image (Recommended)

### Using Android Studio:

1. Open **Android Studio**
2. Go to **Tools → Device Manager** (or **Tools → SDK Manager**)
3. Click **Create Device** or select an existing device
4. Download a system image with **16 KB page size**:
   - Look for system images labeled with "16 KB" or check the release notes
   - Android 15 (API 35) system images should support 16 KB
5. Create/Start the emulator with the 16 KB system image

### Using Command Line:

```bash
# Find your Android SDK location (usually ~/Library/Android/sdk on macOS)
export ANDROID_HOME=~/Library/Android/sdk

# List available system images
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --list | grep "system-images" | grep "16"

# Install Android 15 system image with 16 KB support (if available)
# Note: Check Google's documentation for the exact package name
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "system-images;android-35;google_apis;arm64-v8a"

# Create AVD with 16 KB support
avdmanager create avd -n test_16kb -k "system-images;android-35;google_apis;arm64-v8a"

# Start the emulator
emulator -avd test_16kb
```

## Option 2: Physical Device with Developer Options

Some physical devices support enabling 16 KB mode through developer options:

1. Enable **Developer Options** on your device
2. Look for **"16 KB page size"** or similar option in Developer Options
3. Enable it and restart the device

**Note:** Not all devices support this feature. Check your device manufacturer's documentation.

## Option 3: Samsung Remote Test Lab

Samsung provides remote access to 16 KB supported devices:
- Visit: https://developer.samsung.com/remote-test-lab
- Access devices with 16 KB page size support

## Verifying 16 KB Environment

Once you have a device/emulator running:

```bash
# Check if device is connected
adb devices

# Verify page size (should return 16384 for 16 KB)
adb shell getconf PAGE_SIZE

# Expected output: 16384
```

## Testing Your App

### 1. Build your app:

```bash
cd android
./gradlew assembleRelease
# or for debug
./gradlew assembleDebug
```

### 2. Install on 16 KB device:

```bash
adb install -r app/build/outputs/apk/release/app-release.apk
```

### 3. Verify APK alignment:

```bash
# Check if APK is properly aligned for 16 KB
zipalign -c -P 16 -v 4 app/build/outputs/apk/release/app-release.apk
```

### 4. Test your app:

- Launch the app on the 16 KB device/emulator
- Test all major features
- Pay special attention to:
  - Native module functionality
  - Third-party SDKs that use native libraries
  - Any memory-intensive operations
  - File I/O operations

## Troubleshooting

### "adb: no devices/emulators found"

**Solutions:**
1. Make sure an emulator is running or a device is connected via USB
2. Check USB debugging is enabled on physical devices
3. Verify ADB is working: `adb devices`
4. Restart ADB server: `adb kill-server && adb start-server`

### Emulator not starting

- Ensure you have enough disk space (system images are large)
- Check that virtualization is enabled in your system BIOS/UEFI
- Try creating a new AVD with different settings

### Page size shows 4096 instead of 16384

- The system image doesn't support 16 KB page sizes
- Try a different system image or use a physical device with 16 KB support
- Check Android 15+ system images specifically

## Current Configuration Status

✅ **AGP Version:** 8.8.2 (supports 16 KB alignment)
✅ **NDK Version:** 27.1.12297006 (supports flexible page sizes)
✅ **React Native:** 0.79.0 (native modules support 16 KB)
✅ **No hard-coded PAGE_SIZE dependencies found**

## Next Steps

1. Set up a 16 KB testing environment using one of the options above
2. Build and test your app
3. Verify all third-party SDKs are 16 KB compatible
4. Test thoroughly before releasing to production

## Additional Resources

- [Android 16 KB Page Size Documentation](https://developer.android.com/guide/practices/page-sizes)
- [AGP Upgrade Guide](https://developer.android.com/build/releases/gradle-plugin)
- [NDK Documentation](https://developer.android.com/ndk/guides)

