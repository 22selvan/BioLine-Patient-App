
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, ScrollView, TouchableOpacity, Image, Keyboard } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IMAGES } from '../utils/SharedImages';
import InputField from '../components/Common/InputField';
import GradientButton from '../components/Common/GradientButton';
import LogoHeader from '../components/Common/LogoHeader';
import MaskBackground from '../components/Common/MaskBackground';
import { FONT_FAMILY } from '../utils/Constants';
import Footer from '../components/Common/Footer';
import { useOtp_SendMutation } from '../redux/service/Otp_SendService';
import { Alert } from 'react-native';
import { showToast } from '../utils/toastService';
import {useTranslation} from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ForgotPassword = ({navigation}) => {
  
  const { t, i18n } = useTranslation();
  const { language } = useLanguage();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [ keyboardVisible, setKeyboardVisible ] = useState(false);

  const [sendOtpAPI] = useOtp_SendMutation();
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

const handleGetOTP = async () => {
    try {
      const trimmed = phoneNumber.trim();
      const digitsOnly = trimmed.replace(/[^0-9]/g, '');

      if (!digitsOnly || digitsOnly.length === 0) {
        showToast('error', t('Mobile number cannot be empty'));
        return;
      }

      if (digitsOnly.length > 0 && digitsOnly.length < 9) {
        showToast('error',t('Please enter a valid Mobile Numbers.'));
        return
      }
      console.log(phoneNumber,"phoneNumber==>");
        const otpRes = await sendOtpAPI({Username: phoneNumber, Mobile_No: phoneNumber}).unwrap();
        if (otpRes.SuccessFlag === 'true') {
          console.log(otpRes,'otpRes?.Message?.[0]?.OtpMessage');
            showToast('success', t("OTP sent successfully"));
            navigation.navigate('OtpVerification',{phoneNumber,forgotPassword:"forgotPassword"})
        } else showToast('error', t('Failed to send OTP'));
    } catch (e) { 
      let errorMessage = e?.data?.Message?.[0]?.Message || t('Something went wrong');
      // Replace "Username cannot be empty" with "Mobile number cannot be empty"
      if (errorMessage && errorMessage.toLowerCase().includes('username cannot be empty')) {
        errorMessage = t('Mobile number cannot be empty');
      }
      showToast('error', errorMessage); }
  };

  const onChangeText=(val) => {
    const trimmed = val.trim();
    const digitsOnly = trimmed.replace(/[^0-9]/g, '');   
    
    setPhoneNumber(digitsOnly);
  }

  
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
          {/* <MaskBackground /> */}
          <View style={styles.contentContainer}>
            {/* <BackArrow /> */}
            <TouchableOpacity style={styles.backArrow} onPress={() => navigation.goBack()}>
              <Image source={IMAGES.LeftArrow} style={styles.backArrowImage} />
            </TouchableOpacity>
            <LogoHeader keyboardVisible={keyboardVisible} />
            <Text style={styles.title}>{t("Forgot Password")}</Text>
            <Text style={styles.subtitle}>{t("Enter registered phone number to get OTP")}</Text>
            <View style={styles.inputContainer}>
              <InputField
                icon={IMAGES.Phone}
                placeholder={t("Enter Mobile Number")}
                value={phoneNumber}
                onChangeText={onChangeText}
                selectedLanguage={language}
                keyboardType="numeric"
                maxLength={10}
              />
              <GradientButton onPress={()=>handleGetOTP()} title={t('Get OTP')} />
            </View>
          </View>
        </View>
      <Footer />
    </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:{flexGrow:1, backgroundColor:'#fff'},
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    height:"100%",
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
    fontSize: wp('5.5%'),
    fontWeight: '600',
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
    marginTop: screenHeight * 0.01,
  },
  subtitle: {
    marginBottom: screenHeight * 0.02,
    fontSize: wp('3%'),
    color: '#7E8299',
    marginTop: screenHeight * 0.001,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight:18
  },
  inputContainer: {
    marginBottom: screenHeight * 0.02,
  },
});

export default ForgotPassword;


