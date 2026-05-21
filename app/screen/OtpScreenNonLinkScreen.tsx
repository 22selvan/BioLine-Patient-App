import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Image, ScrollView, Alert, Dimensions, NativeSyntheticEvent, TextInputKeyPressEventData, BackHandler, I18nManager } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import GradientButton from '../components/Common/GradientButton';
import { COLOR, FONT_FAMILY, FONT_SIZE } from '../utils/Constants';
import { IMAGES } from '../utils/SharedImages';
import { showToast } from '../utils/toastService';
import { useAddPatientMutation } from '../redux/service/AddPatientService';
import { useEditMemberMutation } from '../redux/service/EditPatientService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOtpVerificationPatientMutation } from '../redux/service/OtpVerification_Patient';
import { useOtpSendPatientMutation } from '../redux/service/OtpSend_Patient';
import { useGetPatientListMutation } from '../redux/service/Get_Patient_List';
import {useTranslation} from 'react-i18next';
import { useAppSettings } from '../context/AppSettingContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IS_ARABIC } from '../utils/utils';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ApiError {
    data?: {
        Message?: Array<{ Message: string }>;
    };
}


const OTPNonLinkScreen = ({ route }: any) => {
     const {settings} = useAppSettings();
      const OTP_LENGTH = settings?.Message?.[0]?.Otp_Length || 4;
  const RESEND_TIMEOUT = settings?.Message?.[0]?.OTP_Timeout_Sec || 20;
    //usestate
    const { phoneNumber, prePopulatedData } = route.params;
    const navigation = useNavigation() as any;
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
    const [timer, setTimer] = useState(RESEND_TIMEOUT);
    const [isResendActive, setIsResendActive] = useState(false);
    const inputRefs = useRef<TextInput[]>([]);
      const [getPatientList, setgetPatientList] = useState<string[]>([]);
      const [isSuccess, setIsSuccess] = useState(false);
    //Api
    const [verifyOtpAPI] = useOtpVerificationPatientMutation();
    const [sendOtpAPI] = useOtpSendPatientMutation();
    const [addPatientAPIReq] = useAddPatientMutation();
    const [editPatientAPIReq] = useEditMemberMutation();
const [GetPatientListAPI] = useGetPatientListMutation();
  const { t } = useTranslation();

      const Patientlist = async () => {
 
    try {
      // Get user details from login or signup
      let username = null;

      const loginDetailsString = await AsyncStorage.getItem('userDetails');
      if (loginDetailsString) {
        const loginDetails = JSON.parse(loginDetailsString);
        if (loginDetails?.UserName) {
          username = loginDetails.UserName;
        }
      }

      if (!username) {
        const signUpDetailsString = await AsyncStorage.getItem(
          'userSignUpDetails',
        );
        if (signUpDetailsString) {
          const parsedSignUp = JSON.parse(signUpDetailsString);
          if (typeof parsedSignUp === 'string') {
            username = parsedSignUp;
          } else if (parsedSignUp?.UserName) {
            username = parsedSignUp.UserName;
          }
        }
      }

      if (!username) {
        console.warn('Username not found in local storage.');
        return;
      }

      // Fetch patient list
      const getPatientLists = await GetPatientListAPI({Username: username});
   

      if (getPatientLists?.data?.SuccessFlag === 'true') {
  
        setgetPatientList(getPatientLists?.data?.Message?.[0]?.Patient_Detail);
      }
    } catch (error) {

      console.error('Error fetching patient list:', error);
    }
  };

  useEffect(()=>{Patientlist()},[])


    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer > 0 && !isResendActive) {
            interval = setInterval(() => setTimer(prev => prev - 1), 1000);
        } else if (timer === 0) {
            setIsResendActive(true);
        }
        return () => clearInterval(interval);
    }, [timer, isResendActive]);

    const handleOtpChange = (value: string, index: number) => {
        value = value.slice(-1);
        const updatedOtp = [...otp];
        updatedOtp[index] = value;
        setOtp(updatedOtp);

        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            const updatedOtp = [...otp];
            updatedOtp[index - 1] = '';
            setOtp(updatedOtp);
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleResendOTP = async () => {
         const userDetailsString = await AsyncStorage.getItem('userDetails');
            const userDetails = JSON.parse(userDetailsString);

        if (!isResendActive) return;
        try {
            const otpRes = await sendOtpAPI({ Username: userDetails.UserName, MobileNo: phoneNumber ,PtCode:prePopulatedData.ptCode}).unwrap();
            if (otpRes.SuccessFlag === 'true') {
                const otpMsg = otpRes?.Message?.[0];
                console.log(otpMsg,"Otp123")
                  showToast(
                    'success',
                    `${t('your OTP is', {
                      otp: otpMsg?.OtpCode ?? '',
                    })}`,
                  );
                // showToast('success', `Your OTP is ${otpRes.Message[0].OtpCode}`);
                setTimer(RESEND_TIMEOUT);
                setIsResendActive(false);
            } else {
                showToast('error', `Failed to send OTP`);
            }
        } catch (e: unknown) {
            const error = e as ApiError;
            showToast('error', error?.data?.Message?.[0]?.Message || 'Unexpected error');
        }
    };





    const handleVerifyOTP = async () => {
        const userDetailsString = await AsyncStorage.getItem('userDetails');
        const userDetails = JSON.parse(userDetailsString);
        const code = otp.join('');

        if (code.length < OTP_LENGTH) return showToast('error', t('Enter full OTP'));

        try {
            const res = await verifyOtpAPI({
                Username: userDetails.UserName,
                Mobile_No: phoneNumber,
                OtpCode: code,
                PtCode:prePopulatedData.ptCode
            }).unwrap();

            if (res.SuccessFlag === 'true') {
                showToast('success', t('OTP Verified'));
                setIsSuccess(true)

                const {
                    First_Name = prePopulatedData.firstName || "",
                    Middle_Name = prePopulatedData.middleName || "",
                    Sur_Name = prePopulatedData.surname || "",
                    Dob = prePopulatedData.dob || "",
                    Gender = prePopulatedData.sex || "",
                    Nationality = prePopulatedData.nationality || "",
                    National_Id = prePopulatedData.nationalityId || "",
                    Passport_No = prePopulatedData.passportNumber || "",
                    MedicalAid_No = prePopulatedData.medicalAidNumber || "",
                    medicalAidName = prePopulatedData.medicalAidName || "",
                    PatientRegInfo = prePopulatedData.patientRelation || "",
                    TitleDesc = prePopulatedData.title || "",
                    // userDetails = prePopulatedData.userDetails || "",
                    UserName = userDetails.UserName || "",
                    Title_Code = prePopulatedData?.titleCode || "",
                    RelationShip_Code = prePopulatedData?.relationShipCode || "",
                    relationShipDesc = prePopulatedData?.patientRelation || '',
                    Mobile_No = prePopulatedData?.phoneNumber || phoneNumber,
                    Pt_Code = prePopulatedData?.ptCode || "",
                    Pt_Nationality_Desc = prePopulatedData?.nationalityDesc
                } = prePopulatedData || {};

                const formattedDob = Dob.replace(/-/g, '/');

                const patientPayload = {
                    First_Name,
                    Middle_Name,
                    Sur_Name,
                    Dob: formattedDob,
                    Gender,
                    Nationality,
                    National_Id,
                    Passport_No,
                    MedicalAid_No,
                    medicalAidName,
                    PatientRegInfo,
                    TitleDesc,
                    userDetails,
                    UserName,
                    Mobile_No,
                    Title_Code,
                    RelationShip_Code,
                    relationShipDesc,
                    Pt_Code,
                    Pt_Nationality_Desc,
                };

                const isUpdateMode = !!Pt_Code;
                const isPtcodePresent = getPatientList.some(patient => patient.Pt_Code === Pt_Code);
     
                if (isPtcodePresent) {
                    const resUpdate = await editPatientAPIReq(patientPayload).unwrap();
                    console.log('Patient updated:', resUpdate);
                } else {
                    // Call addPatientAPIReq if the user is being added
                    const resUpdate = await addPatientAPIReq(patientPayload).unwrap();
                    console.log('Patient added:', resUpdate);
                }
                navigation.reset({
                    index: 2,
                    routes: [
                        {
                            name: 'Bottom',
                            state: {
                              index: 0,
                              routes: [
                                { name: 'Profile' },
                              ],
                            },
                          },
                      { name: 'SettingsData' },
                      {
                        name: 'ManageMember',
                        params: {
                          otpVerified: true,
                          phoneNumber,
                        },
                      },
                    ],
                  });
            } else {
                showToast('error', res.Message?.[0]?.Message || 'Try again');
            }
        } catch (e: unknown) {
            const error = e as ApiError;
            console.log(error?.data?.Message?.[0]?.OtpMessage ,"Otp123");
            
            showToast('error', error?.data?.Message?.[0]?.OtpMessage || 'Invalid OTP Code');
        }
    };

    if (!phoneNumber) {
        Alert.alert('Error', t('Mobile number is required.'));
        navigation.goBack();
        return null;
    }

    return (
        <SafeAreaView style={styles.scrollViewContent}>
            <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidingView}>
            <ScrollView contentContainerStyle={styles.flex1}>
                <View style={styles.container}>
                    <View style={styles.contentContainer}>
                        <TouchableOpacity
                            style={styles.backArrow}
                            onPress={() => navigation.goBack()}>
                            <Image source={IMAGES.LeftArrow} style={styles.backArrowImage} />
                        </TouchableOpacity>

                        <Text style={styles.title}>{t("OTP Verification")}</Text>
                        <Text style={styles.subtitle}>
                            {t("Enter OTP sent to")} {phoneNumber}
                        </Text>
                        <View   style={[styles.otpContainer, I18nManager.isRTL && {flexDirection: 'row-reverse'}]}>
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
                                    onFocus={() => {
                                        if (digit) {
                                            inputRefs.current[index]?.setNativeProps({ text: '' });
                                            setOtp(prevOtp => {
                                                const newOtp = [...prevOtp];
                                                newOtp[index] = '';
                                                return newOtp;
                                            });
                                        }
                                    }}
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
                                  : `${t('Resend OTP in', {
                                    seconds: timer,
                                })}`}
                            </Text>
                        </TouchableOpacity>
                        <GradientButton onPress={handleVerifyOTP} title={t("Verify")} />
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
        </SafeAreaView>
    );
};
export default OTPNonLinkScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLOR.WHITE_COLOR,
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
        fontSize: FONT_SIZE.M,
        color: '#00071A',
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    },
    subtitle: {
        marginBottom: screenHeight * 0.02,
        fontSize: FONT_SIZE.SL,
        color: '#00071A',
        marginTop: screenHeight * 0.01,
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    },
    otpContainer: {
        justifyContent: 'center',
        marginBottom: screenHeight * 0.02,
        flexDirection: IS_ARABIC ? 'row-reverse' : 'row'
    },
    otpInput: {
        width: screenWidth * 0.12,
        height: screenWidth * 0.12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E4E6EF',
        textAlign: 'center',
        marginHorizontal: screenWidth * 0.01,
        backgroundColor: COLOR.WHITE_COLOR,
        writingDirection:'ltr',direction: 'ltr',
    },
    otpInputFilled: {
        borderColor: '#4c669f',
        backgroundColor: '#f0f4ff',
    },
    resendText: {
        fontSize: screenWidth * 0.03,
        color: '#3F4254',
        textAlign: 'center',
        lineHeight: screenHeight * 0.03,
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    },
    resendTextInactive: {
        color: '#999',
    },
    flex1: {
        flex: 1,
    },
});
