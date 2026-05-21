

import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
  ScrollView,
  Linking,
} from 'react-native';
import {
  Asset,
  CameraOptions,
  ImageLibraryOptions,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import {IMAGES} from '../../utils/SharedImages';
import {COLOR, FONT_FAMILY, THEME} from '../../utils/Constants';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  copyImageToDocument,
  copyImageToTemp,
  deleteDocumentImage,
  deleteTempImage,
  getAllSavedImages,
} from '../../utils/fileHelper';
import {useCart} from '../../context/CartContext';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

const UploadComponent = () => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {removePrescriptions, addPrescriptions} = useCart();
  const [selectedImages, setSelectedImages] = useState<Asset[]>([]);

  useFocusEffect(
  useCallback(() => {
    getAllPrescription();
    return () => setSelectedImages([]); // Clear on blur
  }, [])
);
  const getAllPrescription = async () => {
    const allPrescription = await getAllSavedImages();
    console.log(allPrescription,'allPrescription');
    
    setSelectedImages(allPrescription);
  };
  console.log(selectedImages.length,'selectedImages.length');
  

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

  const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: t('Camera Permission'),
          message: t('This app requires access to your camera to take photos.'),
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

  const handleImageSelect = async (image: Asset) => {
    if (selectedImages.length >= 2) {
      Alert.alert(t('Limit Reached'), t('You can only upload up to 2 images.'));
      return;
    }

    try {
      const copied = await copyImageToDocument(image);
      addPrescriptions(copied);
      setSelectedImages(prev => [...prev, copied]);
      // ❗ Re-fetch from saved storage to ensure URI is accurate
    const allPrescription = await getAllSavedImages();
    setSelectedImages(allPrescription);
    } catch (err) {
      console.error('Failed to copy image:', err);
    }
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
              Alert.alert(t('Camera Error'), t(`${response.errorMessage}`) || t('Unknown error'));
            }
          } else if (response.assets && response.assets.length > 0) {
            handleImageSelect(response.assets[0]);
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
        Alert.alert(t('Gallery Error'), t(`${response.errorMessage}`) || t('Unknown error'));
      } else if (response.assets && response.assets.length > 0) {
        handleImageSelect(response.assets[0]);
      }
    });
  };

  const removeImage = (index: number, image) => {
    deleteDocumentImage(image);
    removePrescriptions(index);
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const getAllImages = async () => {
    const allImages = await getAllSavedImages();
    console.log(allImages, 'Copied image to:allImages');
  };
  return (
    <View >
      <LinearGradient
      colors={THEME.BUTTON_GRADIENT_COLORS}
      start={{x: 0, y: 0}}
      end={{x: 0, y: 1}}
      style={styles?.gradientStyle}
    >
      <View style={styles.contentContainer}>
      <View style={styles.header}>
              <Image source={IMAGES.Ix_ai} resizeMode="contain" style={{width: 25, height: 25}}/>
              <Text style={styles.title}>{t('Have a prescription?')}</Text>
            </View>

            <Text style={styles.subtitle}>
              {t('Upload and let the AI pick tests for you automatically.')}
            </Text>
            {selectedImages.length <= 0 ?(
              <View style={styles.overAlluploadArea}>
                <View style={styles.uploadArea}>
                  <Image
                    source={IMAGES.Upload}
                    resizeMode="contain"
                    style={styles.imageIcon}
                  />
                </View>
              </View>
            ):(
            <View style={styles.imagePreviewContainer}>
              {selectedImages.map((img, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <Image source={{uri: img.uri}} style={styles.previewImage} />
                  <TouchableOpacity
                    style={styles.removeIcon}
                    onPress={() => removeImage(index, img)}>
                    <Text style={styles.removeIconText}>❌</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>)}
            {selectedImages.length < 2 && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.buttonBase,{borderWidth: 1,}]}
                  onPress={openCamera}>
                  <Text style={styles.outlineButtonText}>
                    {t('Open camera')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.buttonBase}
                  onPress={openGallery}>
                  <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.gradientButton}>
                    <Text style={styles.gradientButtonText}>
                      {t('Upload now')}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
            <View style={[
              styles.packageHeader,
            ]}>
            <Text style={styles.footnote}>
              {t('* AI will suggest tests based on your document')}
            </Text>
            </View>
      </View>
      </LinearGradient>
    </View>
  );
};
export default UploadComponent;

const styles = StyleSheet.create({
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  gradientBorder: {
    padding: 2,
    borderRadius: 20,
  },
  container: {
  width:wp('88%'),
  height:wp('88%'),
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: wp('5%'),
    color: '#00071a',
    marginLeft: 8,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  subtitle: {
    marginTop: 8,
    color: '#3f4254',
    fontSize: wp('4%'),
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  overAlluploadArea: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadArea: {
    marginVertical: 24,
    height: 100,
    width: 100,
    backgroundColor: '#EFF2F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIcon: {
    width: 38,
    height: 34,
    resizeMode: 'contain',
    tintColor: '#82869D',
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
    flexWrap: 'wrap',
  },
  imageWrapper: {
    position: 'relative',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeIcon: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 2,
    elevation: 2,
  },
  removeIconText: {
    fontSize: wp('3%'),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  buttonBase: {
    flex: 1,
    height: 40,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    // borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  outlineButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '600',
    lineHeight: 18,
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  gradientButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  gradientButtonText: {
    color: COLOR.WHITE_COLOR,
    lineHeight: 18,
    fontWeight: '600',
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  footnote: {
    marginTop: 16,
    fontSize: wp('2.5%'),
    color: '#7E8299',
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  addToLabButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingVertical: 14,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  addToLabButtonText: {
    color: '#fff',
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  contentContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
  },
  gradientStyle: {
    padding: 2,
    borderRadius: 10,
    marginHorizontal: 10,
     marginTop: 10,
  },
});
