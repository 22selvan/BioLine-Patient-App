import React, { useState, useEffect, useCallback } from 'react';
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
  I18nManager,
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
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useLanguage } from '../../context/LanguageContext';
import { ARABIC_CODE, ENGLISH_CODE } from '../../Entities/TrendsScreen';

const Header = ({ screenName }: any) => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {language, setLanguage} = useLanguage();
  const [userName, setUserName] = useState(null);
  const [branch, setGetBranch] = useState<string>('');
  const [notifyCount, setNotifyCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [notificationCountApiReq] = useNotification_CountMutation();
  const [sosApiReq] = useSosAlertMutation();
  const { cartItems, prescriptions } = useCart();
  const [userDetails, setUserDetails] = useState<string | null>(null);
  const [formatAddress, setFormatAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isYesButtonClicked, setIsYesButtonClicked] = useState(false);

  useEffect(() => {
    Geocoder.fallbackToGoogle('AIzaSyC5NYjd063ybuLVcVreJ7Up9PSH1q8CHdA');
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

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const branchNameString = await AsyncStorage.getItem('Branch_Name');
        if (branchNameString) {
          const branchName = JSON.parse(branchNameString);
          setGetBranch(branchName || '');
        } else {
          setGetBranch('');
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
        setGetBranch('');
      }
    };

    fetchUserName();
  }, []);

  const fetchNotificationCount = async () => {
    try {
      if (!userName) return;
      const response = await notificationCountApiReq({
        UserName: userName,
      }).unwrap();
      if (response?.SuccessFlag === 'true') {
        const count = response?.Message?.[0]?.Notify_Count;
        setNotifyCount(count);
      }
    } catch (error) {
      console.error('Notification count fetch error:', error);
    }
  };

  // useEffect(() => {
  //   fetchNotificationCount();
  // }, [userName]);

  useFocusEffect(
    useCallback(() => {
      if (userName) {
        fetchNotificationCount();
      }
    }, [userName]),
  );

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

          if (permission === RESULTS.GRANTED) {
            _getCurrentLocationHandler();
            return true;
          } else if (permission === RESULTS.DENIED) {
            try {
              const requestResult = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
              if (requestResult === RESULTS.GRANTED) {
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

  const handleNavigateToCart = async () => {
    if (cartItems.length > 0 || prescriptions.length > 0) {
      navigation.navigate('MyLabCartscreen');
    } else {
      // Show alert or toast message if cart is empty
      showToast(
        'error',
        t('Cart is empty Please add items to your cart before proceeding.'),
      );
    }
  };

  const enableLocationAlert = () => {
    Alert.alert(
      'Info',
      'Enable Location',
      [
        {
          text: 'Yes',
          onPress: () => {
            Linking.openURL('app-settings:');
          },
        },
        { text: 'No', onPress: () => { } },
      ],
      { cancelable: false },
    );
  };

  const enablePermissionAlert = () => {
    Alert.alert(
      t('Info'),
      t('Enable Location Permission.'),
      [
        {
          text: t('OK'),
          onPress: () => { },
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
            enablePermissionAlert();
            return;
          }
          _getLocation();
        }).catch(error => {
          console.error('Error checking permission:', error);
          enablePermissionAlert();
        });
      } else {
        _getLocation();
      }
    } catch (error) {
      console.error('Error in _getCurrentLocationHandler:', error);
      enablePermissionAlert();
    }
  };

  const _getLocation = () => {
    Geolocation.getCurrentPosition(
      pos => {
        try {
          getAddress(pos.coords.latitude, pos.coords.longitude);
        } catch (error) {
          console.error('Error processing location:', error);
        }
      },
      err => {
        console.log('_getCurrentLocationHandler err', err);
        // Error code 1 = PERMISSION_DENIED
        if (err.code === 1) {
          enablePermissionAlert();
        }
        // Error code 2 = POSITION_UNAVAILABLE
        else if (err.code === 2) {
          if (Platform.OS === 'ios') {
            enableLocationAlert();
          } else {
            // Android position unavailable
            console.warn('Location unavailable');
            enableLocationAlert();
          }
        }
        // Error code 3 = TIMEOUT
        else if (err.code === 3) {
          console.warn('Location request timeout');
          // Show user-friendly timeout message
          Alert.alert(
            'Location Timeout',
            'Unable to get your location. Please ensure location services are enabled and try again.',
            [
              { text: 'OK', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings()
              },
            ],
          );
        }
        // Other errors
        else {
          console.error('Location error:', err);
        }
      },
      {
        enableHighAccuracy: false, // Network-based location is faster for header
        timeout: 30000, // 30 seconds is reasonable for network location
        maximumAge: 300000, // Accept cached location up to 5 minutes old
      },
    );
  };

  const getAddress = async (lat: number, lng: number) => {
    try {
      await Geocoder.geocodePosition({ lat, lng })
        .then(json => {
          let address_components = json;
          if (address_components.length > 0) {
            setFormatAddress(json[0].formattedAddress);
            setLatitude(lat.toString());
            setLongitude(lng.toString());
          } else {
            setFormatAddress('');
            setLatitude(lat.toString());
            setLongitude(lng.toString());
          }
        })
        .catch(error => console.warn(error));
    } catch (e) {
      console.log('Error, ', e);
    }
  };

  const _onPressLocateMe = async () => {
    const hasPermission = await checkLocationPermission();
    if (hasPermission) {
      setIsYesButtonClicked(true);
      if (Platform.OS === 'android') {
        promptForEnableLocationIfNeeded({
          interval: 10000,
          fastInterval: 5000,
        })
          .then(() => {
            _getCurrentLocationHandler();
          })
          .catch(err => {
            console.log(err);
          });
      } else {
        Geolocation.requestAuthorization();
        _getCurrentLocationHandler();
      }
      setTimeout(() => {
        setIsYesButtonClicked(false);
      }, 100);
    }
  };


  const hideIcon = ['Trend', "My Bookings"].includes(screenName);

  return (
    <>
      <View
        style={[
          styles.header,
          { paddingHorizontal: screenName != t('Home') ? 10 : 16 },
        ]}>
        {/* Location Section */}
        <View style={styles.locationContainer}>
          {screenName == 'Home' ? (
            <>
              {/* <Image source={IMAGES.Location} style={styles.locationIcon} /> */}
              <Image source={IMAGES.FlashLogo} style={styles.locationIcon} />
              <Text style={styles.locationText}>{branch ? t(String(branch)) : ''}</Text>
            </>
          ) : (
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', columnGap: 5 }}
              disabled={hideIcon}
              onPress={() => navigation.goBack()
              }>


              {!hideIcon && (
                t('<') === '<' ? (
                  <ICONS.LeftIcon width={20} height={20} />
                ) : (
                  <ICONS.RightIcon width={20} height={20} />
                )
              )}
              <Text style={styles.locationText}>{screenName ? t(screenName) : ''}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Icons Section */}
        {screenName != t('Booking Summary') &&
        screenName != 'Profile' &&
          screenName != t('Confirmation') && (
            <View style={styles.iconContainer}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('SOSScreen', {
                    longitude: longitude,
                    latitude: latitude,
                    formatAddress: formatAddress,
                  })
                }>
                <HeaderIcon icon={ICONS.SosIcon} width={40} height={40} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleNavigateToCart}>
                <HeaderIcon icon={ICONS.CartIcon} width={40} height={40} />
                {cartItems.length + prescriptions.length > 0 && (
                  <View style={styles.badgeCart}>
                    <Text style={styles.badgeText}>
                      {(cartItems.length + prescriptions.length).toString()}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Notification')}>
                <View style={{position: 'relative'}}>
                  <HeaderIcon icon={ICONS.BellIcon} width={40} height={40} />
                  {notifyCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {notifyCount.toString()}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          )}

           {/* {screenName == 'Profile' &&(
          <View style={styles.languageSection}>
          
                          <View style={styles.toggleSegmentWrapper}>
          
                          <LinearGradient
                            colors={language === ENGLISH_CODE ? THEME.BUTTON_GRADIENT_COLORS : ['#ffffff', '#ffffff', '#ffffff']}
                            start={{x: 0, y: 0}}
                            end={{x: 1, y: 0}}
                            style={styles.toggleGradient}>
                            <TouchableOpacity
                              style={[styles.toggleSegment, language === ENGLISH_CODE && styles.toggleSegmentSelected]}
                              onPress={() => setLanguage(ENGLISH_CODE)}
                              activeOpacity={0.8}>
                              <Text style={[styles.toggleSegmentText, language === ENGLISH_CODE && styles.toggleSegmentTextSelected,{color: language === ENGLISH_CODE ? '#FFFFFF' : '#000000'}]}>
                                {t('En')}
                              </Text>
                            </TouchableOpacity>
                          </LinearGradient>
          
                          <LinearGradient
                            colors={language === ARABIC_CODE ? THEME.BUTTON_GRADIENT_COLORS : ['#ffffff', '#ffffff', '#ffffff']}
                            start={{x: 0, y: 0}}
                            end={{x: 1, y: 0}}
                            style={styles.toggleGradient}>
                            <TouchableOpacity
                              style={[styles.toggleSegment, language === ARABIC_CODE && styles.toggleSegmentSelected]}
                              onPress={() => setLanguage(ARABIC_CODE)}
                              activeOpacity={0.8}>
                              <Text style={[styles.toggleSegmentText, language === ARABIC_CODE && styles.toggleSegmentTextSelected,{color: language !== ENGLISH_CODE ? '#FFFFFF' : '#000000'}]}>
                                {t('Ar')}
                              </Text>
                            </TouchableOpacity>
                          </LinearGradient>
              
                          
                        </View>
                      </View>
        )} */}
        
      </View>
       

    </>
  );
};

export default Header;

const HeaderIcon = ({ icon: Icon, width, height }: any) => (
  <View style={styles.iconWrapper}>
    <Icon width={width} height={height} />
  </View>
);

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLOR.WHITE_COLOR,
    paddingHorizontal: 16,
    // paddingTop: Platform.OS === 'ios' ? 20 : 10,
    paddingBottom: 10,
    // flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
   // width: '50%',
    //backgroundColor:"red",
    flex: 1,
    paddingRight: 8,
  },
  locationIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginRight: 8,
    //tintColor:"red"
  },
  locationText: {
    fontSize: FONT_SIZE.L,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  iconContainer: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    // width: '43%',
    // justifyContent: 'center',
    // alignItems: 'center',
    width: 'auto',
    justifyContent: 'flex-end',
    alignItems: 'center',
    columnGap: 12,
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
    // right: -4,
    ...(I18nManager.isRTL ? { left: -4 } : { right: -4 }),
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
    ...(I18nManager.isRTL ? {left: -4} : {right: -4}),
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
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 100,
    alignItems: 'center',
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

  languageSection: {
      paddingHorizontal: 20,
      flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
      width: '42%',
      // justifyContent: 'flex-end',
      // backgroundColor:'red'
    },
    toggleSegmentWrapper: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      gap: 10,
      borderWidth: 1,
      borderColor: '#E4E6EF',
      padding: 2,
      paddingHorizontal:'10%',
      paddingVertical:'5%'
    },
    // toggleContainer: {
    //   borderRadius: 10,
    //   // overflow: 'hidden',
    //   width: '70%',
    //   flexDirection: 'row',
    //   gap: 10,
    //   alignItems: 'center',
    //   borderWidth: 1,
    //   borderColor: '#E4E6EF',
    //   padding: 2,
    
    // },
    toggleGradient: {
      flexDirection: 'row',
      borderRadius: 4,
      width:'49%',
      height: '100%'
    
    },
    toggleSegment: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 10,
      // paddingHorizontal: 9,
    },
    toggleSegmentSelected: {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
    },
    toggleSegmentText: {
      lineHeight: 18,
      letterSpacing: 0,
      fontStyle: 'normal',
      fontSize: wp('3.8%'),
      fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
      fontWeight: '500',
      color: 'rgba(255, 255, 255, 0.8)',
    },
    toggleSegmentTextSelected: {
      fontStyle: 'normal',
      fontSize: 16,
      lineHeight: 18,
      letterSpacing: 0,
      fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
      fontWeight: '600',
      color: '#000000'
    },
});
