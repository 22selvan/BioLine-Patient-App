/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  BackHandler,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  I18nManager,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {IMAGES} from '../utils/SharedImages';
import {FONT_FAMILY, VALIDATE_MSG} from '../utils/Constants';
import InputField from '../components/Common/InputField';
import GradientButton from '../components/Common/GradientButton';
import LogoHeader from '../components/Common/LogoHeader';
import MaskBackground from '../components/Common/MaskBackground';
import Footer from '../components/Common/Footer';
import {useLoginMutation} from '../redux/service/LoginService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {showToast} from '../utils/toastService';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../context/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import { ARABIC_CODE, ENGLISH_CODE } from '../Entities/TrendsScreen';
import LoginLanguageDropdown from '../components/Common/LoginLanguageDropdown';
import i18n from '../i18n';



const {width, height} = Dimensions.get('window');

const LoginScreen = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginAPIReq, {isLoading}] = useLoginMutation();
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {language, setLanguage} = useLanguage();
  const [ keyboardVisible, setKeyboardVisible ] = useState(false);

  const languages = [
    {label: 'English', code: ENGLISH_CODE},
    {label: 'عربي', code: ARABIC_CODE},
  ];

  useEffect(() => {
    // No need for additional initialization here since LanguageContext handles it
    // Just log the current language for debugging
    console.log('LoginScreen - Current language:', language);
  }, [language]);

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        Alert.alert(t('Hold on!'), t('Are you sure you want to go back?'), [
          {text: t('Cancel'), onPress: () => null, style: 'cancel'},
          {text: t('Yes'), onPress: () => BackHandler.exitApp()},
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );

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

  const handleLanguageChange = async (langCode: string) => {
    try {
      // setLanguage from context already handles AsyncStorage, state update, and i18n
      await setLanguage(langCode);
    } catch (error) {
      console.error('Failed to change language:', error);
      showToast('error', t('Failed to change language'));
    }
  };

  const handleLogin = async () => {
    if (!mobile) {
      showToast('error', t('Mobile number cannot be empty'));
      return;
    }
    if (mobile.length > 0 && mobile.length < 9) {
      showToast('error', t('Please enter a valid Mobile Numbers.'));
      return;
    }
    if(!password){
      showToast('error', t('Please enter a valid password'));
      return;
    }


    try {
      const response = await loginAPIReq({
        Username: mobile,
        Password: password,
      }).unwrap();

      if (response?.SuccessFlag === 'true') {
        console.log(response,"longlat");
        showToast('success', t('Logged in successfully'));
        setMobile('');
        setPassword('');
        navigation.replace('Bottom');
        const msg0 = response?.Message?.[0];
        await AsyncStorage.setItem(
          'userDetails',
          JSON.stringify(msg0),
        );
        // Log the stored user details for debugging
        const storedUserDetails = await AsyncStorage.getItem('userDetails');
        console.log('Stored User Details:', storedUserDetails);
        await AsyncStorage.setItem(
          'UserType',
          JSON.stringify(msg0?.UserType),
        );
        await AsyncStorage.setItem(
          'FirmNo',
          JSON.stringify(msg0?.Default_Firm_No),
        );
        await AsyncStorage.setItem(
          'UserName',
          JSON.stringify(msg0?.UserName),
        );
        await AsyncStorage.setItem(
          'Branch_Name',
          JSON.stringify(msg0?.Branch_Name),
        );
        await AsyncStorage.setItem(
          'SelectedBranchLat',
          JSON.stringify(msg0?.Branch_Latitude),
        );
        await AsyncStorage.setItem(
          'SelectedBranchLong',
          JSON.stringify(msg0?.Branch_Longitude),
        );
      } else {
        const errorMsg =
          response?.Message?.[0]?.Message ||
          response?.Code_Desc ||
          VALIDATE_MSG.INPUT_VALIDATION_ERROR;
        showToast('error', errorMsg);
      }
    } catch (error) {
      console.error('Login Error:', error);
      const serverMessage =
        error?.data?.Message?.[0]?.Message ||
        error?.data?.Code_Desc ||
        t('Something went wrong.');
      showToast('error', serverMessage);
    }
  };

const isRTL = I18nManager.isRTL;
  return (
    <SafeAreaView style={styles.flex}>
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
        }}>
        <KeyboardAwareScrollView
          scrollEnabled={keyboardVisible}
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={20}
          showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            {/* <MaskBackground position="left" flip /> */}
            <View style={styles.content}>
              <LogoHeader keyboardVisible={keyboardVisible} />
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeText}>{t('Welcome back')}</Text>
                <Text style={styles.subText}>
                  {t('Please login to your account')}
                </Text>
              </View>

            {/* Language Dropdown */}
            {/* <View style={styles.languageDropdownWrapper}>
              <LoginLanguageDropdown
                options={languages}
                selectedValue={language}
                onSelect={handleLanguageChange}
                placeholder={t('Select Language')}
              />
            </View> */}
                {/* Login Form */}
                <View style={styles.form}>
                  <InputField
                    icon={IMAGES.Phone}
                    placeholder={t('Mobile number')}
                    value={mobile}
                    onChangeText={(text: string) => {
                      const cleaned = text.replace(/[^0-9]/g, '');
                      setMobile(cleaned);
                    }}
                    keyboardType="numeric"
                    maxLength={10}
                    selectedLanguage={language}
                  />
                  <InputField
                    icon={IMAGES.Lock}
                    placeholder={t('Password')}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                    selectedLanguage={language}
                  />
                  <View style={{alignItems: 'flex-end'}}>
                    <TouchableOpacity
                      onPress={() => navigation.navigate('ForgotPassword')}>
                      <Text style={[styles.forgotPassword,{
                        textAlign: isRTL ? 'right' : 'left',
                        writingDirection: isRTL ? 'rtl' : 'ltr',
                        direction: isRTL ? 'rtl' : 'ltr', // 👈 this can help on some iOS versions
                      },
                    ]}>
                    {t('Forgot password?')}
                  </Text>
                </TouchableOpacity>
              </View>
              <GradientButton
                onPress={handleLogin}
                title={isLoading ? t('Logging in...') : t('Log In')}
                disabled={isLoading}
              />
              {isLoading && <SpinnerIndicator />}
              <View style={{alignItems: 'center'}}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('TermsAndConditionScreen')
                  }>
                  <Text style={styles.link}>{t('Terms and Conditions')}</Text>
                </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => navigation.navigate('SignUp')}
                    style={{marginTop: 10}}>
                    <Text style={styles.signUpText}>
                      <Text style={styles.signUpPrefix}>
                        {t("Don't have an account")} ?{' '}
                      </Text>
                      <Text style={styles.link}>{t('Sign up here')}</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <Footer />
          </View>
        </KeyboardAwareScrollView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: {flexGrow: 1, backgroundColor: '#fff'},
  scrollViewContent: {flexGrow: 1},
  container: {flex: 1, alignItems: 'center',height: "100%"},
  content: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  welcomeContainer: {alignItems: 'center', marginTop: height * 0.02},
  welcomeText: {
    fontSize: wp('5.5%'),
    color: '#00071A',
    fontWeight:'600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  subText: {
    fontSize: wp('3%'),
    color: '#7E8299',
    marginTop: height * 0.001,
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight:18
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: height * 0.040,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 100,
    paddingHorizontal: width * 0.03,
    backgroundColor: '#fff',
    marginTop: height * 0.01,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  languageText: {
    fontSize: wp('3%'),
    fontWeight:'500',
    flex: 1,
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
     marginRight: I18nManager.isRTL ? wp('36%'):0
  },
  chevronIcon: {
    width: width * 0.025,
    height: width * 0.025,
    tintColor: '#3F4254',
    resizeMode: 'contain',
  },
  languageOption: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
  },
  languageOptionText: {
    fontSize: wp('3%'),
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    color: '#3F4254',
  },
  languageOptionPlaceholderText: {
    fontSize: wp('3%'),
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    color: '#B5B5C3',
  },
  form: {
    marginTop: height * 0.03,
    width: '100%',
  },
  forgotPassword: {
    color: '#2376F9',
    fontSize: wp('3%'),
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textDecorationLine: 'underline',
  },
  link: {
    marginTop: height * 0.015,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: wp('3%'),
    fontWeight:'500',
    color: '#2376F9',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  signUpText: {
    textAlign: 'center',
  },
  signUpPrefix: {
    color: '#00071A',
    fontWeight: '500',
    fontSize: wp('3%'),
    lineHeight: height * 0.025,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  languageDropdownWrapper: {
    width: '100%',
    alignItems: 'flex-start',
    paddingHorizontal: width * 0.05,
    marginTop: height * 0.01,
  },
});

export default LoginScreen;
