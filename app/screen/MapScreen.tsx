import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
  Dimensions,
  Linking,
  Image,
  I18nManager,
  ActivityIndicator,
  Animated,
  PanResponder,
} from 'react-native';
import MapView, {Circle, Marker} from 'react-native-maps';
import LinearGradient from 'react-native-linear-gradient';
import Geolocation from '@react-native-community/geolocation';
// import Geolocation from 'react-native-geolocation-service'
import {
  promptForEnableLocationIfNeeded,
  isLocationEnabled,
} from 'react-native-android-location-enabler';



import axios from 'axios';
import {useLocation} from '../context/LocationContext';
import {COLOR, FONT_FAMILY, THEME} from '../utils/Constants';
import {ICONS, IMAGES} from '../utils/SharedImages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppSettings} from '../context/AppSettingContext';

const {width, height} = Dimensions.get('window');

const MapScreen = ({navigation, route}: any) => {
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const {location, setLocation, setAddress} = useLocation();
  const [selectedLocation, setSelectedLocation] = useState<any>(
    location?.latitude && location?.longitude
      ? {latitude: Number(location.latitude), longitude: Number(location.longitude)}
      : {latitude: 24.7136, longitude: 46.6753} // Default to Riyadh so marker always has coordinates
  );
  const [address, setLocalAddress] = useState('');
  const [branchLocation, setBranchLocation] = useState<any>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [currentRegion, setCurrentRegion] = useState<any>(null);
  const mapRef = useRef<MapView>(null);
  const mapLayout = useRef<{x: number; y: number; width: number; height: number} | null>(null);
  const selectedLocationAtDragStartRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);
  
  // State for custom draggable pin (Android)
  const [pinAnimating, setPinAnimating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const pinPosition = useRef(new Animated.ValueXY({x: 0, y: 0})).current;

  // PanResponder for custom draggable pin on Android
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
        pinPosition.setOffset({
          x: (pinPosition.x as any).__getValue(),
          y: (pinPosition.y as any).__getValue(),
        });
      },
      onPanResponderMove: (evt, gestureState) => {
        pinPosition.setValue({x: gestureState.dx, y: gestureState.dy});
      },
      onPanResponderRelease: async (evt, gestureState) => {
        setIsDragging(false);
        pinPosition.flattenOffset();
        
        // Convert screen coordinates to map coordinates for Android overlay pin
        if (mapRef.current) {
          try {
            // Get the drag offset
            const currentX = (pinPosition.x as any).__getValue();
            const currentY = (pinPosition.y as any).__getValue();
            
            // Calculate pin tip screen position accurately
            // Pin container: 50x50, positioned at left: 50%, top: 50%, marginLeft: -25, marginTop: -50
            // Container center at rest: (screenWidth/2, screenHeight/2 - 25)
            // Icon (30x30) is centered in container, tip (bottom) is 15px below icon center
            // So pin tip at rest is at: (screenWidth/2, screenHeight/2 - 25 + 15) = (screenWidth/2, screenHeight/2 - 10)
            // However, we should verify this offset - if mapLayout exists, use MapView center instead
            let pinTipAtRestX: number;
            let pinTipAtRestY: number;
            
            if (mapLayout.current) {
              // Use MapView center as the reference point for better accuracy
              // The pin tip should point to the center of the visible map
              // When at rest (currentX=0, currentY=0), pin points to map center
              pinTipAtRestX = mapLayout.current.x + mapLayout.current.width / 2;
              pinTipAtRestY = mapLayout.current.y + mapLayout.current.height / 2;
              // The pin tip visual position might not exactly align with screen center
              // due to SafeArea or header, but it should align with MapView center
              // No offset adjustment needed if pin is visually centered on map
            } else {
              // Fallback to screen center calculation
              pinTipAtRestX = width / 2;
              pinTipAtRestY = height / 2;
            }
            
            // When dragged, tip moves by the drag offset
            const pinTipScreenX = pinTipAtRestX + currentX;
            const pinTipScreenY = pinTipAtRestY + currentY;
            
            // Calculate coordinates relative to the MapView
            let mapX: number;
            let mapY: number;
            
            if (mapLayout.current) {
              // Convert to MapView-relative coordinates
              mapX = pinTipScreenX - mapLayout.current.x;
              mapY = pinTipScreenY - mapLayout.current.y;
            } else {
              // Fallback: Use screen center with estimated offsets
              const estimatedHeaderHeight = 70;
              mapX = pinTipScreenX;
              mapY = pinTipScreenY - estimatedHeaderHeight;
            }
            
            console.log('🖐️ [Android] Converting drag position to map coordinates:', {
              pinOffset: {x: currentX, y: currentY},
              pinTipScreen: {x: pinTipScreenX, y: pinTipScreenY},
              map: {x: mapX, y: mapY},
              mapLayout: mapLayout.current,
            });
            
            // Check if coordinateForPoint method exists
            if (typeof mapRef.current.coordinateForPoint === 'function') {
              const coordinate = await mapRef.current.coordinateForPoint({
                x: mapX,
                y: mapY,
              });
              
              if (coordinate && coordinate.latitude && coordinate.longitude) {
                console.log('📍 [Android] New drag position:', coordinate.latitude, coordinate.longitude);
                
                // Update location and fetch address
                await handleMapSelectOrDrag(coordinate);
                
                // Reset pin position to center after updating location
                pinPosition.setValue({x: 0, y: 0});
                
                // Animate map to center on the selected location
                if (mapRef.current) {
                  mapRef.current.animateToRegion(
                    {
                      latitude: coordinate.latitude,
                      longitude: coordinate.longitude,
                      latitudeDelta: 0.01,
                      longitudeDelta: (width / height) * 0.01,
                    },
                    300, // Animation duration
                  );
                }
                
                return;
              } else {
                console.error('❌ [Android] Invalid coordinate from drag conversion:', coordinate);
              }
            } else {
              console.warn('⚠️ [Android] coordinateForPoint method not available yet');
              // Fallback: Use current selectedLocation or map center
              if (selectedLocation && selectedLocation.latitude && selectedLocation.longitude) {
                await handleMapSelectOrDrag(selectedLocation);
                pinPosition.setValue({x: 0, y: 0});
              }
            }
          } catch (error) {
            console.error('❌ [Android] Error converting drag to map coordinates:', error);
            // Fallback on error
            if (selectedLocation && selectedLocation.latitude && selectedLocation.longitude) {
              await handleMapSelectOrDrag(selectedLocation);
              pinPosition.setValue({x: 0, y: 0});
            }
          }
        }
      },
    }),
  ).current;

  useEffect(() => {
    const fetchBranchLocation = async () => {
      const lat = await AsyncStorage.getItem('SelectedBranchLat');
      const long = await AsyncStorage.getItem('SelectedBranchLong');

      console.log(lat, long, 'longlat');

      if (lat && long) {
        const branchLoc = {
          latitude: parseFloat(lat),
          longitude: parseFloat(long),
        };
        console.log('Branch location set:', branchLoc);
        setBranchLocation(branchLoc);
        // Set selected location to branch location by default
        const branchLocWithNumbers = {
          latitude: Number(branchLoc.latitude),
          longitude: Number(branchLoc.longitude),
        };
        console.log('Setting selected location to branch:', branchLocWithNumbers);
        setSelectedLocation(branchLocWithNumbers);
        // Fetch address for branch location
        fetchAddress(branchLoc);
        
        // Animate map to branch location
        if (mapRef.current) {
          setTimeout(() => {
            mapRef.current?.animateToRegion(
              {
                ...branchLoc,
                latitudeDelta: 0.01,
                longitudeDelta: (width / height) * 0.01,
              },
              1000,
            );
          }, 500);
        }
      }
    };

    fetchBranchLocation();
  }, []);

  useEffect(() => {
    const initializeLocation = async () => {
      try {
        const latitude = await AsyncStorage.getItem('SelectedBranchLat');
        const longitude = await AsyncStorage.getItem('SelectedBranchLong');
        if (latitude && longitude) {
          const lat = Number(parseFloat(latitude));
          const lng = Number(parseFloat(longitude));
          if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
            const loc = {
              latitude: lat,
              longitude: lng,
            };
            console.log('Initializing location with branch:', loc);
            // Always prioritize branch location as default
            setSelectedLocation(loc);
            setLocation(loc);
            fetchAddress(loc);
            return;
          }
        }
        
        // Fallback to context location if no branch location
        if (location?.latitude && location?.longitude) {
          const lat = Number(location.latitude);
          const lng = Number(location.longitude);
          if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
            const loc = {latitude: lat, longitude: lng};
            console.log('Initializing location with context:', loc);
            setSelectedLocation(loc);
            fetchAddress(loc);
            return;
          }
        }
        
        // Default location if nothing is available - always ensure marker has coordinates
        const defaultLoc = {latitude: 24.7136, longitude: 46.6753};
        console.log('Initializing location with default:', defaultLoc);
        setSelectedLocation(defaultLoc);
        fetchAddress(defaultLoc);
      } catch (error) {
        console.log('Error fetching stored location:', error);
        // Default location on error - always ensure marker has coordinates
        const defaultLoc = {latitude: 24.7136, longitude: 46.6753};
        console.log('Setting default location due to error:', defaultLoc);
        setSelectedLocation(defaultLoc);
        fetchAddress(defaultLoc);
      }
    };

    initializeLocation();
  }, []);

  const requestLocationPermission = async () => {
    try {
      console.log('requestLocationPermission called');

      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          );

          console.log(
            'requestgranted',
            granted === PermissionsAndroid.RESULTS.GRANTED,
          );

          // Handle all possible permission results
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            try {
              const isEnabled = await isLocationEnabled();
              console.log('isLocationEnabled:', isEnabled);

              if (!isEnabled) {
                try {
                  const result = await promptForEnableLocationIfNeeded();
                  getCurrentLocation(); 
                } catch (err) {
                  console.error('Location not enabled', err);
                  setIsGettingLocation(false); // Hide loading
                  Alert.alert(
                    t('Location Required'),
                    t('Please enable location services.'),
                  );
                }
              } else {
                getCurrentLocation(); 
              }
            } catch (err) {
              console.error('Error checking location enabled:', err);
              enableLocationAlert();
            }
          } else if (
            granted === PermissionsAndroid.RESULTS.DENIED ||
            granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
          ) {
            // Permission denied or never ask again
            enableLocationAlert();
            return; // Don't proceed if permission is denied
          } else {
            // Handle any other unexpected result
            console.warn('Unexpected permission result:', granted);
            enableLocationAlert();
            return;
          }
        } catch (permissionError) {
          // Handle errors from permission request itself
          console.error('Error requesting location permission:', permissionError);
          enableLocationAlert();
          return;
        }
      } else {
        // iOS permission handling
        console.log('iOS platform detected');
        try {
          // For iOS, we can try to get location directly
          // The system will prompt for permission if needed
          getCurrentLocation();
        } catch (err) {
          console.error('iOS Location permission error:', err);
          enableLocationAlert();
        }
      }
    } catch (err) {
      console.warn('Permission error:', err);
      enableLocationAlert();
    }
  };

  const animateMapToCoordinate = (loc: {latitude: number; longitude: number}) => {
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: loc.latitude,
          longitude: loc.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: (width / height) * 0.01,
        },
        400,
      );
    }
    if (Platform.OS === 'android') {
      pinPosition.setValue({x: 0, y: 0});
    }
  };

  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    console.log(lat1, lon1, lat2, lon2, 'km away');
    const R = 6371; 
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  const getMaxServiceDistanceKm = () =>
    (settings?.Message as any)?.[0]?.HomeCollection_Service_Distance || 10;

  const isLocationWithinServiceArea = async (
    latitude: number,
    longitude: number,
  ): Promise<boolean> => {
    const latitudeBranch = await AsyncStorage.getItem('SelectedBranchLat');
    const longitudeBranch = await AsyncStorage.getItem('SelectedBranchLong');
    const branchLat =
      latitudeBranch != null ? parseFloat(latitudeBranch) : NaN;
    const branchLng =
      longitudeBranch != null ? parseFloat(longitudeBranch) : NaN;
    const hasValidBranchCoords =
      Number.isFinite(branchLat) &&
      Number.isFinite(branchLng) &&
      branchLat !== 0 &&
      branchLng !== 0;
    if (!hasValidBranchCoords) {
      return true;
    }
    const distanceKm = getDistanceFromLatLonInKm(
      latitude,
      longitude,
      branchLat,
      branchLng,
    );
    const maxDistance = getMaxServiceDistanceKm();
    return Number.isFinite(distanceKm) && distanceKm <= maxDistance;
  };

  const showOutOfCoverageAlert = () => {
    if (I18nManager.isRTL) {
      Alert.alert(
        'تنبيه',
        'الموقع المحدد يتجاوز نطاق التغطية المسموح به.',
        [{text: 'موافق'}],
      );
    } else {
      Alert.alert(
        t('Alert'),
        t('The selected location exceeds our permitted coverage zone.'),
        [{text: t('OK')}],
      );
    }
  };

  // Prefer fast network/Wi‑Fi fix first; escalate to GPS only if needed (avoids long GPS waits).
  const getCurrentLocation = async (retryCount: number = 0, useHighAccuracy: boolean = false) => {
    try {
      console.log(`getCurrentLocation called - retry: ${retryCount}, highAccuracy: ${useHighAccuracy}`);

      const timeout = useHighAccuracy
        ? Platform.OS === 'android'
          ? 25000
          : 20000
        : 15000;

      Geolocation.getCurrentPosition(
        pos => {
          try {
            console.log('_getCurrentLocationHandler pos', pos);
            const {latitude, longitude} = pos.coords;
            const currentLocation = {latitude, longitude};

            void (async () => {
              try {
                const withinCoverage = await isLocationWithinServiceArea(
                  latitude,
                  longitude,
                );
                setIsGettingLocation(false);

                if (!withinCoverage) {
                  showOutOfCoverageAlert();
                  return;
                }

                setSelectedLocation(currentLocation);
                setLocation(currentLocation);
                fetchAddress(currentLocation);
                animateMapToCoordinate(currentLocation);

                if (I18nManager.isRTL) {
                  Alert.alert(
                    'نجح',
                    'تم تحديد موقعك الحالي بنجاح.',
                    [{text: 'موافق'}],
                  );
                } else {
                  Alert.alert(
                    t('Success'),
                    t('Your current location has been set successfully.'),
                    [{text: t('OK')}],
                  );
                }
              } catch (asyncErr) {
                console.error('Error applying current location:', asyncErr);
                setIsGettingLocation(false);
              }
            })();
          } catch (error) {
            console.error('Error processing location:', error);
            setIsGettingLocation(false); // Hide loading on error
            if (I18nManager.isRTL) {
              Alert.alert(
                'خطأ',
                'حدث خطأ أثناء معالجة موقعك. يرجى المحاولة مرة أخرى.',
                [{text: 'موافق'}],
              );
            } else {
              Alert.alert(
                t('Error'),
                t('An error occurred while processing your location. Please try again.'),
                [{text: t('OK')}],
              );
            }
          }
        },
        err => {
          console.log('_getCurrentLocationHandler err', err);
          // Error code 1 = PERMISSION_DENIED
          if (err.code === 1) {
            setIsGettingLocation(false); // Hide loading
            enableLocationAlert();
            return;
          }
          // Error code 2 = POSITION_UNAVAILABLE
          if (err.code === 2) {
            if (!useHighAccuracy && retryCount === 0) {
              console.log(
                'Position unavailable with network location, retrying with high accuracy...',
              );
              setTimeout(() => {
                getCurrentLocation(0, true);
              }, 500);
              return;
            }
            setIsGettingLocation(false);
            enableLocationAlert();
            return;
          }
          // Error code 3 = TIMEOUT
          if (err.code === 3) {
            console.warn('Location request timeout');
            if (!useHighAccuracy && retryCount === 0) {
              console.log(
                'Timeout on fast location, retrying with high accuracy...',
              );
              setTimeout(() => {
                getCurrentLocation(0, true);
              }, 500);
              return;
            }
            setIsGettingLocation(false);
            if (I18nManager.isRTL) {
              Alert.alert(
                'انتهت مهلة الطلب',
                'انتهت مهلة طلب الموقع. يرجى التأكد من تفعيل خدمات الموقع والمحاولة مرة أخرى.',
                [
                  {text: 'إلغاء', style: 'cancel'},
                  {
                    text: 'إعادة المحاولة',
                    onPress: () => {
                      setIsGettingLocation(true);
                      setTimeout(() => {
                        getCurrentLocation(0, false);
                      }, 500);
                    },
                  },
                ],
              );
            } else {
              Alert.alert(
                t('Timeout'),
                t('Location request timed out. Please ensure location services are enabled and try again.'),
                [
                  {text: t('Cancel'), style: 'cancel'},
                  {
                    text: t('Retry'),
                    onPress: () => {
                      setIsGettingLocation(true);
                      setTimeout(() => {
                        getCurrentLocation(0, false);
                      }, 500);
                    },
                  },
                ],
              );
            }
            return;
          }
          // Other errors
          console.error('Location error:', err);
          setIsGettingLocation(false); // Hide loading
          if (I18nManager.isRTL) {
            Alert.alert(
              'خطأ',
              'حدث خطأ أثناء الحصول على موقعك. يرجى المحاولة مرة أخرى.',
              [
                {text: 'إلغاء', style: 'cancel'},
                {
                  text: 'إعادة المحاولة',
                  onPress: () => {
                    setIsGettingLocation(true); // Show loading on retry
                    setTimeout(() => {
                      getCurrentLocation(0, false);
                    }, 500);
                  },
                },
              ],
            );
          } else {
            Alert.alert(
              t('Error'),
              t('An error occurred while getting your location. Please try again.'),
              [
                {text: t('Cancel'), style: 'cancel'},
                {
                  text: t('Retry'),
                  onPress: () => {
                    setIsGettingLocation(true); // Show loading on retry
                    setTimeout(() => {
                      getCurrentLocation(0, false);
                    }, 500);
                  },
                },
              ],
            );
          }
        },
        {
          enableHighAccuracy: useHighAccuracy,
          timeout,
          // Fast path: allow a recent cached fix. GPS path: prefer a fresher reading.
          maximumAge: useHighAccuracy ? 10000 : 60000,
        },
      );
    } catch (error) {
      console.error('Error in getCurrentLocation:', error);
      setIsGettingLocation(false); // Hide loading on error
      enableLocationAlert();
    }
  };

  const handleMapSelectOrDrag = async (
    coordinate: any,
  ): Promise<boolean> => {
    try {
      let latitude: number | undefined, longitude: number | undefined;

      if (coordinate && typeof coordinate === 'object') {
        if (
          coordinate.latitude !== undefined &&
          coordinate.longitude !== undefined
        ) {
          latitude = Number(coordinate.latitude);
          longitude = Number(coordinate.longitude);
        } else if (
          coordinate.nativeEvent &&
          coordinate.nativeEvent.coordinate
        ) {
          latitude = Number(coordinate.nativeEvent.coordinate.latitude);
          longitude = Number(coordinate.nativeEvent.coordinate.longitude);
        }
      }

      if (
        !latitude ||
        !longitude ||
        isNaN(latitude) ||
        isNaN(longitude) ||
        latitude === 0 ||
        longitude === 0
      ) {
        console.error('Invalid coordinates received:', coordinate);
        return false;
      }

      console.log('📍 Location selected/dragged:', latitude, longitude);

      const withinCoverage = await isLocationWithinServiceArea(
        latitude,
        longitude,
      );
      if (!withinCoverage) {
        showOutOfCoverageAlert();
        return false;
      }

      const newLocation = {latitude, longitude};
      setSelectedLocation(newLocation);
      await fetchAddress(newLocation);
      return true;
    } catch (error) {
      console.error('Error in handleMapSelectOrDrag:', error);
      return false;
    }
  };

  const enableLocationAlert = () => {
    setIsGettingLocation(false); // Hide loading
    Alert.alert(
      t('Info'),
      t('Enable Location'),
      [
        {
          text: t('Yes'),
          onPress: () => {
            Linking.openSettings();
          },
        },
        {text: t('No'), onPress: () => {}},
      ],
      {cancelable: false},
    );
  };

  const enablePermissionAlert = () => {
    Alert.alert(
      t('Info'), // Translated title
      t('Enable Location Permission.'), // Translated message
      [
        {
          text: t('OK'), // Translated button
          onPress: () => {},
        },
      ],
      {cancelable: false},
    );
  };

  const fetchAddress = async (location: any) => {
    try {
      if (!location || !location.latitude || !location.longitude) {
        console.error('❌ Invalid location provided to fetchAddress:', location);
        return null;
      }

      const locationString = `${location.latitude},${location.longitude}`;
      const latShort = Number(location.latitude).toFixed(6);
      const lngShort = Number(location.longitude).toFixed(6);
      const fallbackDisplay = `${latShort}, ${lngShort}`;

      console.log('🌐 Fetching address for:', locationString);

      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${locationString}&key=AIzaSyBHI7o2BZJ7ys7N2HaGumX8jmhedFGJ5zI`,
      );
   console.log(response,'response');
      const status = response.data?.status;
      const results = response.data?.results;

      if (status && status !== 'OK' && status !== 'ZERO_RESULTS') {
        console.warn('⚠️ Geocode API status:', status, response.data?.error_message || '');
        setLocalAddress(fallbackDisplay);
        setAddress(fallbackDisplay);
        return {
          Street: '',
          Place: '',
          City: '',
          State: '',
          PinCode: '',
          fullAddress: fallbackDisplay,
        };
      }

      if (results && results.length > 0) {
        const result =
          results.find(
            (r: any) => r?.formatted_address && !r?.formatted_address.startsWith('7'),
          ) || results[0];

        const fullAddress = result?.formatted_address;
        const address_components = result?.address_components || [];

        const Street = [
          address_components[0]?.long_name,
          address_components[1]?.long_name,
        ]
          .filter(Boolean)
          .join(', ');

        const Place = address_components[2]?.long_name || '';

        const City =
          address_components[address_components?.length - 4]?.long_name || '';
        const State =
          address_components[address_components?.length - 3]?.long_name || '';
        const PinCode =
          address_components[address_components?.length - 1]?.long_name || '';

        setLocalAddress(fullAddress);
        setAddress(fullAddress);

        console.log('✅ Address fetched successfully:', fullAddress);

        return {
          Street,
          Place,
          City,
          State,
          PinCode,
          fullAddress,
        };
      }

      // ZERO_RESULTS or empty results: use coordinates as fallback so user can still proceed
      console.warn('⚠️ No address results for location:', locationString, '(status:', status + ')');
      setLocalAddress(fallbackDisplay);
      setAddress(fallbackDisplay);
      return {
        Street: '',
        Place: '',
        City: '',
        State: '',
        PinCode: '',
        fullAddress: fallbackDisplay,
      };
    } catch (error: any) {
      console.error('❌ Error fetching address:', error);
      console.error('Error details:', error.response?.data || error.message);
      const latShort = location?.latitude != null ? Number(location.latitude).toFixed(6) : '';
      const lngShort = location?.longitude != null ? Number(location.longitude).toFixed(6) : '';
      const fallbackDisplay = latShort && lngShort ? `${latShort}, ${lngShort}` : t('Unable to fetch address');
      setLocalAddress(fallbackDisplay);
      setAddress(fallbackDisplay);
      return {
        Street: '',
        Place: '',
        City: '',
        State: '',
        PinCode: '',
        fullAddress: fallbackDisplay,
      };
    }
  };

  const handleLocationSelect = async (e: any) => {
    try {
      const location = e?.nativeEvent?.coordinate;
      if (location && location.latitude && location.longitude) {
        console.log('📍 Marker pressed:', location.latitude, location.longitude);
        await handleMapSelectOrDrag(location);
      }
    } catch (error) {
      console.error('Error in handleLocationSelect:', error);
    }
  };

  const handleDone = async () => {
    if (
      !selectedLocation ||
      selectedLocation.latitude == null ||
      selectedLocation.longitude == null
    ) {
      return;
    }

    const withinCoverage = await isLocationWithinServiceArea(
      Number(selectedLocation.latitude),
      Number(selectedLocation.longitude),
    );
    if (!withinCoverage) {
      showOutOfCoverageAlert();
      return;
    }

    const addressData = await fetchAddress(selectedLocation);

    if(addressData){
      const locationData = {
        selectedLocation: `${selectedLocation?.latitude},${selectedLocation?.longitude}`,
        fullAddress: addressData?.fullAddress,
        street: addressData?.Street.trim(),
        // place: addressData?.Place,
        place: addressData?.City,
        city: addressData?.City,
        state: addressData?.State,
        pincode: addressData?.PinCode,
      };
      if (route.params?.onLocationSelect) {
        route.params.onLocationSelect(locationData);
      }

      navigation.goBack();
    }
  };

  const goToCurrentLocation = async () => {
    try {
      console.log('goToCurrentLocation button pressed');
      setIsGettingLocation(true); // Show loading immediately
      await requestLocationPermission();
    } catch (error) {
      console.error('Error in goToCurrentLocation:', error);
      setIsGettingLocation(false); // Hide loading on error
      if (I18nManager.isRTL) {
        Alert.alert(
          'خطأ',
          'حدث خطأ أثناء محاولة الحصول على موقعك الحالي. يرجى المحاولة مرة أخرى.',
          [{text: 'موافق'}],
        );
      } else {
        Alert.alert(
          t('Error'),
          t('An error occurred while trying to get your current location. Please try again.'),
          [{text: t('OK')}],
        );
      }
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Helper function to get marker coordinate - ensures marker always has valid coordinates
  const getMarkerCoordinate = () => {
    // Try selectedLocation first
    if (selectedLocation) {
      const lat = Number(selectedLocation.latitude);
      const lng = Number(selectedLocation.longitude);
      if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
        return {latitude: lat, longitude: lng};
      }
    }
    
    // Fallback to branchLocation
    if (branchLocation) {
      const lat = Number(branchLocation.latitude);
      const lng = Number(branchLocation.longitude);
      if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
        return {latitude: lat, longitude: lng};
      }
    }
    
    // Default fallback location (Riyadh) - marker always has coordinates
    return {latitude: 24.7136, longitude: 46.6753};
  };

  const markerCoordinate = getMarkerCoordinate();
  console.log('Marker coordinate for render:', markerCoordinate);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBackPress}
          style={{flexDirection: 'row', alignItems: 'center'}}>
          {t('<') === '<' ? (
            <ICONS.LeftIcon width={20} height={20} />
          ) : (
            <ICONS.RightIcon width={20} height={20} />
          )}
          <Text style={styles.headerText}>{t('Pick Your Location')}</Text>
        </TouchableOpacity>
      </View>
      <MapView
        ref={mapRef}
        style={styles.map}
        onLayout={(event) => {
          const {x, y, width: mapWidth, height: mapHeight} = event.nativeEvent.layout;
          mapLayout.current = {x, y, width: mapWidth, height: mapHeight};
          console.log('🗺️ [Android] MapView layout:', mapLayout.current);
        }}
        initialRegion={
          branchLocation && branchLocation.latitude && branchLocation.longitude
            ? {
                latitude: branchLocation.latitude,
                longitude: branchLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: (width / height) * 0.01,
              }
            : selectedLocation?.latitude && selectedLocation?.longitude
            ? {
                latitude: selectedLocation.latitude,
                longitude: selectedLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: (width / height) * 0.01,
              }
            : {
                latitude: 24.7136,
                longitude: 46.6753,
                latitudeDelta: 0.1,
                longitudeDelta: (width / height) * 0.1,
              }
        }
        onMapReady={() => {
          console.log('Map is ready');
          setMapReady(true);
        }}
        loadingEnabled={true}
        loadingIndicatorColor={COLOR.PRIMARY_BUTTON_COLOR}
        loadingBackgroundColor="#FFFFFF"
        showsUserLocation={false}
        showsMyLocationButton={false}
        mapType="standard"
        zoomEnabled={true}
        scrollEnabled={true}
        pitchEnabled={false}
        rotateEnabled={false}
        onPress={(e) => {
          // Don't handle map press if dragging the overlay pin (Android only)
          if (Platform.OS === 'android' && isDragging) {
            console.log('⏸️ Map press ignored - dragging pin');
            return;
          }
          console.log('🗺️ Map pressed:', e.nativeEvent);
          const coord = e.nativeEvent.coordinate;
          if (coord && coord.latitude && coord.longitude) {
            // Animate map to tapped location on Android
            if (Platform.OS === 'android' && mapRef.current) {
              mapRef.current.animateToRegion(
                {
                  latitude: coord.latitude,
                  longitude: coord.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: (width / height) * 0.01,
                },
                300,
              );
              // Reset pin after animation
              setTimeout(() => {
                pinPosition.setValue({x: 0, y: 0});
              }, 350);
            }
            handleMapSelectOrDrag(coord);
          } else {
            console.error('❌ Invalid coordinate from map press:', coord);
          }
        }}
        onRegionChangeComplete={region => {
          setCurrentRegion(region);

          if (Platform.OS === 'android' && !isDragging) {
            const centerCoord = {
              latitude: region.latitude,
              longitude: region.longitude,
            };
            void (async () => {
              const within = await isLocationWithinServiceArea(
                centerCoord.latitude,
                centerCoord.longitude,
              );
              if (!within) {
                return;
              }
              if (selectedLocation) {
                const latDiff = Math.abs(
                  selectedLocation.latitude - centerCoord.latitude,
                );
                const lngDiff = Math.abs(
                  selectedLocation.longitude - centerCoord.longitude,
                );
                if (latDiff > 0.0001 || lngDiff > 0.0001) {
                  console.log(
                    '🗺️ [Android] Map panned, updating location:',
                    centerCoord,
                  );
                  setSelectedLocation(centerCoord);
                  fetchAddress(centerCoord);
                }
              } else {
                setSelectedLocation(centerCoord);
                fetchAddress(centerCoord);
              }
            })();
          }
        }}>
        {/* Range circle around the branch */}
        {branchLocation && branchLocation.latitude && branchLocation.longitude && (
          <Circle
            center={branchLocation}
            radius={getMaxServiceDistanceKm() * 1000}
            strokeWidth={2}
            // radius={10000}
            strokeColor="rgba(0, 150, 255, 0.7)"
            fillColor="rgba(0, 150, 255, 0.2)"
          />
        )}

        {/* Draggable Marker for selected location - Always visible when location is set */}
        {selectedLocation && selectedLocation.latitude && selectedLocation.longitude && (
          <Marker
            key={`marker-${selectedLocation.latitude}-${selectedLocation.longitude}`}
            coordinate={{
              latitude: selectedLocation.latitude,
              longitude: selectedLocation.longitude,
            }}
            draggable={true}
            onDragStart={() => {
              console.log('🖐️ Started dragging marker');
              setIsDragging(true);
              if (
                selectedLocation?.latitude != null &&
                selectedLocation?.longitude != null
              ) {
                selectedLocationAtDragStartRef.current = {
                  latitude: Number(selectedLocation.latitude),
                  longitude: Number(selectedLocation.longitude),
                };
              }
            }}
            onDrag={(e) => {
              const { latitude, longitude } = e?.nativeEvent?.coordinate || {};
              if (latitude && longitude) {
                console.log('🖐️ Dragging to:', latitude.toFixed(6), longitude.toFixed(6));
                // Update location in real-time during drag for better UX
                setSelectedLocation({latitude, longitude});
              }
            }}
            onDragEnd={async (e) => {
              console.log('🖐️ Drag ended');
              setIsDragging(false);
              const coord = e?.nativeEvent?.coordinate;
              if (coord && coord.latitude && coord.longitude) {
                console.log('📍 Final drag position:', coord.latitude, coord.longitude);
                const applied = await handleMapSelectOrDrag(coord);
                if (!applied && selectedLocationAtDragStartRef.current) {
                  setSelectedLocation({
                    ...selectedLocationAtDragStartRef.current,
                  });
                }
              } else {
                console.error('❌ Invalid coordinate on drag end:', coord);
              }
            }}
            onPress={handleLocationSelect}
            title={Platform.OS === 'ios' ? t('Tap to select location') : t('📍 Drag me to your location')}
            description={Platform.OS === 'ios' ? t('Or tap the map to move') : t('Or tap the map to move')}
            pinColor={isDragging ? '#007AFF' : (pinAnimating ? '#4CAF50' : '#FF0000')}
            tracksViewChanges={false}
            anchor={{ x: 0.5, y: 1 }}
          />
        )}

        {/* Draggable Marker for selected location - Always visible */}
        {/* <Marker
          coordinate={{
            latitude: markerCoordinate.latitude, 
            longitude: markerCoordinate.longitude
          }}
          draggable={true}
          onDragEnd={e => {
            const coord = e?.nativeEvent?.coordinate;
            if (coord && coord.latitude && coord.longitude) {
              handleMapSelectOrDrag(coord);
            }
          }}
          title={t('Selected Location')}
          description={t('Drag me to change location')}
          anchor={{x: 0.5, y: 1}}
          tracksViewChanges={false}>
          <Image 
            source={IMAGES.MapIcon} 
            style={styles.customMarker}
            resizeMode="contain"
          />
        </Marker> */}
      </MapView>

      {Platform.OS === 'android' && (
        <Animated.View
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            marginLeft: -25,
            marginTop: -50,
            width: 50,
            height: 50,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            transform: [
              ...(pinAnimating ? [{ scale: 1.3 }] : [{ scale: 1 }]),
              { translateX: pinPosition.x },
              { translateY: pinPosition.y },
            ],
          }}>
          {pinAnimating && (
            <View pointerEvents="none" style={{
              position: 'absolute',
              width: 40,
              height: 40,
              borderRadius: 35,
              backgroundColor: 'rgba(255, 0, 0, 0.3)',
              borderWidth: 3,
              borderColor: 'red',
            }} />
          )}
          {/* Dragging indicator */}
          {isDragging && (
            <View pointerEvents="none" style={{
              position: 'absolute',
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: 'rgba(0, 122, 255, 0.2)',
              borderWidth: 2,
              borderColor: '#007AFF',
            }} />
          )}
          <TouchableOpacity
            activeOpacity={1}
            onPress={async () => {
              console.log('🖐️ [Android Overlay] Pin tapped');
              // Handle tap to confirm current location
              if (mapRef.current) {
                try {
                  // Calculate MapView-relative coordinates for the center point
                  let mapX: number;
                  let mapY: number;
                  
                  if (mapLayout.current) {
                    // Use MapView center as the reference point (same as drag calculation)
                    const pinTipAtRestX = mapLayout.current.x + mapLayout.current.width / 2;
                    const pinTipAtRestY = mapLayout.current.y + mapLayout.current.height / 2;
                    mapX = pinTipAtRestX - mapLayout.current.x;
                    mapY = pinTipAtRestY - mapLayout.current.y;
                  } else {
                    // Fallback: Use screen center minus estimated header
                    const estimatedHeaderHeight = 70;
                    mapX = width / 2;
                    mapY = (height / 2) - estimatedHeaderHeight;
                  }
                  
                  // Check if coordinateForPoint method exists and map is ready
                  if (typeof mapRef.current.coordinateForPoint === 'function') {
                    const coordinate = await mapRef.current.coordinateForPoint({
                      x: mapX,
                      y: mapY,
                    });
                    if (coordinate && coordinate.latitude && coordinate.longitude) {
                      console.log('📍 [Android Overlay] Center coordinate:', coordinate.latitude, coordinate.longitude);
                      await handleMapSelectOrDrag(coordinate);
                      return;
                    }
                  }
                  
                  // Fallback: Use current map region center if coordinateForPoint fails
                  console.log('⚠️ coordinateForPoint not available, using map region center');
                  if (currentRegion) {
                    const centerCoord = {
                      latitude: currentRegion.latitude,
                      longitude: currentRegion.longitude,
                    };
                    console.log('📍 Using current region center:', centerCoord);
                    await handleMapSelectOrDrag(centerCoord);
                    return;
                  }
                  
                  // Final fallback: Use selectedLocation if available
                  if (selectedLocation && selectedLocation.latitude && selectedLocation.longitude) {
                    console.log('⚠️ Using selectedLocation as fallback');
                    await handleMapSelectOrDrag(selectedLocation);
                  } else {
                    console.error('❌ No valid location available');
                  }
                } catch (error) {
                  console.error('❌ Error getting coordinate on pin tap:', error);
                  // Fallback to current selected location
                  if (selectedLocation && selectedLocation.latitude && selectedLocation.longitude) {
                    await handleMapSelectOrDrag(selectedLocation);
                  }
                }
              } else {
                console.error('❌ mapRef.current is null');
                // Fallback to selectedLocation
                if (selectedLocation && selectedLocation.latitude && selectedLocation.longitude) {
                  await handleMapSelectOrDrag(selectedLocation);
                }
              }
            }}>
            <Image
              source={IMAGES.MapIcon}
              style={{ 
                width: 30, 
                height: 30,
                tintColor: isDragging ? '#007AFF' : undefined,
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          {/* Drag instruction */}
          {/* {!isDragging && !pinAnimating && (
            <View pointerEvents="none" style={{
              position: 'absolute',
              bottom: -25,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 4,
            }}>
              <Text style={{ color: 'white', fontSize: 9, fontWeight: 'bold' }}>DRAG ME</Text>
            </View>
          )} */}
        </Animated.View>
      )}

      <TouchableOpacity
        onPress={goToCurrentLocation}
        disabled={isGettingLocation}
        style={[
          styles.currentLocationButton,
          isGettingLocation && styles.currentLocationButtonDisabled,
        ]}>
        {isGettingLocation ? (
          <ActivityIndicator size="small" color={COLOR.PRIMARY_BUTTON_COLOR} />
        ) : (
          <Image source={IMAGES.Map} style={styles.currentLocationIcon} />
        )}
      </TouchableOpacity>

      <View style={styles.addressContainer}>
        <Text style={styles.addressTitle}>{t('Address')}</Text>
        <Text style={styles.addressText}>{address}</Text>

        <View style={{alignItems: 'center'}}>
          <TouchableOpacity onPress={handleDone}>
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              style={styles.doneButton}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}>
              <Text style={styles.doneButtonText}>{t('Done')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'white'},
  header: {
    padding: 16,
    backgroundColor: COLOR.WHITE_COLOR,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    flexDirection: 'row',
  },
  headerText: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    marginLeft: 8,
  },
  map: {flex: 1},
  addressContainer: {
    padding: 16,
    backgroundColor: COLOR.WHITE_COLOR,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  addressTitle: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '500',
    marginBottom: 8,
    color: '#00071a',
  },
  addressText: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '500',
    marginBottom: 8,
    color: '#3f4254',
  },
  doneButton: {
    marginTop: 10,
    borderRadius: wp('100%'),
    justifyContent: 'center',
    alignItems: 'center',
    width: wp('90%'),
    height: wp('10%'),
  },
  doneButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  currentLocationButton: {
    position: 'absolute',
    bottom: wp('55%'),
    right: wp('5%'),
    borderRadius: 25,
    padding: 10,
    backgroundColor: COLOR.WHITE_COLOR,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 45,
    minHeight: 45,
  },
  currentLocationButtonDisabled: {
    opacity: 0.6,
  },
  currentLocationIcon: {
    width: wp('10%'),
    height: wp('10%'),
    // tintColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  customMarker: {
    width: 40,
    height: 40,
    backgroundColor: 'red',
    borderRadius: 20,
    
  },
});

export default MapScreen;
