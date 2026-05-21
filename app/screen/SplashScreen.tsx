import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Image, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppSettings } from '../context/AppSettingContext';
import { CONFIG } from '../utils/URL';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import { useNavigation } from '@react-navigation/native';
import { COLOR } from '../utils/Constants';
import { IMAGES } from '../utils/SharedImages';
import NetInfo from '../utils/NetInfoWrapper';
import { useAppSettingMutation } from '../redux/service/AppSettingsService';
import IntroScreen from './IntroScreen';

const deviceHeight = Dimensions.get('window').height;

const SplashScreen = () => {
  const { settings } = useAppSettings();
  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(true);
  const [showLogo, setShowLogo] = useState(false);
  const [notFirstTime, setNotFirstTime] = useState(null);
  const [isConnected, setIsConnected] = useState(true);

  const [appSettingsAPIReq] = useAppSettingMutation();

  // ✅ Network listener (run once)
  useEffect(() => {
    let unsubscribe = null;

    try {
      if (NetInfo && typeof NetInfo.addEventListener === 'function') {
        unsubscribe = NetInfo.addEventListener(state => {
          setIsConnected(state.isConnected);
        });
      }
    } catch (error) {
      console.warn('NetInfo error:', error);
      setIsConnected(true);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // ✅ Main splash logic (run once)
  useEffect(() => {
    const initApp = async () => {
      try {
        // 1. Check first-time user
        const notFirst = await AsyncStorage.getItem('notFirstTimeUser');
        setNotFirstTime(notFirst);

        // 2. Fetch config
        try {
          const response = await fetch(CONFIG);
          if (response.ok) {
            const data = await response.json();
            await AsyncStorage.setItem('configData', JSON.stringify(data));
          }
        } catch (error) {
          console.log('Config fetch failed:', error);
        }

        // 3. Show logo
        setShowLogo(true);

        // 4. Call settings API (if online)
        if (isConnected) {
          try {
            await appSettingsAPIReq({}).unwrap();
          } catch (e) {
            console.log('App settings API failed');
          }
        }

        // 5. Delay for splash visibility
        setTimeout(async () => {
          if (notFirst) {
            const userDetails = await AsyncStorage.getItem('userDetails');

            navigation.replace(userDetails ? 'Bottom' : 'Login');
          }

          setIsLoading(false);
        }, 2500);

      } catch (error) {
        console.log('Init error:', error);
        navigation.replace('Login');
      }
    };

    initApp();
  }, []);

  const getValidUri = uri => {
    if (!uri || typeof uri !== 'string') return null;
    return uri.replace('http://', 'https://');
  };

  const flashLogoUri = getValidUri(settings?.Message?.[0]?.Flash_Logo);

  // ✅ STEP 1: Show splash while loading
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.contentContainer}>
          {showLogo && (
            <Image
              resizeMode="contain"
              // source={flashLogoUri ? { uri: flashLogoUri } : IMAGES.FlashLogo}
              source={IMAGES.FlashLogo}
              style={styles.image}
            />
          )}
          <SpinnerIndicator />
        </View>
      </View>
    );
  }

  // ✅ STEP 2: First time → Intro
  if (!notFirstTime) {
    return <IntroScreen />;
  }

  // ✅ STEP 3: Fallback (should not hit normally)
  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.WHITE_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: deviceHeight * 0.4,
    height: deviceHeight * 0.2,
    marginBottom: 20,
  },
});

export default SplashScreen;