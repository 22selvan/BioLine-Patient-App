
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  Alert,
  PermissionsAndroid,
  ImageBackground,
  I18nManager,
  Linking,
  ActivityIndicator,
} from 'react-native';
import {
  useNavigation,
  useIsFocused,
  useFocusEffect,
} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useUserProfileUpdateMutation} from '../redux/service/UserProfileUpdateService';
import {useUserViewMutation} from '../redux/service/UserViewService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import {useTranslation} from 'react-i18next';
import {
  Asset,
  CameraOptions,
  ImageLibraryOptions,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import ConfirmGradientButton from '../components/Common/ConfirmGradientButton';
import {useProfileImage} from '../context/ProfileImageContext';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '../components/Common/Header';
import { showToast } from '../utils/toastService';
import { CustomDatePicker } from '../components/Common/CustomDatePicker';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';
import { ARABIC_CODE, ENGLISH_CODE } from '../Entities/TrendsScreen';

const {width, height} = Dimensions.get('window');

/** Treat numeric-only First_Name (e.g. "95678077") as no name set */
const isNumericOnlyName = (name: string | null | undefined): boolean =>
  typeof name === 'string' && name.trim() !== '' && /^\d+$/.test(name.trim());

const getDisplayName = (
  first_Name: string | null | undefined,
  t: (key: string) => string,
): string => (first_Name && !isNumericOnlyName(first_Name) ? first_Name.trim() : t('Username'));

const ProfileScreen = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const {updateProfileImage} = useProfileImage();
  const {language, setLanguage} = useLanguage();
  const isFocused = useIsFocused();
  const {t} = useTranslation();
  const navigation = useNavigation();
  const [userData, setUserData] = useState(null);
  const [username, setUsername] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showUpdateButton, setShowUpdateButton] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalAction, setModalAction] = useState(null);
   const [date, setDate] = useState(new Date());
  const [tempSelectedImage, setTempSelectedImage] = useState<Asset[]>([]);
  const [errors, setErrors] = useState({
    First_Name: '',
    Mobile_No: '',
    Email_Id: '',
  });
  const [formData, setFormData] = useState({
    First_Name: '',
    Mobile_No: '',
    Email_Id: '',
    Dob: '',
  });
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false);
  const [userUpdateProfileAPIReq] = useUserProfileUpdateMutation();
  const [userViewAPIReq] = useUserViewMutation();
  const [loading, setLoading] = useState(true);

  const validateFields = () => {
    const newErrors = {
      First_Name: '',
      Mobile_No: '',
      Email_Id: '',
    };
    const missingFields = [];
        if (!formData.First_Name.trim()) {
        newErrors.First_Name = t('Name is required');
        missingFields.push(t('Name'));
      } else if (!/^[a-zA-Z ]+$/.test(formData.First_Name)) {
        newErrors.First_Name = t('Name should contain only letters');
      }

      if (!formData.Mobile_No.trim()) {
        newErrors.Mobile_No = t('Mobile number is required.');
        missingFields.push(t('Mobile Number'));
      } else if (!/^[0-9]{9,10}$/.test(formData.Mobile_No)) {
        newErrors.Mobile_No = t('Please enter a valid Mobile Numbers.');
      }

      if (formData.Email_Id && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.Email_Id)) {
        newErrors.Email_Id = t('Invalid email format');
      }
    const hasErrors = Object.values(newErrors).some(error => error !== '');
    return {isValid: !hasErrors, errors: newErrors};
  };
  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (!isFocused) {
          setTempSelectedImage([]);
        }
      };
    }, [isFocused]),
  );

  useEffect(() => {
    if (!isFocused) return;
    
    const fetchUserProfile = async () => {
      setIsLoading(true);
      try {
        const userDetailsString = await AsyncStorage.getItem(
          'userSignUpDetails',
        );
        let storedUserDetails = null;
        if (userDetailsString) {
          storedUserDetails = JSON.parse(userDetailsString);
          if (storedUserDetails?.email) {
          setFormData(prevFormData => ({
              ...prevFormData,
              Email_Id: storedUserDetails.email,
            }));
                    }
        }
        const userDetailsStringProfile = await AsyncStorage.getItem(
          'userDetails',
        );
        let storedUsername = null;
        if (userDetailsStringProfile) {
          const userDetails = JSON.parse(userDetailsStringProfile);
          storedUsername = userDetails?.UserName || null;
          if (storedUsername) {
            setUsername(storedUsername);
          }
        }
        if (!storedUsername) {
          Alert.alert(t('Error'), t('User not logged in or username missing'));
          setIsLoading(false);
          return;
        }
        const apiResponse = await userViewAPIReq({
          Username: storedUsername,Password:""
        }).unwrap();
        if (
          apiResponse?.SuccessFlag === 'true' &&
          apiResponse.Message?.length > 0
        ) {
          const userProfile = apiResponse?.Message?.[0];
            setSelectedImage(userProfile.User_Image_URL)
          setUserData(userProfile);
          const rawFirstName = userProfile.First_Name || '';
          const sanitizedFirstName = rawFirstName.trim();
          setFormData({
            First_Name: isNumericOnlyName(sanitizedFirstName) ? '' : sanitizedFirstName,
            Mobile_No: userProfile.User_Mobile_No || '',
            Email_Id:
              userProfile.User_Email_Id || storedUserDetails?.email || '',
            Dob: userProfile.User_DOB || storedUserDetails?.dob || '',
          });
          // Clear any previous errors when profile loads
          setErrors({
            First_Name: '',
            Mobile_No: '',
            Email_Id: '',
          });
          // Reset edit mode and update button when profile loads
          setIsEditing(false);
          setShowUpdateButton(false);
          setTempSelectedImage([]);
                    setUsername(userProfile.UserName);
          await AsyncStorage.setItem(
            'userDetails',
            JSON.stringify(userProfile),
          );
        } else {
          Alert.alert(
            t('Error'),
            apiResponse?.Message || t('Failed to fetch user profile.'),
          );
        }
      } catch (error) {
        console.error('Fetch User Profile API error:', error);
        Alert.alert(
          t('Error'),
          t('Something went wrong while fetching your profile.'),
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserProfile();
  }, [isFocused]);

  const showModal = (title, message, action) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalAction(() => action);
    setModalVisible(true);
  };
 const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: t('Camera Permission'),
          message:t('This app requires access to your camera to take photos.'),
          buttonPositive: t('Allow'),
          buttonNegative: t('Deny'),
        },
      );

      // Handle all possible permission results
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else if (
        granted === PermissionsAndroid.RESULTS.DENIED ||
        granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
      ) {
        return false;
      } else {
        // Handle any other unexpected result
        console.warn('Unexpected camera permission result:', granted);
        return false;
      }
    } catch (err) {
      // Handle errors from permission request itself
      console.error('Error requesting camera permission:', err);
      return false;
    }
  } else {
    // iOS permission handling
    try {
      const permission = await check(PERMISSIONS.IOS.CAMERA);
      
      if (permission === RESULTS.GRANTED) {
        return true;
      } else if (permission === RESULTS.DENIED) {
        try {
          const requestResult = await request(PERMISSIONS.IOS.CAMERA);
          return requestResult === RESULTS.GRANTED;
        } catch (requestError) {
          console.error('Error requesting iOS camera permission:', requestError);
          return false;
        }
      } else if (permission === RESULTS.BLOCKED || permission === RESULTS.UNAVAILABLE) {
        return false;
      }
      return false;
    } catch (err) {
      console.error('iOS Camera permission error:', err);
      return false;
    }
  }
};
  // const requestCameraPermission = async () => {
  //   if (Platform.OS === 'android') {
  //     try {
  //       const granted = await PermissionsAndroid.request(
  //         PermissionsAndroid.PERMISSIONS.CAMERA,
  //         {
  //           title: t('Camera Permission'),
  //           message: t('App needs access to your camera'),
  //           buttonNeutral: t('Ask Me Later'),
  //           buttonNegative: t('Cancel'),
  //           buttonPositive: t('OK'),
  //         },
  //       );
  //       return granted === PermissionsAndroid.RESULTS.GRANTED;
  //     } catch (err) {
  //       console.warn(err);
  //       return false;
  //     }
  //   }
  //   return true;
  // };

  // Gallery permission not needed - using Android Photo Picker which doesn't require permissions
  const enableLocationAlert = () => {
      Alert.alert(
        'Info',
        'Enable Camera',
        [
          {
            text: 'Yes',
            onPress: () => {
              Linking.openSettings();
            },
          },
          { text: 'No', onPress: () => { } },
        ],
        { cancelable: false },
      );
    };
    const showCustomPermissionAlert = () => {
      Alert.alert(
        t('Camera Permission Required'),
        t('Please allow camera access in your settings to continue.'),
        [
          {
            text: t('Cancel'),
            style: 'cancel',
          },
          {
            text: t('Open Settings'),
            onPress: () => Linking.openSettings(),
          },
        ],
        { cancelable: true }
      );
    };
 const openCamera = async () => {
    try {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        showCustomPermissionAlert();
        return;
      }

      // Double-check permission on Android before launching camera
      if (Platform.OS === 'android') {
        try {
          const checkResult = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.CAMERA,
          );
          if (!checkResult) {
            showCustomPermissionAlert();
            return;
          }
        } catch (checkError) {
          console.error('Error checking camera permission:', checkError);
          showCustomPermissionAlert();
          return;
        }
      }

      const options: CameraOptions = {
        mediaType: 'photo',
        quality: 1,
        includeBase64: false,
        saveToPhotos: true,
      };
      

      launchCamera(options, (response: ImagePickerResponse) => {
        try {
          if (response.didCancel) return;
          if (response.errorCode) {
            // Handle permission denied error specifically
            if (response.errorCode === 'permission' || response.errorMessage?.toLowerCase().includes('permission')) {
              showCustomPermissionAlert();
            } else {
              Alert.alert(t('Camera Error'), response.errorMessage || t('Unknown error'));
            }
          } else if (response.assets && response.assets.length > 0) {
            setTempSelectedImage(response.assets[0].uri);
            setSelectedImage(response.assets[0].uri);
            setShowUpdateButton(true);
          }
        } catch (error) {
          console.error('Error handling camera response:', error);
        }
      });
    } catch (error) {
      console.error('Error opening camera:', error);
      showCustomPermissionAlert();
    }
  };
  const openGallery = async () => {
    // Unified solution: Works on ALL Android versions (5-15) without storage permissions
    // - Android 13+: Uses system Photo Picker (no permission needed)
    // - Android 12 and below: Uses ACTION_GET_CONTENT intent (no permission needed)
    // This is 100% Google Play Store compliant
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 1,
      selectionLimit: 1,
      includeBase64: false,
      presentationStyle: 'fullScreen', // Works on all Android versions
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert(t('Gallery Error'), response.errorMessage || t('Unknown error'));
      } else if (response.assets && response.assets.length > 0) { 
        setTempSelectedImage(response.assets[0].uri);
        setSelectedImage(response.assets[0].uri);
        setShowUpdateButton(true);
        setImagePickerModalVisible(false);
      }
    });
  };
  // const openImagePicker = async type => {
  //   let hasPermission = true;
  //   // if (type === 'gallery') {
  //   //   hasPermission = await requestGalleryPermission();
  //   // } else
  //    if (type === 'camera') {
  //     hasPermission = await requestCameraPermission();
  //   }
  //   if (!hasPermission) {
  //     enableLocationAlert()
  //       // Alert.alert(
  //       //   t('Permission Denied'),
  //       //   t('You need to grant permission to access the camera/gallery.')
  //       // );
  //     return;
  //   }
  //   const options = {
  //     mediaType: 'photo',
  //     includeBase64: false,
  //     maxHeight: 2000,
  //     maxWidth: 2000,
  //   };
  //   if (type === 'gallery') {
  //     launchImageLibrary(options, response => {
  //       if (response.didCancel) {
  //       } else if (response.error) {
  //       } else if (response.assets && response.assets[0].uri) {
  //         const imageUri = response.assets[0].uri;
  //         setTempSelectedImage(imageUri);
  //         showModal(
  //           t('Confirm Upload'),
  //           t('Are you sure you want to upload this image?'),
  //           () => {
  //             setSelectedImage(imageUri);
  //             setShowUpdateButton(true);
  //           },
  //         );
  //       }
  //     });
  //   } else if (type === 'camera') {
  //     launchCamera(options, response => {
  //       if (response.didCancel) {
  //       } else if (response.error) {
  //       } else if (response.assets && response.assets[0].uri) {
  //         const imageUri = response.assets[0].uri;
  //         setTempSelectedImage(imageUri);
  //         showModal(
  //           t('Confirm Upload'),
  //           t('Are you sure you want to upload this image?'),
  //           () => {
  //             setSelectedImage(imageUri);
  //             setShowUpdateButton(true);
  //           },
  //         );
  //       }
  //     });
  //   }
  // };

  const handleDeleteImage = async () => {
    showModal(
      t('Confirm Deletion'),
      t('Are you sure you want to delete your profile image?'),
      () => {
        setSelectedImage(null);
        setTempSelectedImage([]);
        setShowUpdateButton(true);
      },
    );
  };
  const handleEdit = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setShowUpdateButton(true);
    } else {
      setShowUpdateButton(false);
      // Clear errors when canceling edit mode
      setErrors({
        First_Name: '',
        Mobile_No: '',
        Email_Id: '',
      });
    }
  };
  const handleUpdateProfile = async () => {
    const {isValid, errors} = validateFields();
    setErrors(errors);
    if (!isValid) {
      return;
    }
    setIsUpdating(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('UserName', username || '');
      formDataToSend.append('First_Name', formData.First_Name);
      formDataToSend.append('Mobile_No', formData.Mobile_No);
      formDataToSend.append('Email_Id', formData.Email_Id);
      formDataToSend.append('Dob', formData.Dob);

      if (selectedImage) {
        const imageUriParts = selectedImage.split('.');
        const imageExtension = imageUriParts[imageUriParts.length - 1];
        formDataToSend.append('User_Profile_Picture', {
          uri: selectedImage,
          type: `image/${imageExtension}`,
          name: `profile_picture.${imageExtension}`,
        });
        formDataToSend.append('Picture_Extension', imageExtension);
        formDataToSend.append('IsRemove_Profile_Picture', 'false');
      } else {
        formDataToSend.append('IsRemove_Profile_Picture', 'true');
      }
      const response = await userUpdateProfileAPIReq(formDataToSend).unwrap();
      if (response?.SuccessFlag === 'true') {
        const updatedDetails = {
          ...userData,
          First_Name: formData.First_Name,
          User_Mobile_No: formData.Mobile_No,
          User_Email_Id: formData.Email_Id,
          User_DOB: formData.Dob,
          User_Image_URL: selectedImage || '',
        };
        setUserData(updatedDetails);
        await AsyncStorage.setItem(
          'userDetails',
          JSON.stringify(updatedDetails),
        );
        showToast('success', t('Profile updated successfully!'));
        // Alert.('Success', 'Profile updated successfully!');
        setIsEditing(false);
        setShowUpdateButton(false);
        // Clear errors after successful update
        setErrors({
          First_Name: '',
          Mobile_No: '',
          Email_Id: '',
        });
        updateProfileImage(selectedImage);
      } else {
        showToast(
          'error',
          response?.Message || t('Failed to update profile.'),
        );
      }
    } catch (error) {
      console.error('Update Profile API error:', error);
      showToast(
        'error',
        t('Something went wrong while updating your profile.'),
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = dateString => {
    if (!dateString) return '-';
    const parts = dateString.includes('/')
      ? dateString.split('/')
      : dateString.split('-');
    if (parts.length !== 3) return dateString;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  const formatDateForPicker = dateString => {
    if (!dateString) return moment().format('YYYY-MM-DD');
    const date = moment(dateString, ['DD/MM/YYYY', 'YYYY-MM-DD']);
    if (date.isValid()) {
      return date.format('YYYY-MM-DD');
    }
    return moment().format('YYYY-MM-DD');
  };

  const handleDateSelect = (selectedDate: string) => {
    const formattedDate = selectedDate?.split('/').reverse().join('/');
    setFormData(prev => ({
      ...prev,
      Dob: formattedDate,
    }));
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );
  }

  const displayImageUri = userData?.User_Image_URL;

  console.log(formData, 'userData');

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -500}
        style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            // RTL (Arabic): extra scroll inset so Update / last rows clear tab bar + center FAB on tight layouts
            I18nManager.isRTL && {
              paddingBottom: tabBarHeight + 28,
            },
          ]}
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.headerContainer}>
            <Header screenName="Profile" />
          </View>

          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.imageContainer}>
              <ImageBackground
                source={IMAGES.RoundGradient}
                style={styles.gradientBorder}>
                <TouchableOpacity
                  onPress={() => setImagePickerModalVisible(true)}>
                  {loading && (
                    <ActivityIndicator
                      size="small"
                      color="#999"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        marginTop: -10,
                        marginLeft: -10,
                        zIndex: 1,
                      }}
                    />
                  )}
                  <Image
                    source={
                      displayImageUri
                        ? {uri: displayImageUri}
                        : IMAGES.ProfileImage
                    }
                    style={styles.profileImage}
                    onLoadEnd={() => setLoading(false)}
                    onError={() => setLoading(false)}
                  />
                </TouchableOpacity>
              </ImageBackground>
              <TouchableOpacity
                style={styles.editIconContainer}
                onPress={() => handleEdit()}>
                <Image source={IMAGES.Pen} style={styles.editIcon} />
              </TouchableOpacity>
            </View>
            <Text 
              style={styles.name}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {getDisplayName(userData?.First_Name, t)}
            </Text>
          </View>

          {/* Editable Text Fields */}
          <View style={styles.editContainer}>
            {/* First Name */}
            <View style={styles.inputRow}>
              <Image source={IMAGES.User} style={styles.inputIcon} />
              <TextInput
                // style={styles.input}

                style={[styles.input, errors.First_Name && styles.inputError, {
                  marginRight:
                    I18nManager.isRTL && !(formData.First_Name ?? '').trim()
                      ? wp('58%')
                      : 0,
                 
                  textAlign: I18nManager.isRTL
                      ? 'right'
                      : 'left',
                },]}
                placeholder={t('First Name')}
                placeholderTextColor="#999999"
                value={formData.First_Name}
                // onChangeText={text =>setFormData({...formData, First_Name: text})}
                onChangeText={text => {
                  setFormData({...formData, First_Name: text});
                  if (errors.First_Name) {
                    setErrors({...errors, First_Name: ''});
                  }
                }}
                editable={isEditing}
              />
            </View>
            {errors.First_Name ? (
              <Text style={styles.errorText}>{errors.First_Name}</Text>
            ) : null}

            {/* Mobile No */}
            <View style={styles.inputRow}>
              <Image source={IMAGES.Phone} style={styles.inputIcon} />
              <TextInput
                // style={styles.input}
                style={[styles.input, errors.Mobile_No && styles.inputError, {
                  marginRight:
                    I18nManager.isRTL && !(formData.Mobile_No ?? '').trim()
                      ? wp('57%')
                      : 0,
                  textAlign:I18nManager.isRTL
                      ? 'right'
                      : 'left',
                }]}
                placeholder={t('Mobile number')}
                placeholderTextColor="#999999"
                value={formData.Mobile_No}
                maxLength={10}
                // onChangeText={text =>setFormData({...formData, Mobile_No: text})}
                onChangeText={text => {
                  const normalized = text
                    // Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩)
                    .replace(/[٠-٩]/g, d =>
                      String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
                    )
                    // Eastern Arabic/Persian digits (۰۱۲۳۴۵۶۷۸۹)
                    .replace(/[۰-۹]/g, d =>
                      String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),
                    );
                  const digitsOnly = normalized.replace(/[^0-9]/g, '');
                  setFormData((prv) => ({...prv, Mobile_No: digitsOnly}));
                  if (errors.Mobile_No) {
                    setErrors({...errors, Mobile_No: ''});
                  }
                }}
                editable={isEditing}
                keyboardType="phone-pad"
              />
            </View>
            {errors.Mobile_No ? (
              <Text style={styles.errorText}>{errors.Mobile_No}</Text>
            ) : null}

            {/* Email Id */}
            <View style={styles.inputRow}>
              <Image source={IMAGES.Envelope} style={styles.inputIcon} />
              <TextInput
                // style={styles.input}
                style={[
                  styles.input,
                  errors.Email_Id && styles.inputError,
                  {
                    // Force LTR rendering so email stays readable in RTL (Arabic) UI
                    writingDirection: 'ltr',
                    marginRight:
                      I18nManager.isRTL && !(formData.Email_Id ?? '').trim()
                        ? wp('45%')
                        : 0,
                    textAlign:I18nManager.isRTL
                        ? 'right'
                        : 'left',
                  },
                ]}
                placeholder={t('Email Id')}
                placeholderTextColor="#999999"
                value={formData.Email_Id}
                // onChangeText={text =>setFormData({...formData, Email_Id: text})}
                onChangeText={text => {
                  // setFormData({...formData, Email_Id: text});
                  setFormData((prv)=>({...prv,Email_Id: text}))
                  if (errors.Email_Id) {
                    setErrors({...errors, Email_Id: ''});
                  }
                }}
                editable={isEditing}
                keyboardType="email-address"
              />
            </View>
            {errors.Email_Id ? (
              <Text style={styles.errorText}>{errors.Email_Id}</Text>
            ) : null}

            {/* DOB */}
            <TouchableOpacity
              disabled={!isEditing}
              onPress={() => isEditing && setCalendarVisible(true)}>
              <View
                style={[styles.inputRow, {justifyContent: 'space-between'}]}>
                <View
                  style={{flexDirection: 'row', alignItems: 'center',justifyContent: 'space-between', flex: 1}}>
                  <Image source={IMAGES.Calender} style={styles.inputIcon} />
                  <Text style={styles.input}>
                    {formData.Dob ? formatDate(formData.Dob) : t('Date of Birth')}
                  </Text>
                </View>
                {/* {isEditing && (
                  <Text style={{color: 'blue', marginRight: 10}}>
                    {t('Select')}
                  </Text>
                )} */}
              </View>
            </TouchableOpacity>

            {/* <View style={styles.inputSettingPassword}>
              <TouchableOpacity
                style={styles.settingsRow}
                onPress={() => navigation.navigate('ChangePassword')}>
                <Image source={IMAGES.Lock} style={styles.inputIcon} />
                <Text style={styles.input}>{t('Change Password')}</Text>
              </TouchableOpacity>
            </View> */}


            {/* Settings Option */}
            {/* <View style={styles.inputSetting}>
              <TouchableOpacity
                style={styles.settingsRow}
                onPress={() => (navigation as { navigate: (name: string, params?: object) => void }).navigate('SettingsData')}>
              <View style={[styles.inputRow, {justifyContent: 'space-between'}]}>

                <Image source={IMAGES.Settings} style={styles.inputIcon} />
                <Text style={styles.input}>{t('Settings')}</Text>
                  </View>
              </TouchableOpacity>
            </View> */}

            <TouchableOpacity
              //disabled={!isEditing}
              onPress={() => (navigation as { navigate: (name: string, params?: object) => void }).navigate('SettingsData')}>
              <View
                style={[styles.inputRow, {justifyContent: 'space-between'}]}>
                <View
                  style={{flexDirection: 'row', alignItems: 'center',justifyContent: 'space-between', flex: 1}}>
                     <Image source={IMAGES.Settings} style={styles.inputIcon} />
                     <Text style={styles.input}>{t('Settings')}</Text>
                </View>
                {/* {isEditing && (
                  <Text style={{color: 'blue', marginRight: 10}}>
                    {t('Select')}
                  </Text>
                )} */}
              </View>
            </TouchableOpacity>


            {/* <View style={styles.inputSetting}>
              <TouchableOpacity
                style={styles.settingsRow}
               >
                <Image source={IMAGES.LanguageIcon} style={styles.inputIcon} resizeMode="contain" />
                <Text style={styles.input}>{t('Language')}</Text>
              </TouchableOpacity>
            </View> */}

            {/* Language toggle */}
            {/* <View style={styles.languageSection}> */}
              {/* <Text style={styles.input}>{t('Language')}</Text> */}
              
              {/* <View style={styles.toggleContainer}>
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
                      {t('English')}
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
                      {t('Arabic')}
                    </Text>
                  </TouchableOpacity>
                </LinearGradient>
                </View>
                
              </View>
            </View> */}

            <CustomDatePicker
              dob={formData.Dob}
              setDob={handleDateSelect}
              visible={isCalendarVisible}
              setVisible={setCalendarVisible}
              isDateInverted
            />
          </View>
          {/* Update Button */}
          {showUpdateButton && (
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateProfile}
              disabled={isUpdating}>
              <LinearGradient
                colors={THEME.BUTTON_GRADIENT_COLORS}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.updateButtonGradient}>
                <Text style={styles.updateButtonText}>
                  {isUpdating ? `${t('Updating')}...` : t('Update')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Custom Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <Text style={styles.modalText}>{modalMessage}</Text>
              <View style={{flexDirection: 'row', gap: 10}}>
                <ConfirmGradientButton
                  title={t('Cancel')}
                  onPress={() => setModalVisible(false)}
                  style={styles.modalButton}
                  noGradient={false}
                />
                <ConfirmGradientButton
                  title={t('Confirm')}
                  onPress={() => {
                    setModalVisible(false);
                        if (modalAction) {
                          modalAction(); // ← Ensure this gets executed
                        }
                  }}
                  style={styles.modalButton}
                  noGradient={true}
                />
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          transparent
          visible={imagePickerModalVisible}
          animationType="slide"
          onRequestClose={() => setImagePickerModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.sheet}>
              {/* Header */}
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{t('Profile Photo')}</Text>
                <LinearGradient
                  colors={THEME.BUTTON_GRADIENT_COLORS}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.gradientLine}
                />
              </View>

              {/* Camera Option */}
              <TouchableOpacity
                onPress={() => {
                  // openImagePicker('camera');

                  setImagePickerModalVisible(false);
                  openCamera()
                }}
                style={styles.option}>
                <Image
                  style={styles.profileModalIcon}
                  source={IMAGES.Gallery2}
                />
                <Text style={styles.profileModalText}>{t('Camera')}</Text>
              </TouchableOpacity>

              {/* Gallery Option */}
              <TouchableOpacity
                onPress={() => {
                  // openImagePicker('gallery');
                  openGallery()
                }}
                style={styles.option}>
                <Image
                  style={styles.profileModalIcon}
                  source={IMAGES.Gallery1}
                />
                <Text style={styles.profileModalText}>{t('Gallery')}</Text>
              </TouchableOpacity>

              {/* Remove Photo Option (with confirmation) */}
              <TouchableOpacity
                onPress={() => {
                  setImagePickerModalVisible(false);
                  showModal(
                    t('Remove Profile Photo'),
                    t('Are you sure you want to remove your profile photo?'),
                    () => {
                      setSelectedImage(null);
                      setTempSelectedImage([]);
                      setShowUpdateButton(true);
                    },
                  );
                }}
                style={styles.option}>
                <Image
                  style={styles.profileModalIcon}
                  source={IMAGES.Gallery3}
                />
                <Text style={styles.profileModalText}>{t('Remove Photo')}</Text>
              </TouchableOpacity>

              {/* Cancel Option */}
              <TouchableOpacity
                onPress={() => setImagePickerModalVisible(false)}
                style={styles.option}>
                <Image
                  style={styles.profileModalIcon}
                  source={IMAGES.Gallery3}
                />
                <Text style={styles.profileModalText}>{t('Cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  sheet: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetHeader: {
    paddingBottom: 5,
  },
  sheetTitle: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#0071a',
    fontWeight: '500',
  },
  gradientLine: {
    height: 2,
    width: '100%',
    marginTop: 8,
    borderRadius: 1,
  },
  inputError: {
    borderBottomColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginLeft: 40,
    marginTop: -10,
    marginBottom: 10,
  },

  option: {
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  container: {
    flex: 1,
    paddingHorizontal: width * 0.05,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.02,
    marginBottom: height * 0.02,
    //rlpaddingHorizontal: 8,
  },
  header: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
  },
  profileHeader: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientBorder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    position: 'relative',
    width: 100,
    height: 100,
    marginBottom: 10,
    resizeMode: 'contain',
  },
  profileImage: {
    width: 100,
    height: 100,
    resizeMode: 'cover',
    borderRadius: 100,
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: 20,
    padding: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  editIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
  },
  deleteIconContainer: {
    position: 'absolute',
    // bottom: 0,
    // left: 80,
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: 20,
    padding: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  deleteIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
  },
  name: {
    fontSize: 22,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#00071A',
    marginTop: 8,
    maxWidth: width * 0.9,
    textAlign: 'center',
  },
  editContainer: {
    marginTop: 30,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E4E6EF',
    borderBottomWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
    height: 45,
    maxWidth: '100%',
    overflow: 'hidden',
  },
   inputSettingPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E4E6EF',
    borderBottomWidth: 1,
       paddingHorizontal: 10,
       marginBottom: 15,
       paddingBottom: 15
    
  },
  inputSetting: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  languageSection: {
    //backgroundColor: 'red',
    paddingHorizontal: 10,
    marginTop: 10,
    marginBottom: 15,
  },
  toggleSegmentWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    // width: '100%',
  },
  toggleContainer: {

    marginTop: 10,
    borderRadius: 10,
    overflow: 'hidden',
    width: '60%',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    padding: 2,
  
  },
  toggleGradient: {
    flexDirection: 'row',
    borderRadius: 10,
    minHeight: 35,
    minWidth: '50%',
  
  },
  toggleSegment: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  toggleSegmentSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  toggleSegmentText: {
    fontSize: wp('3.8%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  toggleSegmentTextSelected: {
    
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
  },
  inputIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
    marginRight: 10,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    color: '#00071A',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textAlign: 'left',
    flexShrink: 1,
  },
  updateButton: {
    marginHorizontal: 20,
    marginTop: 50,
  },
  updateButtonGradient: {
    // paddingVertical: 15,
    borderRadius: 100,
    width: wp('80%'),
    height: wp('11%'),
    justifyContent: 'center',
  },
  updateButtonText: {
    textAlign: 'center',
    color: 'white',
    fontSize: wp('4.5%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  settingsText: {
    fontSize: 16,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  centeredView: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalView: {
    backgroundColor: COLOR.WHITE_COLOR,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    marginBottom: 10,
    color: '#00071A',
  },
  modalText: {
    fontSize: FONT_SIZE.SM,
    textAlign: 'center',
    marginBottom: 20,
    color: '#00071A',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    width: '40%',
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: '#ccc',
  },
  modalButton: {
    // backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    // paddingHorizontal: 30,
    // paddingVertical: 10,
    width: wp('20%'),
    height: wp('8%'),
    borderRadius: wp('100%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonConfirm: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  profileModalText: {
    color: '#3F4254',
    fontSize: wp('3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight: '500',
  },
  profileModalIcon: {
    marginRight: 10,
    resizeMode: 'contain',
    width: 18,
    height: 18,
  },
});

export default ProfileScreen;
