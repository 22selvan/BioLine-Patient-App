/**
 * NetInfo Wrapper to handle cases where the native module isn't ready
 * This prevents the NativeEventEmitter error by lazy-loading NetInfo
 */

let NetInfoModule: any = null;
let isNetInfoAvailable: boolean | null = null; // null = not checked yet, true = available, false = not available

// Lazy load NetInfo to avoid NativeEventEmitter errors
const getNetInfo = () => {
  if (isNetInfoAvailable === null) {
    try {
      // Use a dynamic import approach to catch errors at require time
      const netInfoPackage = require('@react-native-community/netinfo');
      NetInfoModule = netInfoPackage.default || netInfoPackage;
      
      // Test if the module is actually functional
      if (NetInfoModule && typeof NetInfoModule.addEventListener === 'function') {
        isNetInfoAvailable = true;
      } else {
        isNetInfoAvailable = false;
        NetInfoModule = null;
      }
    } catch (error) {
      console.warn('NetInfo not available:', error);
      isNetInfoAvailable = false;
      NetInfoModule = null;
    }
  }
  return NetInfoModule;
};

export const NetInfo = {
  addEventListener: (callback: (state: any) => void) => {
    const netInfo = getNetInfo();
    if (netInfo && typeof netInfo.addEventListener === 'function') {
      try {
        return netInfo.addEventListener(callback);
      } catch (error) {
        console.warn('NetInfo.addEventListener error:', error);
        // Return a no-op unsubscribe function
        return () => {};
      }
    }
    // Return a no-op unsubscribe function if NetInfo is not available
    return () => {};
  },
  fetch: (): Promise<any> => {
    const netInfo = getNetInfo();
    if (netInfo && typeof netInfo.fetch === 'function') {
      try {
        return netInfo.fetch();
      } catch (error) {
        console.warn('NetInfo.fetch error:', error);
        // Return a default connected state
        return Promise.resolve({ isConnected: true });
      }
    }
    // Return a default connected state if NetInfo is not available
    return Promise.resolve({ isConnected: true });
  },
};

export default NetInfo;

