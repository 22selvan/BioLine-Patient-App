import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NetInfo from '../../utils/NetInfoWrapper';
import { useNavigation } from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

const NetworkAlert = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const navigation = useNavigation();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const retryCountRef = useRef(0);
  const maxRetries = 5;

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    
    try {
      // Check if NetInfo is available before using it
      if (NetInfo && typeof NetInfo.addEventListener === 'function') {
        unsubscribe = NetInfo.addEventListener(state => {
          const connected = state.isConnected;
          const effectiveType = state.details?.cellularGeneration;
          const isSlow = effectiveType === '2g' || effectiveType === 'slow-2g';

          console.log(connected,"connected")

          setIsConnected(connected);
          setIsSlowConnection(isSlow);

          if (connected) {
            // Helper function to safely navigate with retry mechanism
            const attemptNavigation = (retryCount = 0) => {
              try {
                // Check if navigation object is available and has navigate method
                if (navigation && typeof navigation.navigate === 'function') {
                  // Attempt to navigate directly
                  (navigation as any).navigate('Splash');
                  retryCountRef.current = 0; // Reset retry count on success
                } else {
                  // Navigation object not available yet
                  if (retryCount < maxRetries) {
                    setTimeout(() => attemptNavigation(retryCount + 1), 300);
                  } else {
                    console.warn('Navigation object not available after max retries');
                    retryCountRef.current = 0;
                  }
                }
              } catch (error: any) {
                // Check if error is about navigation not being initialized
                const errorMessage = error?.message || String(error || '');
                if (errorMessage.includes('not been initialized') || 
                    errorMessage.includes('hasn\'t been initialized') ||
                    errorMessage.includes('not ready')) {
                  // Navigation not ready yet - retry
                  if (retryCount < maxRetries) {
                    setTimeout(() => attemptNavigation(retryCount + 1), 300);
                  } else {
                    console.warn('Navigation not ready after max retries');
                    retryCountRef.current = 0;
                  }
                } else {
                  // Different error - log but don't retry indefinitely
                  console.warn('Navigation error:', error);
                  retryCountRef.current = 0;
                }
              }
            };

            // Start navigation attempt after a small delay to ensure navigator is mounted
            setTimeout(() => attemptNavigation(), 100);
          }
        });
      } else {
        // Fallback: assume connected if NetInfo is not available
        setIsConnected(true);
      }
    } catch (error) {
      console.warn('NetInfo not available:', error);
      setIsConnected(true); // Default to connected
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [navigation]);

  return (
    <>
      {!isConnected && (
        <View style={[styles.noInternetBanner, { paddingTop: insets.top }]}>
          <Text style={styles.bannerText}>{t("No Internet Connection")}</Text>
        </View>
      )}
      {isSlowConnection && isConnected && (
        <View style={[styles.slowInternetBanner, { top: insets.top + 40 }]}>
          <Text style={styles.bannerText}>{t("Slow Internet Connection")}</Text>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  noInternetBanner: {
    backgroundColor: 'red',
    padding: 10,
    paddingBottom: 10,
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 999,
  },
  slowInternetBanner: {
    backgroundColor: 'orange',
    padding: 10,
    position: 'absolute',
    width: '100%',
    zIndex: 998,
  },
  bannerText: {
    color: 'white',
    textAlign: 'center',
  },
});

export default NetworkAlert;
