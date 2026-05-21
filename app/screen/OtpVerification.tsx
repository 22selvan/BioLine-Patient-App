import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  Dimensions,
  Image,
  Keyboard,
  ScrollView,
  Alert,
  I18nManager,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import GradientButton from '../components/Common/GradientButton';
import LogoHeader from '../components/Common/LogoHeader';
import MaskBackground from '../components/Common/MaskBackground';
import {FONT_FAMILY} from '../utils/Constants';
import Footer from '../components/Common/Footer';
import {IMAGES} from '../utils/SharedImages';
import {useOtp_VerificationMutation} from '../redux/service/Otp_VerificationService';
import {useOtp_SendMutation} from '../redux/service/Otp_SendService';
import {showToast} from '../utils/toastService';
import {useAppSettings} from '../context/AppSettingContext';
import {useTranslation} from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const OTPVerification = ({route}) => {
  const {phoneNumber,forgotPassword} = route?.params;

  

  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const navigation = useNavigation();
  const OTP_LENGTH = settings?.Message?.[0]?.Otp_Length || 4;
  const RESEND_TIMEOUT = settings?.Message?.[0]?.OTP_Timeout_Sec || 20;
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(RESEND_TIMEOUT);
  const [isResendActive, setIsResendActive] = useState(false);
  const [ keyboardVisible, setKeyboardVisible ] = useState(false);
  const inputRefs = useRef([]);

  const [sendOtpAPI] = useOtp_SendMutation();
  const [verifyOtpAPI] = useOtp_VerificationMutation();

  useEffect(() => {
    let interval;
    if (timer > 0 && !isResendActive) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    } else if (timer === 0) {
      setIsResendActive(true);
    }
    return () => clearInterval(interval);
  }, [timer, isResendActive]);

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

  const handleOtpChange = (value, index) => {
    value = value.slice(-1);
    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const updatedOtp = [...otp];
      updatedOtp[index - 1] = '';
      setOtp(updatedOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOTP = async () => {
    if (!isResendActive) return;
    try {
      const otpRes = await sendOtpAPI({
        Username: phoneNumber,
        Mobile_No: phoneNumber,
      }).unwrap();
      if (otpRes.SuccessFlag === 'true') {
        const otpCode = otpRes?.Message?.[0]?.OTP_Code;
        showToast('success', t("OTP sent successfully"));
        setOtp(Array(OTP_LENGTH).fill(''));
        setTimer(RESEND_TIMEOUT);
        setIsResendActive(false);
      } else showToast('error', `Failed to send OTP`);
    } catch (e) {
      showToast('error', e?.data?.Message?.[0]?.Message || 'Unexpected error');
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) return showToast('error', `Enter full OTP`);
    try {
      const res = await verifyOtpAPI({
        Username: phoneNumber,
        Mobile_No: phoneNumber,
        OTP_Code: code,
      }).unwrap();
      if (res.SuccessFlag === 'true') {
        showToast('success', t(`OTP Verified`));
        navigation.navigate('CreatePassword', {
          phoneNumber: phoneNumber,
          otp: code,
          forgotPassword
        });
      } else showToast('error', res.Message?.[0]?.Message || 'Try again');
    } catch (e) {
      showToast('error', e?.data?.Message?.[0]?.Message || 'Unexpected error');
    }
  };

  return (
      <SafeAreaView style={{flexGrow: 1, backgroundColor: '#fff'}}>
    <KeyboardAwareScrollView
            scrollEnabled={keyboardVisible}
            contentContainerStyle={styles.scrollViewContent}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={20}
            showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* <MaskBackground /> */}
          <View style={styles.contentContainer}>
            <TouchableOpacity
              style={styles.backArrow}
              onPress={() => navigation.goBack()}>
              <Image source={IMAGES.LeftArrow} style={styles.backArrowImage} />
            </TouchableOpacity>
            <View style={{alignItems: 'center'}}>
              <LogoHeader keyboardVisible={keyboardVisible} />
            </View>
            <Text style={styles.title}>{t('Forgot Password')}</Text>
            <Text style={styles.subtitle}>
              {t('Enter OTP sent to')} {phoneNumber}
            </Text>
            <View style={[styles.otpContainer, I18nManager.isRTL && {flexDirection: 'row-reverse'}]}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={[styles.otpInput, digit && styles.otpInputFilled]}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={value => handleOtpChange(value, index)}
                  onKeyPress={e => handleKeyPress(e, index)}
                  ref={ref => (inputRefs.current[index] = ref)}
                />
              ))}
            </View>
            <TouchableOpacity
              onPress={handleResendOTP}
              disabled={!isResendActive}>
              <Text
                style={[
                  styles.resendText,
                  !isResendActive && styles.resendTextInactive,
                ]}>
                {isResendActive 
                  ? t('Resend OTP') 
                  : t('Resend OTP in', { seconds: timer })
                }
                </Text>
            </TouchableOpacity>
            <GradientButton onPress={handleVerify} title={t("Verify")} />
          </View>
        </View>
      <Footer />
    </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
    marginTop: screenHeight* 0.01,
    fontSize: wp('5%'),
    color: '#00071A',
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  subtitle: {
    fontSize: wp('3%'),
    color: '#7E8299',
    marginTop:  screenHeight* 0.001,
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight:16,
    marginBottom: screenHeight * 0.02,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: screenHeight * 0.02,
  },
  otpInput: {
    width: screenWidth * 0.12,
    height: screenWidth * 0.12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    textAlign: 'center',
    fontWeight: '600',
    marginHorizontal: screenWidth * 0.01,
    backgroundColor: '#fff',
    writingDirection: 'ltr',
    direction: 'ltr',
  },
  otpInputFilled: {
    borderColor: '#4c669f',
    backgroundColor: '#f0f4ff',
  },
  resendText: {
    fontSize: wp('2.5%'),
    color: '#3F4254',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  resendTextInactive: {
    color: '#999',
  },
});

export default OTPVerification;
