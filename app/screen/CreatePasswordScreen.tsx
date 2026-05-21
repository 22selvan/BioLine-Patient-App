// import React, {useEffect, useState} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Dimensions,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   Alert,
//   BackHandler,
// } from 'react-native';
// import {useFocusEffect, useNavigation} from '@react-navigation/native';
// import {IMAGES} from '../utils/SharedImages';
// import InputField from '../components/Common/InputField';
// import GradientButton from '../components/Common/GradientButton';
// import LogoHeader from '../components/Common/LogoHeader';
// import MaskBackground from '../components/Common/MaskBackground';
// import {FONT_FAMILY, COLOR} from '../utils/Constants';
// import Footer from '../components/Common/Footer';
// import {usePasswordMutation} from '../redux/service/CreatePassword';
// import {showToast} from '../utils/toastService';
// import {useTranslation} from 'react-i18next';
// import {useLanguage} from '../context/LanguageContext';
// import {useSelector} from 'react-redux';

// const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

// const CreatePasswordScreen = ({route}) => {
//   const {language} = useLanguage();
//   const {t, i18n} = useTranslation();
//   // const verifiedNo = route?.params;
//   const [verifiedNo, setVerifiedNo] = useState(null);
//   const navigation = useNavigation();
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [showPolicy, setShowPolicy] = useState(false);
//   const [confirmPasswordError, setConfirmPasswordError] = useState('');

//   const [phoneNumber, setPhoneNumber] = useState(null);
//   const [otp, setOtp] = useState(null);


//   useEffect(() => {
//     const number = route?.params?.phoneNumber;
//     const code = route?.params?.otp;

//     if (number && code) {
//       setPhoneNumber(number);
//       setOtp(code);

//     } else {
//       // fallback: show error or navigate back
//       console.warn('Missing params');
//     }
//   }, [route?.params]);

//   console.log(password,confirmPassword,phoneNumber,otp,"confirmPassword");


//   const [Creat_password] = usePasswordMutation();
//   const [validation, setValidation] = useState({
//     isNotEmpty: false,
//     hasMinLength: false,
//     hasUpperCase: false,
//     hasLowerCase: false,
//     hasNumber: false,
//     hasSpecialChar: false,
//   });



//   useEffect(() => {
//     const isNotEmpty = password.length > 0;
//     const hasMinLength = password.length >= 10;
//     const hasUpperCase = /[A-Z]/.test(password);
//     const hasLowerCase = /[a-z]/.test(password);
//     const hasNumber = /[0-9]/.test(password);
//     const hasSpecialChar = /[!@#$%^*()_+={};:/?]/g.test(password);

//     setValidation({
//       isNotEmpty,
//       hasMinLength,
//       hasUpperCase,
//       hasLowerCase,
//       hasNumber,
//       hasSpecialChar,
//     });
//   }, [password]);

//   useFocusEffect(
//     React.useCallback(() => {
//       const backAction = () => {
//         return true;
//       };

//       const backHandler = BackHandler.addEventListener(
//         'hardwareBackPress',
//         backAction,
//       );

//       return () => backHandler.remove();
//     }, []),
//   );

//   const isValidPassword = Object.values(validation).every(Boolean);

//   const handleSignIn = async () => {
//     if (!isValidPassword) {
//       showToast('error', t(`Please follow all password rules`));
//       return;
//     }

//     if (password !== confirmPassword) {
//       showToast('error', t(`Confirm password does not match`));
//       return;
//     }

//     try {
//       const response = await Creat_password({
//         UserName: phoneNumber,
//         Otp_Code: otp,
//         password: password,
//       }).unwrap();

//       if (response?.error) {
//         showToast(
//           'error',
//           response.error.data?.message || t('Something went wrong'),
//         );
//         return;
//       }
//       showToast('success', t('Password created successfully'));
//       if (response.Message[0]?.Branch_Name === '') {
//         console.log('Not Working', response.Message[0]?.Branch_Name);
//         navigation.navigate('ManageBranch', {
//           UserName: verifiedNo?.phoneNumber,
//           isNewUser: true,
//         });
//       } else {
//         console.log('Not Working', response.Message[0]?.Branch_Name);
//         navigation.navigate('Login');
//       }
//     } catch (err) {
//       console.log('Unexpected error:', err);
//       showToast('error', t(`Network error occurred`));
//     }
//   };
//   const PasswordPolicy = useSelector(
//     (state: any) => state.appsettings.appSettings[0].Password_Policy_Message,
//   );
//   const validations = [
//     validation.isNotEmpty,
//     validation.hasMinLength,
//     validation.hasUpperCase,
//     validation.hasLowerCase,
//     validation.hasNumber,
//     validation.hasSpecialChar,
//   ];

//   const renderValidationRule = (isValid, label) => (
//     <View
//       style={{flexDirection: 'row', alignItems: 'center', marginVertical: 3}}>
//       <Text style={{color: isValid ? 'green' : 'red', marginRight: 5}}>
//         {isValid ? '✅' : '❌'}
//       </Text>
//       <Text style={{color: isValid ? 'green' : 'red'}}>{label}</Text>
//     </View>
//   );

//   return (
//     <KeyboardAvoidingView
//       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       style={styles.keyboardAvoidingView}>
//       <ScrollView contentContainerStyle={styles.scrollViewContent}>
//         <View style={styles.container}>
//           <MaskBackground />
//           <View style={styles.contentContainer}>
//             <LogoHeader />
//             <Text style={styles.title}>{t('Create Password')}</Text>
//             <Text style={styles.subtitle}>
//               {t('Secure your account with a strong password')}
//             </Text>

//             <View style={styles.inputContainer}>
//               <InputField
//                 icon={IMAGES.Lock}
//                 placeholder={t('Enter password')}
//                 value={password}
//                 onChangeText={setPassword}
//                 secureTextEntry={!showPassword}
//                 showPassword={showPassword}
//                 setShowPassword={setShowPassword}
//                 selectedLanguage={language}
//                 maxLength={30}
//               />
//               <InputField
//                 icon={IMAGES.Lock}
//                 placeholder={t('Confirm password')}
//                 value={confirmPassword}
//                 onChangeText={text => {
//                   setConfirmPassword(text);
//                   if (text !== password) {
//                     setConfirmPasswordError('Passwords do not match');
//                   } else {
//                     setConfirmPasswordError('');
//                   }
//                 }}
//                 secureTextEntry={!showConfirmPassword}
//                 showPassword={showConfirmPassword}
//                 setShowPassword={setShowConfirmPassword}
//                 selectedLanguage={language}
//                 maxLength={30}
//               />

//               {/* Toggle Password Policy */}
//               <TouchableOpacity
//                 onPress={() => setShowPolicy(prev => !prev)}
//                 style={{
//                   alignSelf: 'flex-start',
//                   marginLeft: 15,
//                   flexDirection: 'row',
//                   gap: 10,
//                 }}>
//                 <Text
//                   style={{
//                     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//                     color: COLOR.PRIMARY_BUTTON_COLOR,
//                     marginBottom: 10,
//                   }}>
//                   Password Policy
//                 </Text>
//                     <Image
//                       source={IMAGES.AboutUs}
//                       style={{width: 20, height: 20,tintColor:"#1E3989"}}
//                     />
//               </TouchableOpacity>

//               {/* Password Policy */}
//               {showPolicy && (
//                 <View
//                   style={{
//                     backgroundColor: '#f9f9f9',
//                     padding: 15,
//                     borderRadius: 8,
//                     borderWidth: 1,
//                     borderColor: '#ddd',
//                     maxHeight:screenHeight*10,
//                     width:screenWidth*.8,
//                   }}>
//                   {PasswordPolicy.map((msg: any, index: number) => (
//                     <View
//                       key={index}
//                       style={{
//                         flexDirection: 'row',
//                         alignItems: 'center',
//                         marginBottom: 5,
//                       }}>
//                       <Text
//                         style={{
//                           color: validations[index] ? 'green' : 'red',
//                           marginRight: 5,
//                         }}>
//                         {validations[index] ? '✅' : '❌'}
//                       </Text>
//                       <Text
//                         style={{
//                           color: validations[index] ? 'green' : 'red',
//                           fontSize: 14,
//                         }}>
//                         {msg}
//                       </Text>
//                     </View>
//                   ))}
//                   {/* {renderValidationRule(
//                     validation.isNotEmpty,
//                     t('Should not be empty'),
//                   )}
//                   {renderValidationRule(
//                     validation.hasMinLength,
//                     t('Should contain minimum 10 characters'),
//                   )}
//                   {renderValidationRule(
//                     validation.hasUpperCase,
//                     t('Should contain at least one uppercase letter'),
//                   )}
//                   {renderValidationRule(
//                     validation.hasLowerCase,
//                     t('Should contain at least one lowercase letter'),
//                   )}
//                   {renderValidationRule(
//                     validation.hasNumber,
//                     t('Should contain at least one digit'),
//                   )} */}
//                 </View>
//               )}

//               <GradientButton onPress={handleSignIn} title={t('Sign In')} />
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//       <Footer />
//     </KeyboardAvoidingView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     alignItems: 'center',
//   },
//   keyboardAvoidingView: {
//     flex: 1,
//   },
//   scrollViewContent: {
//     flexGrow: 1,
//   },
//   contentContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     width: '100%',
//   },
//   backArrow: {
//     position: 'absolute',
//     top: screenHeight * 0.02,
//     left: screenWidth * 0.05,
//     zIndex: 1,
//   },
//   backArrowImage: {
//     width: screenWidth * 0.04,
//     height: screenWidth * 0.04,
//     tintColor: '#00071A',
//     resizeMode: 'contain',
//   },
//   title: {
//     fontSize: screenWidth * 0.06,
//     fontWeight: '600',
//     color: '#00071A',
//     fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
//   },
//   subtitle: {
//     marginBottom: screenHeight * 0.02,
//     fontSize: screenWidth * 0.04,
//     color: '#7E8299',
//     marginTop: screenHeight * 0.01,
//     fontWeight: '500',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },
//   inputContainer: {
//     marginBottom: screenHeight * 0.02,
//   },
// });

// export default CreatePasswordScreen;

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  BackHandler,
  Keyboard
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { IMAGES } from '../utils/SharedImages';
import InputField from '../components/Common/InputField';
import GradientButton from '../components/Common/GradientButton';
import LogoHeader from '../components/Common/LogoHeader';
import MaskBackground from '../components/Common/MaskBackground';
import { FONT_FAMILY, COLOR } from '../utils/Constants';
import Footer from '../components/Common/Footer';
import { usePasswordMutation } from '../redux/service/CreatePassword';
import { showToast } from '../utils/toastService';
import {useTranslation} from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { useSelector } from 'react-redux';
import { useAppSettings } from '../context/AppSettingContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const CreatePasswordScreen = ({ route }) => {
  const { language } = useLanguage();
  const { t, i18n } = useTranslation();
  // const verifiedNo = route?.params;
  const [verifiedNo, setVerifiedNo] = useState(null);
  const navigation = useNavigation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const { settings } = useAppSettings();
  console.log('====================================');
  console.log(settings, "settings");
  console.log('====================================');
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [otp, setOtp] = useState(null);
  const [forgotPassword, setForgotPassword] = useState(null);
  const [ keyboardVisible, setKeyboardVisible ] = useState(false);

  console.log(forgotPassword,route,"routeroute");
  
  useEffect(() => {
    const number = route?.params?.phoneNumber;
    const code = route?.params?.otp;
    const forgot = route?.params?.forgotPassword;

    if (number && code) {
      setPhoneNumber(number);
      setOtp(code);
      setForgotPassword(forgot)
    } else {
      // fallback: show error or navigate back
      console.warn('Missing params');
    }
  }, [route?.params]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  console.log(password, confirmPassword, phoneNumber, otp, "confirmPassword");


  const [Creat_password] = usePasswordMutation();
  const [validation, setValidation] = useState({
    isNotEmpty: false,
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });



  useEffect(() => {
    const isNotEmpty = password.length > 0;
    const hasMinLength = password.length >= 10;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^*()_+={};:/?]/g.test(password);

    setValidation({
      isNotEmpty,
      hasMinLength,
      hasUpperCase,
      hasLowerCase,
      hasNumber,
      hasSpecialChar,
    });
  }, [password]);

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );

  const isValidPassword = Object.values(validation).every(Boolean);

  //clear the branch for new user 
  const clearSelectedBranch = async () => {
    try {
      await AsyncStorage.removeItem('SelectedBranch');
      await AsyncStorage.removeItem('SelectedBranchLat');
      await AsyncStorage.removeItem('SelectedBranchLong');
    } catch (error) {
      console.error("Error clearing selected branch:", error);
    }
  };

  // Clear AsyncStorage before redirecting to Login (preserve language)
  const clearAsyncStorage = async () => {
    try {
      await AsyncStorage.multiRemove([
        'userDetails',
        'userSignUpDetails',
        'PtCode',
        'selectedUser',
        'UserType',
        'UserName',
        'FirmNo',
        'Branch_Name',
        'SelectedBranchLat',
        'SelectedBranchLong',
        'SelectedBranch',
        'User_Latitude',
        'User_Longitude',
        'Branch_Latitude',
      ]);
      // Note: APP_LANGUAGE is intentionally NOT cleared to preserve user's language preference
    } catch (error) {
      console.error("Error clearing AsyncStorage:", error);
    }
  };

  const handleSignIn = async () => {
    if (!isValidPassword) {
      showToast('error', t(`Please follow all password rules`));
      return;
    }

    if (password !== confirmPassword) {
      showToast('error', t(`Confirm password does not match`));
      return;
    }

    try {
      const response = await Creat_password({
        UserName: phoneNumber,
        Otp_Code: otp,
        password: password,
      }).unwrap();
      await AsyncStorage.setItem('userDetails', JSON.stringify(response?.Message?.[0]));
      console.log('====================================');
      console.log(response, "CreateBassword");
      console.log('====================================');

      if (response?.error) {
        showToast(
          'error',
          response.error.data?.message || t('Something went wrong'),
        );
        return;
      }
      //clear the branch for new user 
      await clearSelectedBranch();
            showToast(
        'success',
        t(
          forgotPassword === 'forgotPassword'
            ? t('Password updated successfully')
            : t('Password created successfully')
        )
      );
      if (response?.Message?.[0]?.Branch_Name === '') {
        console.log('Not Working',response, response?.Message?.[0]?.Branch_Name);
        navigation.navigate('ManageBranch', { UserName: verifiedNo?.phoneNumber, isNewUser: true, });
      } else {
        console.log('Not Working', response?.Message?.[0]?.Branch_Name);
        await clearAsyncStorage();
        navigation.navigate('Login');
      }
    } catch (err) {
      console.log('Unexpected error:', err);
      showToast('error', t((err as any)?.data?.Message?.[0]?.Message ?? 'Something went wrong'));
    }
  };
  const PasswordPolicy = settings?.Message?.[0]?.Password_Policy_Message
  const validations = [
    validation.isNotEmpty,
    validation.hasMinLength,
    validation.hasUpperCase,
    validation.hasLowerCase,
    validation.hasNumber,
    validation.hasSpecialChar,
  ];

  const renderValidationRule = (isValid, label) => (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 3 }}>
      <Text style={{ color: isValid ? 'green' : 'red', marginRight: 5 }}>
        {isValid ? '✅' : '❌'}
      </Text>
      <Text style={{ color: isValid ? 'green' : 'red' }}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} >
      <KeyboardAwareScrollView
            scrollEnabled={keyboardVisible}
            contentContainerStyle={styles.scrollViewContent}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={20}
            showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            <MaskBackground />
            <View style={styles.contentContainer}>
              <LogoHeader keyboardVisible />
              <Text style={styles.title}>{forgotPassword !== "forgotPassword" ? 
              t('Create Password') : t('Forgot Password')}</Text>
              <Text style={styles.subtitle}>
                {t('Secure your account with a strong password')}
              </Text>

              <View style={styles.inputContainer}>
                <InputField
                  icon={IMAGES.Lock}
                  placeholder={t('Enter password')}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  selectedLanguage={language}
                  maxLength={30}
                />
                <InputField
                  icon={IMAGES.Lock}
                  placeholder={t('Confirm password')}
                  value={confirmPassword}
                  onChangeText={text => {
                    setConfirmPassword(text);
                    if (text !== password) {
                      setConfirmPasswordError(t('Passwords do not match'));
                    } else {
                      setConfirmPasswordError('');
                    }
                  }}
                  secureTextEntry={!showConfirmPassword}
                  showPassword={showConfirmPassword}
                  setShowPassword={setShowConfirmPassword}
                  selectedLanguage={language}
                  maxLength={30}
                />

                {/* Toggle Password Policy */}
                <TouchableOpacity
                  onPress={() => setShowPolicy(prev => !prev)}
                  style={{
                    alignSelf: 'flex-start',
                    marginLeft: 15,
                    flexDirection: 'row',
                    gap: 10,
                  }}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
                      color: COLOR.PRIMARY_BUTTON_COLOR,
                      marginBottom: 10,
                    }}>
                    {t("Password Policy")}
                  </Text>
                  <Image
                    source={IMAGES.AboutUs}
                    style={{ width: 20, height: 20, tintColor: COLOR.PRIMARY_BUTTON_COLOR }}
                  />
                </TouchableOpacity>

                {/* Password Policy */}
                {showPolicy && (
                  <View
                    style={{
                      backgroundColor: '#f9f9f9',
                      padding: 15,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: '#ddd',
                      maxHeight: screenHeight * 10,
                      width: screenWidth * .8,
                    }}>
                    {PasswordPolicy?.map((msg: any, index: number) => (
                      <View
                        key={index}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginBottom: 5,
                        }}>
                        <Text
                          style={{
                            width: '10%',
                            color: validations[index] ? 'green' : 'red',
                            marginRight: 5,
                          }}>
                          {validations[index] ? '✅' : '❌'}
                        </Text>
                        <Text
                          style={{
                            color: validations[index] ? 'green' : 'red',
                            fontSize: 14,
                            width: '90%'
                          }}>
                          {t(msg)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <GradientButton onPress={handleSignIn} title={t('Sign In')} />
              </View>
            </View>
          </View>
          <Footer />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flexGrow: 1 , backgroundColor:'#fff'},
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  backArrow: {
    position: 'absolute',
    top: screenHeight * 0.02,
    left: screenWidth * 0.05,
    zIndex: 1,
  },
  backArrowImage: {
    width: screenWidth * 0.04,
    height: screenWidth * 0.04,
    tintColor: '#00071A',
    resizeMode: 'contain',
  },
  title: {
    fontSize: screenWidth * 0.06,
    fontWeight: '600',
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
  },
  subtitle: {
    marginBottom: screenHeight * 0.02,
    fontSize: screenWidth * 0.04,
    color: '#7E8299',
    marginTop: screenHeight * 0.01,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  inputContainer: {
    marginBottom: screenHeight * 0.02,
  },
});

export default CreatePasswordScreen;