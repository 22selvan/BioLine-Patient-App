import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  // Modal,
  Platform,
  Dimensions,
  Image,
  Keyboard,
  I18nManager
} from 'react-native';
import {Calendar} from 'react-native-calendars';
import DatePicker from 'react-native-date-picker';
import Modal from 'react-native-modal';

// Redux APIs
import {useSignUpMutation} from '../redux/service/SignUpService';
import {useOtp_SendMutation} from '../redux/service/Otp_SendService';
import {useOtp_VerificationMutation} from '../redux/service/Otp_VerificationService';

// Components
import InputField from '../components/Common/InputField';
import GradientButton from '../components/Common/GradientButton';
import LogoHeader from '../components/Common/LogoHeader';
import MaskBackground from '../components/Common/MaskBackground';
import Footer from '../components/Common/Footer';
import {FONT_FAMILY} from '../utils/Constants';
import {IMAGES} from '../utils/SharedImages';
import {showToast} from '../utils/toastService';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../context/LanguageContext';
import BackArrow from '../components/Common/BackArrow';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSettings } from '../context/AppSettingContext';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { CustomDatePicker } from '../components/Common/CustomDatePicker';

const SignupWithOtpScreen = ({navigation}: any) => {
  const {t, i18n} = useTranslation(); 
  const {settings} = useAppSettings();
  const OTP_LENGTH = settings?.Message?.[0]?.Otp_Length || 4;
  const RESEND_TIMEOUT = settings?.Message?.[0]?.OTP_Timeout_Sec || 20;
  const {language} = useLanguage();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState('signup');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    dob: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const inputRefs = useRef([]);
  const [timer, setTimer] = useState(RESEND_TIMEOUT);
  const [isResendActive, setIsResendActive] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');
  const [displayDate, setDisplayDate] = useState();
  const [ keyboardVisible, setKeyboardVisible ] = useState(false);

  const [signUpAPI] = useSignUpMutation();
  const [sendOtpAPI] = useOtp_SendMutation();
  const [verifyOtpAPI] = useOtp_VerificationMutation();

  useEffect(() => {
    if (step === 'otp' && timer > 0 && !isResendActive) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      return () => clearInterval(interval);
    } else if (timer === 0) setIsResendActive(true);
  }, [timer, step, isResendActive]);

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

  const updateForm = (key, value) => {
    if (key === 'phone') {
      const trimmed = value.trim();
      const digitsOnly = trimmed.replace(/[^0-9]/g, '');
      setForm({...form, [key]: digitsOnly});
    } else {
      setForm({...form, [key]: value});
    }
  };

  const handleGetOTP = async () => {
    const {fullName, phone, dob} = form;

    // if (!agreed || !fullName || !phone || !dob)
    if (!phone) {
      showToast('error', t(`Mobile number cannot be empty`));
      return;
    }
    if (phone.length > 0 && phone.length < 9) {
      showToast('error', t('Please enter a valid Mobile Numbers.'));
      return;
    } 
    if (!agreed ){
      showToast('error', t(`Please agree to the Terms and Conditions`));
      return;
    }
    try {
      const res = await signUpAPI({
         Name: phone,
        UserName: phone,
        //Gender: 'F',
        // DOB: dob,
        Mobile_No: phone,
      }).unwrap();
      console.log(res,"res==>");
      if (res.SuccessFlag === 'true') {
        const otpRes = await sendOtpAPI({
          Username: phone,
          Mobile_No: phone,
        }).unwrap();
        if (otpRes.SuccessFlag === 'true') {
          const otpCode = otpRes?.Message?.[0]?.Otp_Message ?? '';
          console.log(otpRes,'otpRes?.Message?.[0]?.OtpMessage');
          showToast(
            'success',
            t("OTP sent successfully"),
          );
          setReceivedOtp(otpCode);
          setStep('otp');
          setTimer(RESEND_TIMEOUT);
          setIsResendActive(false);
        } else showToast('error', t(`Failed to send OTP`));
      } else
        showToast('error', res.Message?.[0]?.Message || t('Signup failed'));
    } catch (e) {
      console.log(e,"e==>");
      showToast(
        'error',
        e?.data?.Message?.[0]?.Message || t('Unexpected error'),
      );
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH)
      return showToast('error', t(`Enter full OTP`));
    try {
      const res = await verifyOtpAPI({ Username: form.phone, Mobile_No: form.phone, OTP_Code: code }).unwrap();
     
      await AsyncStorage.setItem(
        'userSignUpDetails',
        JSON.stringify(form),
      );
      
      if (res.SuccessFlag === 'true') {
        showToast('success', t('OTP Verified'));
        navigation.navigate('CreatePassword', {
          phoneNumber: form.phone,
          otp: code,
        });
      } else showToast('error', res.Message?.[0]?.Message || t('Try again'));
    } catch (e) {
      showToast(
        'error',
        e?.data?.Message?.[0]?.Message || t('Unexpected error'),
      );
    }
  };

  const handleOtpChange = (val, i) => {
    const newOtp = [...otp];
    newOtp[i] = val.slice(-1);
    setOtp(newOtp);
    if (val && i < OTP_LENGTH - 1) inputRefs.current[i + 1]?.focus();
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const updatedOtp = [...otp];
      updatedOtp[index - 1] = '';
      setOtp(updatedOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const resendOTP = async () => {
    if (!isResendActive) return;
    const res = await sendOtpAPI({
      Username: form.phone,
      Mobile_No: form.phone,
    }).unwrap();
    if (res.SuccessFlag === 'true') {
      const otpCode = res?.Message?.[0]?.Otp_Message ?? '';
      console.log(res,'res?.Message?.[0]?.OtpMessage');
      showToast(
        'success',
        t("OTP sent successfully"),
      );
      setReceivedOtp(otpCode);
      setTimer(RESEND_TIMEOUT);
      setIsResendActive(false);
    }
  };

  const handleDateSelect = (selectedDate: string) =>{
    const formattedDate = selectedDate?.split('/').reverse().join('/');
    updateForm('dob', formattedDate);
    setCalendarVisible(false);
    setDisplayDate(selectedDate);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.mainContainer}>
        <KeyboardAwareScrollView
          scrollEnabled={true}
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={hp(2.5)}
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}>
          <View style={styles.container}>
            {/* <MaskBackground /> */}
            {step === 'otp' && (
              <TouchableOpacity
                style={styles.backArrow}
                onPress={() => setStep('signup')}>
                <Image source={IMAGES.LeftArrow} style={styles.backArrowImage} />
              </TouchableOpacity>
            )}
            <LogoHeader keyboardVisible />
            <View style={styles.innerContainer}>
              {step === 'signup' ? (
                <>
                  <View style={styles.welcomeContainer}>
                    <Text style={styles.welcomeText}>{t('Welcome to BioLine')}</Text>
                    <Text style={styles.subText}>
                      {t('Create your BioLine account')}
                    </Text>
                  </View>
                  {/* <InputField
                    icon={IMAGES.User}
                    placeholder={t('Full name')}
                    value={form.fullName}
                    onChangeText={val => updateForm('fullName', val)}
                    selectedLanguage={language}
                    maxLength={50}
                  /> */}
                  <InputField
                    icon={IMAGES.Phone}
                    placeholder={t('Mobile number')}
                    value={form.phone}
                    onChangeText={val => updateForm('phone', val)}
                    keyboardType="numeric"
                    selectedLanguage={language}
                    maxLength={10}
                  />
                  {/* <InputField
                    icon={IMAGES.Envelope}
                    placeholder={t('Mail') + ' (' + t('optional') + ')'}
                    value={form.email}
                    onChangeText={val => updateForm('email', val)}
                    keyboardType="email-address"
                    selectedLanguage={language}
                    maxLength={50}
                  />
                  <TouchableOpacity onPress={() => setCalendarVisible(true)}>
                    <View style={styles.calendarContainer}>
                      <Image source={IMAGES.Calender} style={styles.inputIcon} />
                      <Text
                        style={[
                          styles.datePickerText,
                          { color: !form?.dob ? '#B5B5C3' : '#3f4254' }
                        ]}>
                        {!displayDate ? t('Date of Birth') : displayDate}
                      </Text>
                    </View>
                  </TouchableOpacity> */}
                  <View style={styles.termsContainer}>
                    <TouchableOpacity
                      onPress={() => setAgreed(!agreed)}
                      style={styles.nativeCheckbox}>
                      <View
                        style={[
                          styles.checkboxBox,
                          agreed && styles.checkboxBoxChecked,
                        ]}>
                        {agreed && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('TermsAndConditionScreen')
                      }>
                      <Text style={styles.termsText}>
                        {t('I agree to the Terms and Conditions')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <GradientButton title={t('Get OTP')} onPress={handleGetOTP} />
                </>
              ) : (
                <>
                  <Text style={styles.title}>{t('OTP Verification')}</Text>
                  <Text style={styles.subtitle}>
                    {t('Enter OTP sent to')} {form.phone}
                  </Text>
                  <View style={[styles.otpContainer, I18nManager.isRTL && {flexDirection: 'row-reverse'}]}>
                    {otp.map((d, i) => (
                      <TextInput
                        key={i}
                        value={d}
                        style={[styles.otpInput,]}
                        maxLength={1}
                        keyboardType="number-pad"
                        onChangeText={val => handleOtpChange(val, i)}
                        ref={ref => (inputRefs.current[i] = ref)}
                        onKeyPress={val => handleKeyPress(val, i)}
                      />
                    ))}
                  </View>
                  <TouchableOpacity
                    onPress={resendOTP}
                    disabled={!isResendActive}>
                    <Text
                      style={[
                        styles.resendText,
                        !isResendActive && styles.resendTextInactive,
                      ]}>
                      {isResendActive
                        ? t('Resend OTP')
                        : t('Resend OTP in', { seconds: timer })}
                    </Text>
                  </TouchableOpacity>
                  <GradientButton title={t('Verify')} onPress={handleVerify} />
                </>
              )}
            </View>
            <View style={styles.loginLinkContainer}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={styles.loginLinkButton}>
                <Text style={styles.signUpText}>
                  <Text style={styles.signUpPrefix}>
                    {t('Already have an account')} ?{' '}
                  </Text>
                  <Text style={styles.link}>{t('Login here')}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAwareScrollView>
        
        <View style={[
          styles.footerWrapper,
          { paddingBottom: Platform.OS === 'android' ? Math.max(insets.bottom || 0, hp(1)) : insets.bottom }
        ]}>
          <Footer />
        </View>
      
        <CustomDatePicker
          dob={displayDate}
          setDob={handleDateSelect}
          visible={isCalendarVisible}
          setVisible={setCalendarVisible}
          isDateInverted={false}
        /> 
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  container: {
    alignItems: 'center',
    width: '100%',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: hp(3),
    paddingHorizontal: wp(5),
    paddingBottom: hp(8),
    backgroundColor: 'white',
  },
  innerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  title: {
    fontWeight: '600',
    marginTop: hp(2),
    marginBottom: hp(0.3),
    color: '#00071A',
    fontSize: wp(5.5),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: wp(3),
    color: '#7E8299',
    marginBottom: hp(0.3),
    lineHeight: hp(2.3),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textAlign: 'center',
    paddingHorizontal: wp(5),
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: hp(0.5),
    marginBottom: hp(1.2),
    marginLeft: wp(15),
    maxWidth: wp(70),
    flexWrap: 'wrap',
  },
  nativeCheckbox: {
    marginRight: wp(2),
  },
  checkboxBox: {
    width: wp(4),
    height: wp(4),
    minWidth: 18,
    minHeight: 18,
    borderWidth: 2,
    borderColor: '#e4e6ef',
    borderRadius: 4,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#2376F9',
    borderColor: '#2376F9',
  },
  termsText: {
    fontSize: wp(3),
    fontWeight: '500',
    color: '#2376F9',
    textAlign: 'left',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textDecorationLine: 'underline',
    flexShrink: 1,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(2.5),
    marginTop: hp(2.5),
    paddingHorizontal: wp(2),
    flexWrap: 'wrap',
  },
  otpInput: {
    width: wp(12),
    height: wp(12),
    minWidth: 45,
    minHeight: 45,
    maxWidth: 60,
    maxHeight: 60,
    borderWidth: 1,
    borderRadius: wp(1.5),
    borderColor: '#ccc',
    textAlign: 'center',
    marginHorizontal: wp(1.2),
    fontSize: wp(4.5),
    fontWeight: '600',
    backgroundColor: '#fff',
  },
  resendText: {
    textAlign: 'center',
    color: '#2376F9',
    fontWeight: '500',
    fontSize: wp(3),
    marginBottom: hp(2),
  },
  resendTextInactive: {
    color: '#999',
  },
  modalBackground: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: wp(5),
    elevation: 10,
    width: '90%',
  },
  backArrow: {
    position: 'absolute',
    top: hp(Platform.OS === 'ios' ? 2 : 1.5),
    left: wp(5),
    zIndex: 1,
    padding: wp(1),
  },
  backArrowImage: {
    width: wp(4.5),
    height: wp(4.5),
    minWidth: 20,
    minHeight: 20,
    tintColor: '#00071A',
    resizeMode: 'contain',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginTop: hp(1),
    marginBottom: hp(2),
    paddingHorizontal: wp(5),
  },
  welcomeText: {
    fontSize: wp(5.5),
    color: '#00071A',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    textAlign: 'center',
  },
  subText: {
    fontSize: wp(3),
    color: '#7E8299',
    marginTop: hp(0.2),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight: hp(2.3),
    textAlign: 'center',
  },
  checkmark: {
    color: 'white',
    fontSize: wp(3),
    textAlign: 'center',
    fontWeight: 'bold',
  },
  calendarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 100,
    paddingHorizontal: wp(4),
    marginBottom: wp(4),
    width: wp(70),
    height: hp(6),
    minHeight: 46,
    columnGap: wp(2.5),
    alignSelf: 'center',
  },
  inputIcon: {
    width: wp(5),
    height: wp(4),
    resizeMode: 'contain',
    tintColor: '#82869D',
  },
  datePickerText: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: wp(3),
    fontWeight: '500',
    lineHeight: hp(2.3),
    flex: 1,
  },
  link: {
    marginTop: hp(1),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: wp(3),
    fontWeight: '500',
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
    fontSize: wp(3),
    lineHeight: hp(3),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  loginLinkContainer: {
    alignItems: 'center',
    marginTop: hp(2),
    marginBottom: hp(1.5),
    paddingHorizontal: wp(5),
    width: '100%',
  },
  loginLinkButton: {
    marginTop: hp(2),
  },
  footerWrapper: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'white',
    borderTopWidth: 0,
  },
});

export default SignupWithOtpScreen;
