import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Platform,
  Modal,
  Alert,
  Linking,
  PermissionsAndroid,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../../utils/Constants';
import LinearGradient from 'react-native-linear-gradient';
import { useNotification_CountMutation } from '../../redux/service/NotificationCountService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ICONS, IMAGES } from '../../utils/SharedImages';
import { getCart } from '../../utils/cartStorage';
import { useCart } from '../../context/CartContext';
import {useTranslation} from 'react-i18next';
import { useSosAlertMutation } from '../../redux/service/SosAlertService';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import { showToast } from '../../utils/toastService';
import Geolocation from '@react-native-community/geolocation';
import Geocoder from 'react-native-geocoder-reborn';
import SpinnerIndicator from './SpinnerIndicator';
import axios from 'axios';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const SOSScreen = ({ screenName,route }: any) => {

  const navigation = useNavigation();
  const { t } = useTranslation();
  const [userName, setUserName] = useState(null);
  const [branch, setGetBranch] = useState(null);
  const [isSosModalVisible, setSosModalVisible] = useState(true);
  const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notificationCountApiReq] = useNotification_CountMutation();
  const [sosApiReq] = useSosAlertMutation();
  const { cartItems, prescriptions } = useCart();
  const [userDetails, setUserDetails] = useState<string | null>(null);
  const [formatAddress, setFormatAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isYesButtonClicked, setIsYesButtonClicked] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [locationFetchFailed, setLocationFetchFailed] = useState(false);
  const hasAttemptedLocation = useRef(false);
  const locationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const locationRetryCount = useRef(0);
  const MAX_RETRY_ATTEMPTS = 2; // Quick retries for emergency (reduced from 3)

  useEffect(() => {
    Geocoder.fallbackToGoogle('AIzaSyC5NYjd063ybuLVcVreJ7Up9PSH1q8CHdA');
    
    // Configure Geolocation for EMERGENCY - prioritize speed
    if (Platform.OS === 'android') {
      // Set configuration for Android - use network provider for speed
      Geolocation.setRNConfiguration({
        skipPermissionRequests: false,
        authorizationLevel: 'whenInUse',
        locationProvider: 'auto', // Use fastest available: Network > GPS > Passive
      });
    }
  }, []);



  useFocusEffect(
    useCallback(() => {
      const fetchCart = async () => {
        const updatedCart = await getCart();
        setCartCount(updatedCart.length);
      };

      fetchCart();
    }, []),
  );

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        let storedUserDetails = await AsyncStorage.getItem('userDetails');
        if (!storedUserDetails) {
          storedUserDetails = await AsyncStorage.getItem('userSignUpDetails');
        }
        if (storedUserDetails) {
          const parsedDetails = JSON.parse(storedUserDetails);
          const username = parsedDetails?.UserName || parsedDetails?.username;
          if (username) {
            setUserDetails(username);
            setUserName(username);
          } else {
            console.warn('Username not found in stored user details');
          }
        } else {
          console.warn('No user details found in AsyncStorage');
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  // const fetchUserName = async () => {
  //   try {
  //     const branchName = JSON.parse(await AsyncStorage.getItem('Branch_Name'));
  //     console.log(branchName);
  //     return branchName;
  //   } catch (error) {
  //     console.error('Error fetching user details:', error);
  //   }
  // };

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const branchNameStr = await AsyncStorage.getItem('Branch_Name');
        if (branchNameStr) {
          const branchName = JSON.parse(branchNameStr);
          setGetBranch(branchName);
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserName();
  }, [branch]);


  const checkLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        try {
          // First check if permission is granted
          const hasPermission = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          );
          
          if (!hasPermission) {
            // Request permission first
            try {
              const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
              );
              
              // Handle all possible permission results
              if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                Alert.alert(
                  t('Location Services'),
                  t('Please enable location services for this app.'),
                  [
                    { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
                    { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
                  ],
                );
                return false;
              }
            } catch (permissionError) {
              // Handle errors from permission request itself
              console.error('Error requesting location permission:', permissionError);
              Alert.alert(
                t('Location Services'),
                t('Please enable location services for this app.'),
                [
                  { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
                  { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
                ],
              );
              return false;
            }
          }
          
          // Now check if location is enabled (only if permission is granted)
          try {
            const isLocationEnabled = await promptForEnableLocationIfNeeded();
            if (isLocationEnabled) {
              return true;
            } else {
              Alert.alert(
                t('Location Services'),
                t('Please enable location services for this app.'),
                [
                  { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
                  { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
                ],
              );
              return false;
            }
          } catch (locationError) {
            console.error('Error enabling location:', locationError);
            Alert.alert(
              t('Location Services'),
              t('Please enable location services for this app.'),
              [
                { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
                { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
              ],
            );
            return false;
          }
        } catch (checkError) {
          console.error('Error checking permission:', checkError);
          Alert.alert(
            t('Location Services'),
            t('Please enable location services for this app.'),
            [
              { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
              { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
            ],
          );
          return false;
        }
      } else {
        // iOS permission handling
        try {
          const permission = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
          if (permission === RESULTS.DENIED) {
            try {
              const requestPermission = await request(
                PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
              );
              if (requestPermission === RESULTS.GRANTED) {
                _getCurrentLocationHandler();
                return true;
              } else {
                enablePermissionAlert();
                return false;
              }
            } catch (requestError) {
              console.error('Error requesting iOS location permission:', requestError);
              enablePermissionAlert();
              return false;
            }
          } else if (permission === RESULTS.GRANTED) {
            _getCurrentLocationHandler();
            return true;
          } else if (permission === RESULTS.BLOCKED || permission === RESULTS.UNAVAILABLE) {
            enablePermissionAlert();
            return false;
          }
          return false;
        } catch (err) {
          console.error('iOS Location permission error:', err);
          enablePermissionAlert();
          return false;
        }
      }
    } catch (error) {
      console.error('Error checking location permission:', error);
      if (Platform.OS === 'ios') {
        enablePermissionAlert();
      } else {
        Alert.alert(
          t('Location Services'),
          t('Please enable location services for this app.'),
          [
            { text: t('Cancel'), style: 'cancel', onPress: () => navigation.goBack() },
            { text: t('Open Settings'), onPress: () => { navigation.goBack(); Linking.openSettings(); } },
          ],
        );
      }
      return false;
    }
  };

  const enableLocationAlert = () => {
    Alert.alert(
      t('Info'),
      t('Enable Location'),
      [
        {
          text: t('Yes'),
          onPress: () => {navigation.goBack();Linking.openSettings()},
        },
        { text: t('No'),  onPress: () => navigation.goBack(), },
      ],
      { cancelable: false },
    );
  };

  const enablePermissionAlert = () => {
Alert.alert(
  t('Info'),
  t('Enable Location Permission'), 
  [
        {
          text: t('Cancel'),
          style: 'cancel',
          onPress: () => {
            setSosModalVisible(false);
            navigation.goBack();
          },
        },
        {
          text: t('Open Settings'), 
          onPress: () => {
            Linking.openSettings();
            setSosModalVisible(false);
            navigation.goBack();
          },
    },
  ],
  { cancelable: false }
);
  };

 

  const _getCurrentLocationHandler = () => {
    try {
      // Check permission before attempting to get location
      if (Platform.OS === 'android') {
        PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ).then(hasPermission => {
          if (!hasPermission) {
            console.warn('Location permission not granted, cannot get current location');
            setLoading(false);
            enableLocationAlert();
            return;
          }
          _getLocation();
        }).catch(error => {
          console.error('Error checking permission:', error);
          setLoading(false);
          enableLocationAlert();
        });
      } else {
        _getLocation();
      }
    } catch (error) {
      console.error('Error in _getCurrentLocationHandler:', error);
      setLoading(false);
      enableLocationAlert();
    }
  };

  const _getLocation = (useLowAccuracy = false) => {
    // FOR EMERGENCY SOS: Prioritize SPEED over accuracy
    // Start with network location (faster), then try GPS if time permits
    const locationOptions = useLowAccuracy 
      ? {
          enableHighAccuracy: false, // Network-based location (WiFi/Cell towers) - FAST
          timeout: 15000, // 15 seconds for network location (reduced for emergency)
          maximumAge: 600000, // Accept cached location up to 10 minutes old for emergency
        }
      : {
          enableHighAccuracy: false, // Use network first for SPEED in emergencies
          timeout: 20000, // 20 seconds (reduced from 60s for emergency)
          maximumAge: 600000, // Accept older cached locations for emergency (10 minutes)
        };

    console.log(`[EMERGENCY SOS] Attempting location fetch with ${useLowAccuracy ? 'fallback' : 'network'} location`);

    Geolocation.getCurrentPosition(
      pos => {
        try {
          console.log('_getCurrentLocationHandler pos', pos);
          // Reset retry count on success
          locationRetryCount.current = 0;
          setLocationFetchFailed(false);
          // setLoading(true)
          getAddress(pos.coords.latitude, pos.coords.longitude);
        } catch (error) {
          console.error('Error processing location:', error);
          setLoading(false);
          setLocationFetchFailed(true);
        }
      },
      err => {
        console.log('_getCurrentLocationHandler err', err);
        
        // Clear timeout
        if (locationTimeoutRef.current) {
          clearTimeout(locationTimeoutRef.current);
          locationTimeoutRef.current = null;
        }
        
        // Error code 1 = PERMISSION_DENIED
        if (err.code === 1) {
          setLoading(false);
          setLocationFetchFailed(true);
          setSosModalVisible(false);
          enableLocationAlert();
        }
        // Error code 2 = POSITION_UNAVAILABLE
        else if (err.code === 2) {
          setLoading(false);
          setLocationFetchFailed(true);
          setSosModalVisible(false);
          if (Platform.OS === 'android') {
            // On Android emulator, location might not be available
            Alert.alert(
              t('Location Unavailable'),
              t('Unable to get your location. Please ensure location services are enabled and try again.'),
              [
                {
                  text: t('OK'),
                  onPress: () => {
                    navigation.goBack();
                  },
                },
              ],
            );
          } else {
            enableLocationAlert();
          }
        }
        // Error code 3 = TIMEOUT
        else if (err.code === 3) {
          // For emergency: Quick retry with minimal delay
          if (locationRetryCount.current < MAX_RETRY_ATTEMPTS) {
            locationRetryCount.current += 1;
            console.log(`[EMERGENCY SOS] Quick retry (attempt ${locationRetryCount.current}/${MAX_RETRY_ATTEMPTS})`);
            
            // Keep loading state and retry immediately
            setLoading(true);
            setLocationFetchFailed(false);
            setSosModalVisible(true);
            
            // Retry immediately for emergency (no 2 second delay)
            setTimeout(() => {
              _getLocation(true); // Use fallback mode
            }, 500); // Minimal delay
          } else {
            // Max retries reached, show error
            locationRetryCount.current = 0; // Reset for next time
            setLoading(false);
            setLocationFetchFailed(true);
            setSosModalVisible(false);
            Alert.alert(
              t('Location Timeout'),
              t('Unable to get your location quickly. You can send SOS without precise location or try again.'),
              [
                {
                  text: t('Send Anyway'),
                  onPress: () => {
                    // Allow sending SOS with approximate/last known location
                    setLocationFetchFailed(false);
                    setSosModalVisible(true);
                    // Use coordinates 0,0 or last known if we have nothing
                    if (!latitude && !longitude) {
                      setLatitude('0');
                      setLongitude('0');
                      setFormatAddress('Location unavailable - Emergency SOS');
                    }
                  },
                },
                {
                  text: t('Try Again'),
                  onPress: () => {
                    // Reset and try again from scratch
                    locationRetryCount.current = 0;
                    _onPressLocateMe();
                  },
                },
                {
                  text: t('Open Settings'),
                  onPress: () => {
                    Linking.openSettings();
                    navigation.goBack();
                  },
                },
              ],
            );
          }
        }
        // Other errors
        else {
          setLoading(false);
          setLocationFetchFailed(true);
          setSosModalVisible(false);
          Alert.alert(
            t('Location Error'),
            t('Unable to get your location. Please try again.'),
            [
              {
                text: t('OK'),
                onPress: () => {
                  navigation.goBack();
                },
              },
            ],
          );
        }
      },
      locationOptions,
    );
  };
const getAddress = async (lat: number, lng: number) => {
  try {
    // Clear timeout since we got location successfully
    if (locationTimeoutRef.current) {
      clearTimeout(locationTimeoutRef.current);
      locationTimeoutRef.current = null;
    }

    const locationString = `${lat},${lng}`;
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${locationString}&key=AIzaSyDvpVwwjt1M9jcltf0mbhbIyocB4mV59JU`
    );
    const data = await response.json();
    console.log('data', data);
    if (data.results?.length > 0) {
      const fullAddress = data.results[0].formatted_address;
      setFormatAddress(fullAddress);
      setLatitude(lat.toString());
      setLongitude(lng.toString());
      setLocationFetchFailed(false);
    } else {
      // No address found, but location coordinates are available
      setLatitude(lat.toString());
      setLongitude(lng.toString());
      setLocationFetchFailed(false);
    }
    setLoading(false);
  } catch (error) {
    console.error('Error fetching address (fetch):', error);
    setLoading(false);
    // Even if address fetch fails, we have coordinates, so don't mark as failed
    setLatitude(lat.toString());
    setLongitude(lng.toString());
    setLocationFetchFailed(false);
    // Clear timeout since we have coordinates
    if (locationTimeoutRef.current) {
      clearTimeout(locationTimeoutRef.current);
      locationTimeoutRef.current = null;
    }
  }
};

//    const getAddress = async (lat, lng ) => {
//     try {
//       const locationString = `${lat},${lng}`;
//       console.log(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${locationString}&key=AIzaSyDvpVwwjt1M9jcltf0mbhbIyocB4mV59JU`,'dksjdnklds');
      
//       const response = await axios.get(
//         `https://maps.googleapis.com/maps/api/geocode/json?latlng=${locationString}&key=AIzaSyDvpVwwjt1M9jcltf0mbhbIyocB4mV59JU`,
//       );
// console.log(response,'lkjsdnmvclkj');

//       if (response.data.results.length > 0) {
//         const result = response.data.results[0];
//         const fullAddress = result.formatted_address;
//       console.log(fullAddress,'fullAddress');
//             setLoading(false)
//             setFormatAddress(fullAddress);
//             setLatitude(lat.toString());
//             setLongitude(lng.toString());
      
//       }
//     } catch (error) {
//       console.error('Error fetching address:', error);
//       setLoading(false)
//       setFormatAddress('');
//       setLatitude(lat.toString());
//       setLongitude(lng.toString());
//     }
//     return null;
//   };

  const _onPressLocateMe = async () => {
    // Clear any existing timeout
    if (locationTimeoutRef.current) {
      clearTimeout(locationTimeoutRef.current);
      locationTimeoutRef.current = null;
    }

    // Reset retry count for new attempt
    locationRetryCount.current = 0;
    setLoading(true);
    setLocationFetchFailed(false);
    
    // Add timeout to prevent infinite loading (45 seconds for emergency response)
    locationTimeoutRef.current = setTimeout(() => {
      setLoading(false);
      setLocationFetchFailed(true);
      setSosModalVisible(false);
      locationTimeoutRef.current = null;
      locationRetryCount.current = 0; // Reset retry count
      Alert.alert(
        t('Emergency SOS - Location Timeout'),
        t('Cannot get precise location. Send emergency alert anyway with approximate location?'),
        [
          {
            text: t('Cancel'),
            style: 'cancel',
            onPress: () => {
              navigation.goBack();
            },
          },
          {
            text: t('Send SOS Now'),
            onPress: () => {
              // Allow emergency SOS even without precise location
              setLocationFetchFailed(false);
              setSosModalVisible(true);
              if (!latitude && !longitude) {
                setLatitude('0');
                setLongitude('0');
                setFormatAddress('Emergency SOS - Location unavailable');
              }
            },
          },
          {
            text: t('Try Again'),
            onPress: () => {
              _onPressLocateMe();
            },
          },
        ],
      );
    }, 45000); // 45 seconds total for emergency (reduced from 120s)

    try {
      const hasPermission = await checkLocationPermission();
 
      if (hasPermission) {
        setIsYesButtonClicked(true);
        if (Platform.OS === 'android') {
          try {
            await promptForEnableLocationIfNeeded({
              interval: 10000,
            });
            _getCurrentLocationHandler();
          } catch (err) {
            console.log('Location enable error:', err);
            if (locationTimeoutRef.current) {
              clearTimeout(locationTimeoutRef.current);
              locationTimeoutRef.current = null;
            }
            setLoading(false);
            setLocationFetchFailed(true);
            setSosModalVisible(false);
            Alert.alert(
              t('Location Unavailable'),
              t('Unable to enable location services. Please enable location services in settings and try again.'),
              [
                {
                  text: t('Cancel'),
                  style: 'cancel',
                  onPress: () => {
                    navigation.goBack();
                  },
                },
                {
                  text: t('Open Settings'),
                  onPress: () => {
                    Linking.openSettings();
                    navigation.goBack();
                  },
                },
              ],
            );
          }
        } else {
          Geolocation.requestAuthorization();
          _getCurrentLocationHandler();
        }
        setTimeout(() => {
          setIsYesButtonClicked(false);
        }, 100);
      } else {
        // Permission denied - stop loading
        if (locationTimeoutRef.current) {
          clearTimeout(locationTimeoutRef.current);
          locationTimeoutRef.current = null;
        }
        setLoading(false);
        setLocationFetchFailed(true);
      }
    } catch (error) {
      console.error('Error in _onPressLocateMe:', error);
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
        locationTimeoutRef.current = null;
      }
      setLoading(false);
      setLocationFetchFailed(true);
      setSosModalVisible(false);
      Alert.alert(
        t('Location Error'),
        t('Unable to get your location. Please try again.'),
        [
          {
            text: t('OK'),
            onPress: () => {
              navigation.goBack();
            },
          },
        ],
      );
    }
  };


useEffect(() => {
  // Only attempt location once on mount, not on every focus
  if (!hasAttemptedLocation.current) {
    hasAttemptedLocation.current = true;
    
    // Check if location data is available from route params first
    if (route?.params?.latitude && route?.params?.longitude) {
      setLatitude(route.params.latitude);
      setLongitude(route.params.longitude);
      if (route.params.formatAddress) {
        setFormatAddress(route.params.formatAddress);
      }
      setLoading(false);
    } else {
      // Only attempt to get location if not provided via route params
    _onPressLocateMe();
    }
  }

  // Cleanup: clear timeout on unmount
  return () => {
    if (locationTimeoutRef.current) {
      clearTimeout(locationTimeoutRef.current);
      locationTimeoutRef.current = null;
    }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);


  if (isLoading)
      return (
        <View style={styles.loadingContainer}>
          <SpinnerIndicator />
        </View>
      );

  return (
    <>
      
      {/* SOS Modal */}
      <Modal
        // animationType="slide"
        transparent={true}
        visible={isSosModalVisible && !locationFetchFailed}
        onRequestClose={() => {
          setSosModalVisible(false);
          navigation.goBack();
        }}>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalContainer}
          onPressOut={() => {
            setSosModalVisible(false);
            navigation.goBack();
          }}>
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalContentWrapper}
            onPress={() => { }}>
            <View style={styles.modalContent}>
              <Image source={IMAGES.SosAlert} style={styles.sosIcon} />
              <Text style={styles.modalTitleSos}>{t('SOS Alert')}</Text>
              <Text style={styles.modalTitle}>
                {t('Are you sure want to send emergency alert message to your customer service')}
              </Text>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => {
                    setSosModalVisible(false);
                    navigation.goBack();
                  }}>
                  <Text style={styles.buttonText}>{t('No')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ flex: 1, marginHorizontal: 5 }}
                  onPress={async () => {
                    // For emergency SOS, allow sending even without precise location
                    const finalLatitude = latitude || '0';
                    const finalLongitude = longitude || '0';
                    const finalAddress = formatAddress || 'Emergency SOS - Location unavailable';
                    setLoading(true)
                    try {
                      const response = await sosApiReq({
                        Username: userDetails,
                        Latitude: finalLatitude,
                        Longitude: finalLongitude,
                        Full_Address: finalAddress,
                      }).unwrap();
                      if (response.SuccessFlag === 'true') {
                                setLoading(false)
                        setSuccessModalVisible(true);
                    //navigation.pop(1);
                      }
                    } catch (error) {
                      setLoading(false)
                      console.error('Failed to send SOS Alert:', error);
                      Alert.alert('Error', t('Failed to send SOS Alert'));
                    //navigation.pop(1);
                    } finally {
                      setLoading(false)
                      setSosModalVisible(false);
                    }
                  }}>
                  <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.callButton}>
                    <Text style={styles.gradientText}>{t('Yes')}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Success Modal */}
      <Modal
        // animationType="slide"
        transparent={true}
        visible={isSuccessModalVisible}
        // onRequestClose={() => {setSuccessModalVisible(false)
        //    navigation.pop(1);
        // }}
        >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalContainer}
          // onPressOut={() => {setSuccessModalVisible(false) 
          // navigation.pop(1);
          // }
          //   }
            >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalContentWrapper}
            onPress={() => { }}>
            <View style={styles.modalContent}>
              <Image source={IMAGES.SosAlert} style={styles.successIcon} />
              <Text style={styles.modalTitleSuccess}>{t('Success')}</Text>
              <Text style={styles.modalMessage}>
                {t('SOS Alert updated successfully')}
              </Text>

              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                onPress={() => {
                  setSuccessModalVisible(false);
                  navigation.goBack();
                }}>
                  <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.callButton}>
                    <Text style={styles.gradientText}>{t('OK')}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

export default SOSScreen;

const HeaderIcon = ({ icon: Icon, width, height }: any) => (
  <View style={styles.iconWrapper}>
    <Icon width={width} height={height} />
  </View>
);

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLOR.WHITE_COLOR,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 20 : 10,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
   loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
  },
  locationIcon: {
    width: 14,
    height: 18,
    resizeMode: 'contain',
    marginRight: 8,
  },
  locationText: {
    fontSize: FONT_SIZE.L,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  iconContainer: {
    flexDirection: 'row',
    width: '43%',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 15,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF2F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosIcon: {
    width: 22,
    height: 16,
    resizeMode: 'contain',
    tintColor: '#DB3437',
  },
  cartIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    tintColor: '#82869D',
  },
  notificationIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: '#82869D',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: 'red',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCart: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: COLOR.WHITE_COLOR,
    fontSize: 10,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    textAlign: 'center',
  },
  modalContentWrapper: {
    width: '90%',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFF2F5',
    alignItems: 'center',
  },
  modalTitleSos: {
    fontSize: FONT_SIZE.XL,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#3F4254',
  },
  modalTitle: {
    fontSize: FONT_SIZE.XL,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#00071A',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent:'space-evenly',
    marginTop: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 100,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderWidth: 1,
    marginHorizontal: 5,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  callButton: {
    // paddingVertical: 10,
    // paddingHorizontal: 20,
        borderRadius: wp('100%'),
        alignItems: 'center',
            width: wp('30%'),
            height: wp('10%'),
        justifyContent: 'center',
  },
  buttonText: {
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
  gradientText: {
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: COLOR.WHITE_COLOR,
  },
  successIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  modalTitleSuccess: {
    fontSize: FONT_SIZE.XL,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  modalMessage: {
    fontSize: FONT_SIZE.M,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#00071A',
    marginVertical: 10,
  },
});
