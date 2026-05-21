/* eslint-disable react-native/no-inline-styles */


//Works fine for add,edit and delete
import React, {useState, useEffect, useRef} from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Image,
  View,
  Dimensions,
  Alert,
  ActivityIndicator,
  I18nManager,
  Platform,
  Keyboard,
  Modal,
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import {useAddressTypeMutation} from '../redux/service/GetAddressTypeService';
import {useAddPatientAddressMutation} from '../redux/service/AddPatientAddressService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEditAddressMutation} from '../redux/service/EditAddressService';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {SafeAreaView} from 'react-native-safe-area-context';
import DynamicDropdown from '../components/Common/DynamicDropdown';
import {useAppSettings} from '../context/AppSettingContext';

const {width, height} = Dimensions.get('window');
const GOOGLE_GEOCODE_API_KEY = 'AIzaSyBHI7o2BZJ7ys7N2HaGumX8jmhedFGJ5zI';

const AddAddressScreen = ({navigation, route}: any) => {
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  // State
  const [addressType, setAddressType] = useState('Home');
  const [showDropdown, setShowDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState<string[]>([]);
  const [street, setStreet] = useState('');
  const [place, setPlace] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [location, setLocation] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [locationIndex, setLocationIndex] = useState<string | undefined>();
  const [userDetails, setUserDetails] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const streetInputRef = useRef<TextInput>(null);
  const placeInputRef = useRef<TextInput>(null);
  const cityInputRef = useRef<TextInput>(null);
  const stateInputRef = useRef<TextInput>(null);
  const pincodeInputRef = useRef<TextInput>(null);
  const landmarkInputRef = useRef<TextInput>(null);

  // API
  const [addressTypeAPIReq] = useAddressTypeMutation();
  const [addPatientAddressAPIReq] = useAddPatientAddressMutation();
  const [addPatientEditAPIReq] = useEditAddressMutation();

  useEffect(() => {
    if (route.params?.addressType) {
      setAddressType(route.params.addressType);
    }
  }, [route.params?.addressType]);

  useEffect(() => {
    if (route.params?.item) {
      setIsEditMode(true);
    }
    if (route.params?.isEditMode) {
      setIsEditMode(route.params.isEditMode);
    }
  }, [route.params]);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const userDetailsString = await AsyncStorage.getItem('userDetails');
        if (userDetailsString) {
          const parsed = JSON.parse(userDetailsString);
          if (parsed?.UserName) {
            setUserDetails(parsed.UserName);
            return;
          }
        }
        const signUpDetailsString = await AsyncStorage.getItem(
          'userSignUpDetails',
        );
        if (signUpDetailsString) {
          const parsed = JSON.parse(signUpDetailsString);
          if (typeof parsed === 'string') {
            setUserDetails(parsed);
          } else if (parsed?.UserName || parsed?.username) {
            const username = parsed.UserName || parsed.username;
            setUserDetails(username);
          }
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    if (addressOptions.length > 0 && addressType) {
      const index = addressOptions.findIndex((opt: any) => opt?.Address_Type_Desc === addressType);
      if (index >= 0) {
        const formattedIndex = String(index + 1).padStart(2, '0');
        setLocationIndex(formattedIndex);
      }
    }
  }, [addressType, addressOptions]);

  useEffect(() => {
    const fetchAddressTypes = async () => {
      try {
        const response = await addressTypeAPIReq({}).unwrap();
        if (response?.SuccessFlag !== 'false' && response?.Message) {
          const options = response.Message.map(
            (item: {Address_Type_Desc: string}) => item.Address_Type_Desc,
          );
          setAddressOptions(response.Message);
        }
      } catch (error) {
        console.error('Error fetching address types:', error);
      }
    };
    fetchAddressTypes();
  }, []);

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
    }
    if (route.params?.street) {
      setStreet(route.params.street);
    }
    if (route.params?.place) {
      setPlace(route.params.place);
    }
    if (route.params?.city) {
      setCity(route.params.city);
    }
    if (route.params?.state) {
      setState(route.params.state);
    }
    if (route.params?.pincode) {
      setPincode(route.params.pincode);
    }
  }, [route.params]);

  useEffect(() => {
    if (route.params?.item) {
      const patientAddress = route.params.item;
      setIsEditMode(true);
      setAddressType(patientAddress.Address_Type_Desc);
      setCity(patientAddress.City);
      setLocation(patientAddress.Location);
      setLandmark(patientAddress.Landmark);
      setPincode(patientAddress.PinCode);
      setPlace(patientAddress.City)
      //setPlace(patientAddress.Place);
      setState(patientAddress.State);
      setStreet(patientAddress.Street);
    }
  }, [route.params]);

  const renderAddressTypeField = () => {
    if (isEditMode) {
      return (
        <View style={[styles.dropdown, styles.disabledDropdown]}>
          <Text style={styles.dropdownText}>{t(addressType)}</Text>
          <Image
            source={IMAGES.DownArrow}
            style={[styles.iconImage, styles.disabledIcon]}
          />
        </View>
      );
    }

    return (
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setShowDropdown(!showDropdown)}>
        <Text style={styles.dropdownText}>{t(addressType)}</Text>
        <Image source={IMAGES.DownArrow} style={styles.iconImage} />
      </TouchableOpacity>
    );
  };

  const handleSelectAddress = (value: string, index: number) => {
    setShowDropdown(false);
    const formattedIndex = String(index + 1).padStart(2, '0');
    setLocationIndex(formattedIndex);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setFieldErrors({});

    try {
      const getDistanceFromLatLonInKm = (
        lat1: number,
        lon1: number,
        lat2: number,
        lon2: number,
      ) => {
        const earthRadiusKm = 6371;
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;

        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadiusKm * c;
      };

      const getMaxServiceDistanceKm = () =>
        (settings?.Message as any)?.[0]?.HomeCollection_Service_Distance || 0;

      const isLocationWithinServiceArea = async (
        latitudeValue: number,
        longitudeValue: number,
      ) => {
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
          latitudeValue,
          longitudeValue,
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

      const parseCoordinatesFromLocation = (locationValue: string) => {
        if (!locationValue) {
          return {latitude: undefined, longitude: undefined};
        }

        const parts = locationValue.split(',').map(item => Number(item.trim()));
        if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
          return {latitude: undefined, longitude: undefined};
        }

        return {
          latitude: parts[0],
          longitude: parts[1],
        };
      };

      const geocodeAddress = async (addressQuery: string) => {
        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              addressQuery,
            )}&key=${GOOGLE_GEOCODE_API_KEY}`,
          );
          const data = await response.json();
          console.log(data,"data");
          const result = data?.results?.[0];
          const geometry = result?.geometry?.location;

          if (
            data?.status === 'OK' &&
            geometry?.lat != null &&
            geometry?.lng != null
          ) {
            return {
              latitude: Number(geometry.lat),
              longitude: Number(geometry.lng),
              formattedAddress: result?.formatted_address || '',
            };
          }

          return null;
        } catch (geocodeError) {
          console.error('Error geocoding manual address:', geocodeError);
          return null;
        }
      };

      let {latitude, longitude} = parseCoordinatesFromLocation(location);
      const manualAddress = [street, place, city, state, pincode]
        .map(item => item?.trim())
        .filter(Boolean)
        .join(', ');
      let resolvedLocation = location?.trim();

      if (
        (latitude == null || longitude == null) &&
        manualAddress.length > 0
      ) {
        const geocodedLocation = await geocodeAddress(manualAddress);
        if (geocodedLocation) {
          latitude = geocodedLocation.latitude;
          longitude = geocodedLocation.longitude;
          if (!resolvedLocation) {
            resolvedLocation =
              geocodedLocation.formattedAddress || manualAddress;
          }
        }
      }

      if (latitude != null && longitude != null) {
        const withinCoverage = await isLocationWithinServiceArea(
          latitude,
          longitude,
        );
        if (!withinCoverage) {
          showOutOfCoverageAlert();
          setIsLoading(false);
          return;
        }
      }
      console.log(latitude, longitude,"latitude, longitude");

      if(latitude === null || latitude === undefined && longitude === null || longitude === undefined) {
        Alert.alert(    
          t('Error'),
          t('Invalid Address, Please select a location on the map.'),
          [{text: t('OK')}],
        );
        setIsLoading(false);
        return;
      }

      const payload = {
        Username: userDetails,
        Address_Type: locationIndex,
        Street: street,
        place:city,
        //Place: place,
        City: city,
        State: state,
        Country: '',
        Pincode: pincode,
        Location: resolvedLocation || manualAddress || 'Manual Entry',
        Landmark: landmark,
        Latitude: latitude != null ? latitude.toString() : '0',
        Longitude: longitude != null ? longitude.toString() : '0',
        
      };

      let response;

      if (isEditMode) {
        response = await addPatientEditAPIReq(payload).unwrap();
      } else {
        response = await addPatientAddressAPIReq(payload).unwrap();
      }

      if (response?.SuccessFlag === 'true') {
        const rawApiMessage =
          (typeof response?.Status_Description === 'string' &&
            response?.Status_Description) ||
          (typeof response?.Message === 'string' && response?.Message) ||
          (Array.isArray(response?.Message)
            ? response?.Message
                ?.map((msg: any) => msg?.Message || '')
                ?.filter(Boolean)
                ?.join('\n')
            : '') ||
          '';

          console.log('rawApiMessage', rawApiMessage);
          console.log('response', response);

        const lower = rawApiMessage.toLowerCase();
        const isAddressSuccessPhrase =
          lower.includes('address') &&
          (lower.includes('saved') ||
            lower.includes('added') ||
            lower.includes('updated') ||
            lower.includes('modified'));

        let apiMessage = rawApiMessage;
        if (isAddressSuccessPhrase || !rawApiMessage) {
          if (isEditMode) {
            apiMessage = t('Address updated successfully');
          } else if (rawApiMessage && lower.includes('added')) {
            apiMessage = t('Address added successfully');
          } else {
            apiMessage = t('Address Added successfully');
          }
        } else {
          const translated = t(rawApiMessage);
          apiMessage = translated !== rawApiMessage ? translated : rawApiMessage;
        }
        setSuccessMessage(apiMessage);
        setSuccessModalVisible(true);
      } else {
        if (response?.Message && Array.isArray(response.Message)) {
          const newErrors: Record<string, string> = {};

          response.Message.forEach((msg: {Message: string}) => {
            if (msg.Message.includes('Street')) newErrors.street = msg.Message;
            if (msg.Message.includes('Place')) newErrors.place = msg.Message;
            if (msg.Message.includes('City')) newErrors.city = msg.Message;
            if (msg.Message.includes('State')) newErrors.state = msg.Message;
            if (msg.Message.includes('Pincode'))
              newErrors.pincode = msg.Message;
          });

          setFieldErrors(newErrors);

          if (Object.keys(newErrors).length === 0) {
            Alert.alert(
              'Error',
              'An unknown error occurred. Please try again.',
              [{text: 'OK'}],
            );
          }
        } else {
          Alert.alert(
            'Error',
            response?.Message || 'An unknown error occurred. Please try again.',
            [{text: 'OK'}],
          );
        }
      }
    } catch (error: any) {
      console.error('API Error:', error);

      if (error.data) {
        if (error.data.Message && Array.isArray(error.data.Message)) {
          const errorMessages = error.data.Message.map(
            (msg: any) => msg.Message,
          );
          Alert.alert(t('Validation Error'), errorMessages.join('\n\n'), [
            {text: t('OK')},
          ]);
        } else {
          Alert.alert(
            t('Error'),
            error.data.Message ||
              t('An error occurred while processing your request'),
            [{text: t('OK')}],
          );
        }
      } else if (error.message) {
        Alert.alert(
          t('Network Error'),
          error.message.includes('Network Error')
            ? t('Failed to connect to the server. Please check your internet connection.')
            : error.message,
          [{text: t('OK')}],
        );
      } else {
      setIsLoading(false);
        Alert.alert(
          t('Error'),
          t('An unexpected error occurred. Please try again later.'),
          [{text: t('OK')}],
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessModalVisible(false);
    route?.params?.fromMap ? navigation.pop(3) : navigation.goBack();
  };

  return (
    <>
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: COLOR.WHITE_COLOR,
      }}>
      <TouchableWithoutFeedback
        accessible={false}
        onPress={() => {
          Keyboard.dismiss();
          if (showDropdown) setShowDropdown(false);
        }}>
        <View style={{flex: 1}}>
          <KeyboardAwareScrollView
            style={{flex: 1}}
            contentContainerStyle={styles.container}
            innerRef={(ref: ScrollView | null) => {
              scrollViewRef.current = ref;
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            enableOnAndroid
            enableAutomaticScroll
            extraScrollHeight={Platform.OS === 'ios' ? 32 : 32}
            extraHeight={100}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => {
              if (showDropdown) {
                scrollViewRef.current?.scrollToEnd({animated: true});
              }
            }}>
            <View style={styles.header}>
              <TouchableOpacity
                onPress={() =>
                  route?.params?.fromMap
                    ? navigation.pop(3)
                    : navigation.goBack()
                }
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  columnGap: 1,
                }}>
                {t('<') == '<' ? (
                  <ICONS.LeftIcon width={20} height={20} />
                ) : (
                  <ICONS.RightIcon width={20} height={20} />
                )}
                <Text style={styles.title}>
                  {isEditMode ? t('Edit Address') : t('Add Address')}
                </Text>
              </TouchableOpacity>
            </View>

            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              style={styles.mapButton}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}>
              <TouchableOpacity
                style={styles.mapButtonContent}
                onPress={() =>
                  navigation.navigate('Map', {
                    addressType,
                    isEditMode,
                    onLocationSelect: (locationData: any) => {
                      setLocation(locationData.selectedLocation);
                      setStreet(locationData.street);
                      setPlace(locationData.place);
                      setCity(locationData.city);
                      setState(locationData.state);
                      setPincode(locationData.pincode);
                    },
                  })
                }>
                <Text style={styles.mapButtonText}>
                  {t('Select Location On Map')}
                </Text>
                <Image
                  source={IMAGES.MapPin}
                  style={[
                    styles.iconImage,
                    {
                      marginTop: wp('2.3%'),
                    },
                  ]}
                />
              </TouchableOpacity>
            </LinearGradient>
        <DynamicDropdown
          placeholder={t(`${addressType}`)}
          dropdownData={addressOptions}
          labelField={'Address_Type_Desc'}
          valueField={'Address_Type_Desc'}
          onSelectOption={setAddressType}
          selectedOption={addressType}
          onSelect={(item: {Address_Type_Desc: string}) => {
            const index = addressOptions?.findIndex(
              (data: any) =>
                data?.Address_Type_Desc === item?.Address_Type_Desc,
            );

            handleSelectAddress(item?.Address_Type_Desc, index);
          }}
          field={''}
          showLabel={false}
          propContainerStyle={styles.input}
          propSelectedTextStyle={styles.selectedText}
          propPlaceholderStyle={styles.selectedText}
          propOptionTextStyle={styles.selectedText}
          disabled={isEditMode}
        />
        {/* Rest of your form fields remain the same */}
        <TextInput
          ref={streetInputRef}
          style={[
            styles.input,
            fieldErrors.street && styles.errorInput,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          placeholder={t('Street')}
          placeholderTextColor="#7e8299"
          value={street}
          onChangeText={text => {
            setStreet(text);
            if (fieldErrors.street)
              setFieldErrors(prev => ({...prev, street: ''}));
          }}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {fieldErrors.street && (
          <Text style={styles.errorText}>{fieldErrors.street}</Text>
        )}

        {/* <TextInput
          ref={placeInputRef}
          style={[
            styles.input,
            fieldErrors.place && styles.errorInput,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          placeholder={t('Place')}
          placeholderTextColor="#7e8299"
          value={place}
          onChangeText={text => {
            setPlace(text);
            if (fieldErrors.place)
              setFieldErrors(prev => ({...prev, place: ''}));
          }}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {fieldErrors.place && (
          <Text style={styles.errorText}>{fieldErrors.place}</Text>
        )} */}

        <TextInput
          ref={cityInputRef}
          style={[
            styles.input,
            fieldErrors.city && styles.errorInput,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          placeholder={t('City')}
          placeholderTextColor="#7e8299"
          value={city}
          onChangeText={text => {
            setCity(text);
            if (fieldErrors.city) setFieldErrors(prev => ({...prev, city: ''}));
          }}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {fieldErrors.city && (
          <Text style={styles.errorText}>{fieldErrors.city}</Text>
        )}

        <TextInput
          ref={stateInputRef}
          style={[
            styles.input,
            fieldErrors.state && styles.errorInput,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          placeholder={t('State')}
          placeholderTextColor="#7e8299"
          value={state}
          onChangeText={text => {
            setState(text);
            if (fieldErrors.state)
              setFieldErrors(prev => ({...prev, state: ''}));
          }}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {fieldErrors.state && (
          <Text style={styles.errorText}>{fieldErrors.state}</Text>
        )}

        <TextInput
          ref={pincodeInputRef}
          style={[
            styles.input,
            fieldErrors.pincode && styles.errorInput,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          maxLength={11}
          placeholder={t('Pincode')}
          placeholderTextColor="#7e8299"
          value={pincode}
          keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'numeric'}
          onChangeText={text => {
          let regex = /^[0-9-]*$/;
          if(!regex.test(text)) {
           
            return;
          }
            setPincode(text);
            if (fieldErrors.pincode)
              setFieldErrors(prev => ({...prev, pincode: ''}));
          }}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {fieldErrors.pincode && (
          <Text style={styles.errorText}>{fieldErrors.pincode}</Text>
        )}

        <TextInput
          ref={landmarkInputRef}
          style={[
            styles.input,
            {textAlign: I18nManager.isRTL ? 'right' : 'left'},
          ]}
          placeholder={t('Landmark (optional)')}
          placeholderTextColor="#7e8299"
          value={landmark}
          onChangeText={setLandmark}
          multiline={false}
          returnKeyType="done"
          blurOnSubmit
          onSubmitEditing={() => Keyboard.dismiss()}
        />

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isLoading}
          style={styles.buttonContainer}>
          <LinearGradient
            colors={THEME.BUTTON_GRADIENT_COLORS}
            style={[styles.addButton, isLoading && styles.disabledButton]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}>
            <View style={styles.buttonContent}>
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : null}
              <Text
                style={[
                  styles.addButtonText,
                  isLoading && styles.addButtonTextWithLoader,
                ]}>
                {isEditMode ? t('Update Address') : t('Add New Address')}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
          </KeyboardAwareScrollView>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>

    <Modal
      visible={successModalVisible}
      transparent
      animationType="fade"
      statusBarTranslucent={Platform.OS === 'android'}
      onRequestClose={handleSuccessClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{t('Success')}</Text>
          <Text style={styles.modalText}>{t(`${successMessage}`)}</Text>
          <TouchableOpacity onPress={handleSuccessClose}>
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.modalButton}>
              <Text style={styles.modalButtonText}>{t('OK')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: width * 0.05,
    backgroundColor: COLOR.WHITE_COLOR,
    paddingTop: 4,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  backButton: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  iconImage: {
    width: wp('5%'),
    height: wp('5%'),
    resizeMode: 'contain',
  },
  title: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
  },
  mapButton: {
    borderRadius: wp('100%'),
    marginBottom: 20,
    width: wp('90%'),
    height: wp('10%'),
  },
  mapButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  mapButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
    alignSelf: 'center',
    marginTop: wp('2.3%'),
  },
  dropdownWrapper: {
    marginBottom: 12,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  disabledDropdown: {
    backgroundColor: '#f5f5f5',
  },
  disabledIcon: {
    tintColor: '#cccccc',
  },
  dropdownText: {
    fontSize: FONT_SIZE.M,
    color: 'whirt',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: '#e4e6ef',
    borderRadius: 12,
    marginTop: 4,
    backgroundColor: COLOR.WHITE_COLOR,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e4e6ef',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e4e6ef',
    borderRadius: 20,
    paddingHorizontal: 16,
    marginBottom: 12,
    height: 50,
    color: '#00071A',
    fontSize: wp('3.2%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  errorInput: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: FONT_SIZE.S,
    marginBottom: 8,
    marginLeft: 16,
  },
  buttonContainer: {
    marginTop: 20,
  },
  addButton: {
    borderRadius: wp('100%'),
    alignItems: 'center',
    width: wp('90%'),
    height: wp('10%'),
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: "#fff",
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
  },
  addButtonTextWithLoader: {
    marginLeft: 8,
  },
  selectedText: {
    color: '#7E8299',
    fontSize: wp('3.2%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLOR.WHITE_COLOR,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: FONT_SIZE.L,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    marginBottom: 10,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
  modalText: {
    fontSize: FONT_SIZE.M,
    textAlign: 'center',
    marginBottom: 20,
    color: '#00071A',
  },
  modalButton: {
    width: wp('20%'),
    height: wp('8%'),
    borderRadius: wp('100%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
});

export default AddAddressScreen;
