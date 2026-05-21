# 16 KB ELF Alignment Check Report

## Summary

**Date:** $(date)
**APK:** app-release.apk
**Total Libraries Checked:** 60
**✅ Passed (16 KB aligned):** 38
**❌ Failed (4 KB aligned):** 22

## Failed Libraries (4 KB alignment - needs 16 KB)

The following libraries have `align 2**12` (4096 bytes = 4 KB) instead of `align 2**14` (16384 bytes = 16 KB):

### armeabi-v7a (32-bit ARM)
- libjsi.so
- libpdfium.so
- libpdfiumandroid.so
- libfbjni.so
- libworklets.so
- librnscreens.so
- libhermestooling.so
- libhermes.so
- libc++_shared.so
- libreactnative.so

### x86 (32-bit Intel)
- libjsi.so
- libpdfium.so
- libpdfiumandroid.so
- libfbjni.so
- libworklets.so
- librnscreens.so
- libhermestooling.so
- libhermes.so
- libc++_shared.so
- libreactnative.so

### x86_64 (64-bit Intel)
- libjsi.so
- libpdfium.so
- libpdfiumandroid.so
- libfbjni.so
- libworklets.so
- librnscreens.so
- libhermestooling.so
- libhermes.so
- libc++_shared.so
- libreactnative.so

**Note:** arm64-v8a libraries appear to be properly aligned (16 KB).

## Action Required

These libraries need to be recompiled with 16 KB ELF alignment. The libraries that failed are primarily:

1. **React Native core libraries** (libreactnative.so, libjsi.so, libhermes.so, libfbjni.so)
2. **PDF libraries** (libpdfium.so, libpdfiumandroid.so)
3. **React Native modules** (libworklets.so, librnscreens.so, libhermestooling.so)
4. **C++ standard library** (libc++_shared.so)

### Solutions:

1. **Update React Native and dependencies** to versions that support 16 KB alignment
2. **Check if these are prebuilt libraries** from node_modules that need to be rebuilt
3. **For NDK r27**, ensure all native code is compiled with `APP_SUPPORT_FLEXIBLE_PAGE_SIZES := true` in Application.mk
4. **For Gradle builds**, ensure linker flags include `-Wl,-z,max-page-size=16384`

### Current Configuration:
- ✅ AGP: 8.8.2 (supports 16 KB alignment)
- ✅ NDK: 27.1.12297006 (supports flexible page sizes)
- ✅ React Native: 0.79.0
- ⚠️ Some prebuilt libraries are not 16 KB aligned

## Next Steps

1. Check if React Native 0.79.0 and its dependencies have 16 KB aligned prebuilt libraries
2. Consider rebuilding native modules from source with 16 KB alignment
3. Contact library maintainers if prebuilt libraries don't support 16 KB
4. Test on a 16 KB device to see if these libraries cause runtime issues

## Verification Command

To re-run the check:
```bash
cd android
./check-elf-alignment.sh
```

