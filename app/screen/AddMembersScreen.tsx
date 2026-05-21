import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  FlatList,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  I18nManager,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import { ICONS, IMAGES } from '../utils/SharedImages';
import GradientButton from '../components/Common/GradientButton';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import { useGetGenderMutation } from '../redux/service/GetGenderService';
import { useGetTitleMutation } from '../redux/service/GetTitleService';
import { useGetRelationshipMutation } from '../redux/service/GetRelationshipService';
import { useGetNationalityMutation } from '../redux/service/GetNationalityService';
import LinearGradient from 'react-native-linear-gradient';
import { useAddPatientMutation } from '../redux/service/AddPatientService';
import { Modal } from 'react-native';
import { useSearchPatient_ToLinkMutation } from '../redux/service/SearchPatient_ToLinkService';
import { Dimensions } from 'react-native';
import { useGetRefferMutation } from '../redux/service/GetRefferService';
import { useGetRefferDetailMutation } from '../redux/service/GetRefferDetailService';
import { useEditMemberMutation } from '../redux/service/EditPatientService';
import { useOtp_SendMutation } from '../redux/service/Otp_SendService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMember } from '../context/MemberContext';
import { useCart } from '../context/CartContext';
import {useTranslation} from 'react-i18next';
import { removeFromCart, getCart } from '../utils/cartStorage';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOtpSendPatientMutation } from '../redux/service/OtpSend_Patient';
import { showToast } from '../utils/toastService';
import DynamicDropdown from '../components/Common/DynamicDropdown';
import { CustomDatePicker } from '../components/Common/CustomDatePicker';
import Header from '../components/Common/Header';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, { ContactDetails } from '../components/Common/ContactUsModal';
import { useContactUsMutation } from '../redux/service/ContactUsService';
import { getLangData } from '../utils/ConfigStorage';
const { width } = Dimensions.get('window');

const AddMemberScreen = ({ navigation, route }: any) => {
  // State
      const { t } = useTranslation();
  const { setMember } = useMember();
  const { removeContext } = useCart();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [title, setTitle] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [surname, setSurname] = useState('');
  const [nationalityId, setNationalityId] = useState('');
  const [nationalityDesc, setNationalityDesc] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [medicalAidNumber, setMedicalAidNumber] = useState('');
  const [medicalAidName, setMedicalAidName] = useState('');
  const [sex, setSex] = useState('');
  const [genderCode, setGenderCode] = useState('');
  const [patientRelation, setPatientRelation] = useState('');
  const [nationality, setNationality] = useState('');
  const [dob, setDob] = useState('');
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [currentDropdown, setCurrentDropdown] = useState(null);
  const [titles, setTitles] = useState([]);
  const [relations, setRelations] = useState([]);
  const [genders, setGenders] = useState([]);
  const [nationalities, setNationalities] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [medicalAidSearchResults, setMedicalAidSearchResults] = useState([]);
  const [isPrePopulated, setIsPrePopulated] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [userDetails, setUserDetails] = useState(null);
  const [ptCode, setPtCode] = useState('');
  const [relationShipCode, setRelationsShipCode] = useState('');
  const [titleCode, setTitleCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
  console.log('====================================');
  console.log(ptCode,"ptCode");
  console.log('====================================');
  // API
  const [getGenderAPIReq] = useGetGenderMutation();
  const [getTitleAPIReq] = useGetTitleMutation();
  const [getRelationshipAPIReq] = useGetRelationshipMutation();
  const [getNationalityAPIReq] = useGetNationalityMutation();
  const [addPatientAPIReq] = useAddPatientMutation();
  const [searchPatient_ToLinkAPIReq] = useSearchPatient_ToLinkMutation();
  const [getRefferAPIReq] = useGetRefferMutation();
  const [getRefferDetailAPIReq] = useGetRefferDetailMutation();
  const [sendOTPAPIReq] = useOtpSendPatientMutation();
  const [editMemberAPIReq] = useEditMemberMutation();
  const [contactUsAPIReq] = useContactUsMutation();

  const openContactUsModal = async () => {
    setIsContactLoading(true);
    try {
      const userLang = await getLangData();
      const response: any = await contactUsAPIReq({ Language: userLang }).unwrap();
      if (response?.SuccessFlag === 'true') {
        setContactDetails(response?.Message?.[0] ?? null);
        setIsContactModalVisible(true);
      }
    } catch (error) {
      console.log('Contact Us API Error', error);
    } finally {
      setIsContactLoading(false);
    }
  };

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const userDetailsString = await AsyncStorage.getItem('userDetails');
        if (userDetailsString) {
          const userDetails = JSON.parse(userDetailsString);
          if (userDetails?.UserName) {
            setUserDetails(userDetails.UserName);
            return;
          }
        }
        const signUpDetailsString = await AsyncStorage.getItem(
          'userSignUpDetails',
        );
        if (signUpDetailsString) {
          if (typeof JSON.parse(signUpDetailsString) === 'string') {
            setUserDetails(JSON.parse(signUpDetailsString));
          } else if (JSON.parse(signUpDetailsString)?.UserName) {
            setUserDetails(JSON.parse(signUpDetailsString).UserName);
          }
        }
      } catch (error) {
        console.error('Error reading user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    fetchGenderOptions();
    fetchTitleOptions();
    fetchRelationshipOptions();
  }, []);

  useEffect(() => {
    console.log('====================================');
    console.log(route.params , "route.params");
    console.log('====================================');
    if (route.params?.item || route.params?.selectedPatient) {
      const patient = route.params.item || route.params.selectedPatient;
      setPhoneNumber(patient.Pt_Mobile_No || patient.Mobile_No || '');
      setTitle(patient.Pt_Title_Desc || patient.Title_Desc || '');
      setFirstName(patient.Pt_First_Name || patient.First_Name || '');
      setMiddleName(patient.Pt_Middle_Name || patient.Middle_Name || '');
      setSurname(patient.Pt_Sur_Name || patient.Sur_Name || '');
      setDob(
        formatDateForPayload(patient.Pt_Dob) ||
        formatDateForPayload(patient.Dob) ||
        '',
      );
      setSex(patient.Pt_Gender || patient.Gender || '');
      setGenderCode(patient?.Pt_Gender_Code || patient.Gender_Code || '');
      setNationalityId(
        String(
          patient.Pt_NationalId ||
            patient.Pt_National_Id ||
            patient.National_Id ||
            '',
        ),
      );
      setPassportNumber(
        String(patient.Passport_No || patient.Pt_Passport_No || ''),
      );
      setNationality(
        patient.Nationality || patient.Pt_Nationality,
      );
      // setNationalityDesc(patient.Nationality_Desc || patient.Pt_Nationality_Desc || "");
      setPatientRelation(
        patient.RelationShip_Name || patient.RelationShip_Desc || '',
      );
      setPtCode(patient.Pt_Code || patient.titleCode || '');
      setRelationsShipCode(patient.RelationShip_Code || relationShipCode || '');
      setTitleCode(patient.Pt_Title_Code || titleCode || '');
      setIsPrePopulated(true);
      if (route.params?.item) {
        setIsUpdateMode(true);
      }
      if (!patient.Pt_Mobile_No && !patient.Mobile_No) {
        setModalMessage(t('Phone Number is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_Title_Desc && !patient.Title_Desc) {
        setModalMessage(t('Title is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_First_Name && !patient.Pt_Name) {
        setModalMessage(t('First Name is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_Sur_Name && !patient.Sur_Name) {
        setModalMessage(t('Surname is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_Dob && !patient.Dob) {
        setModalMessage(t('Date of Birth is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_Gender && !patient.Gender) {
        setModalMessage(t('Gender is required.'));
        setModalVisible(true);
        return;
      }
      if (!patient.Pt_Nationality && !patient.Nationality) {
        setModalMessage(t('Nationality is required in proof.'));
        setModalVisible(true);
        return;
      }
      if (patient.RelationShip_Code === "") {
        setModalMessage(t('Patient Relation is required in relation.'));
        setModalVisible(true);
        return;
      }
    }
  }, [route.params?.item, route.params?.selectedPatient]);

  useEffect(() => {
    fetchGenderOptions();
  }, []);

  const fetchGenderOptions = async () => {
    try {
      const response = await getGenderAPIReq({}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setGenders(response.Message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTitleOptions = async () => {
    try {
      const response = await getTitleAPIReq({}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setTitles(response.Message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRelationshipOptions = async () => {
    try {
      const response = await getRelationshipAPIReq({}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setRelations(response.Message.map(item => item));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchNationalityOptions = async () => {
    try {
      const response = await getNationalityAPIReq({}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setNationalities(response.Message.map(item => item));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePhoneNumberChange = async text => {
    const numericText = text.replace(/[^0-9]/g, '');
    setPhoneNumber(numericText);
    if (
      isPrePopulated &&
      numericText !==
      (route.params?.item?.Pt_Mobile_No ||
        route.params?.selectedPatient?.Mobile_No ||
        '')
    ) {
      setPhoneNumber(numericText);
      setTitle('');
      setFirstName('');
      setMiddleName('');
      setSurname('');
      setDob('');
      setSex('');
      setNationalityId('');
      setNationality('');
      setPatientRelation('');
      setPassportNumber('');
      // setMedicalAidNumber('');
      // setMedicalAidName('');
      setSearchResults([]);
      setMedicalAidSearchResults([]);
      setIsPrePopulated(false);
      setIsUpdateMode(false);
      setPtCode('');
      setTitleCode('');
      setGenderCode('');
      setNationality('');
      setRelationsShipCode('');
    }
    if (numericText.length < 10) {
      setSearchResults([]);
      return;
    }
    if (numericText.length === 10) {
              const userDetailsString = await AsyncStorage.getItem('userDetails');
           const userDetails = JSON.parse(userDetailsString);
      try {
         const userDetailsString = await AsyncStorage.getItem('userDetails');
        const userDetails = JSON.parse(userDetailsString);
    
        const response = await searchPatient_ToLinkAPIReq({
          Username: userDetails.UserName,
          Mobile_No: numericText,
        }).unwrap();
        console.log(response,"tttttttttttttt");
        
        if (response?.SuccessFlag === 'true') {
          const searchResultsData = response?.Message?.[0]?.Patient_Detail || [];
          setSearchResults(searchResultsData);
          if (searchResultsData.length > 0) {
            navigation.navigate('ExistMemberSearch', {
              searchResults: searchResultsData,
              phoneNumber: numericText,
            });
          }
        }
      } catch (error) {
        if (error.status === 404) {
           
          // setModalMessage(t('No data found'));
          // setModalVisible(true);
        } else {
          console.log(error);
        }
      }
    }
  };

  const handleMedicalAidNameChange = async text => {
    setMedicalAidName(text);
    if (text.length >= 3) {
      try {
        const response = await getRefferAPIReq({
          search: text,
          type: 'G',
          code: '',
          refCode: null,
          startIndex: -1,
          pageSize: 100,
          addl_type: null,
        }).unwrap();
        if (response?.SuccessFlag === 'true') {
          setMedicalAidSearchResults(response.Message);
        }
      } catch (error) {
        console.log(error);
      }
    } else {
      setMedicalAidSearchResults([]);
    }
  };

  const handleMedicalAidOptionSelect = async item => {
    setMedicalAidName(item.Name);
    setMedicalAidSearchResults([]);
    try {
      const response = await getRefferDetailAPIReq({
        search: null,
        type: '',
        code: item.Ref_Code,
        refCode: null,
        startIndex: -1,
        pageSize: 100,
        addl_type: null,
      }).unwrap();
      if (response?.SuccessFlag === 'true') {
        const medicalAidDetails = response?.Message?.[0];
        console.log(medicalAidDetails);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const parseDate = dateString => {
    if (!dateString) return new Date();
    const [day, month, year] = dateString.split('/');
    return new Date(year, month - 1, day);
  };

  const handleExistMember = () => {
    if (route.params?.searchResults && route.params.searchResults.length > 0) {
      navigation.navigate('ExistMemberSearch', {
        searchResults: route.params.searchResults,
        phoneNumber: phoneNumber,
      });
    } else {
      navigation.navigate('ExistMemberSearch', {
        phoneNumber: phoneNumber,
      });
    }
  };

  const handleAddMember = async () => {
    const errors: Record<string, string> = {};
    if (!phoneNumber?.trim()) {
      errors.phoneNumber = t('Phone Number is required.');
    } else if (phoneNumber.length < 9 || phoneNumber.length > 10) {
      errors.phoneNumber = t('Please enter a valid Mobile Numbers.');
    }
    if (!title?.trim() || !titleCode) errors.title = t('Title is required.');
    if (!firstName?.trim()) errors.firstName = t('First Name is required.');
    if (!surname?.trim()) errors.surname = t('Surname is required.');
    if (!dob?.trim()) errors.dob = t('Date of Birth is required.');
    if (!sex?.trim() || !genderCode) errors.sex = t('Gender is required.');
    if (!nationality?.trim()) errors.nationality = t('Nationality is required in proof.');
    const hasIdProof = (nationalityId?.trim()?.length ?? 0) > 0;
    if (!hasIdProof) {
      const idProofMsg = t('National ID/Iqama ID is required.');
      errors.nationalityId = idProofMsg;
    }
    // if (!passportNumber?.trim()) errors.passportNumber = t('Passport Number is required in proof.');
    if (!patientRelation?.trim() || !relationShipCode) errors.patientRelation = t('Patient Relation is required in relation.');

    setFieldErrors(errors);
    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors) {
      const firstError = Object.values(errors)[0];
      setModalMessage(firstError);
      setModalVisible(true);
      return;
    }

    const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
    const parsedSelectedFirmNo = SelectedFirmNo
      ? JSON.parse(SelectedFirmNo)
      : null;

    const payload = {
      UserName: userDetails,
      Firm_No: parsedSelectedFirmNo,
      External_PtId: null,
      Pt_Name: `${firstName} ${middleName} ${surname}`.trim(),
      First_Name: firstName,
      Middle_Name: middleName,
      Sur_Name: surname,
      Title_Code: titleCode,
      TitleDesc: null,
      IsVIP: 0,
      Dob: formatDateForPayload(dob),
      RelationShip_Code: relationShipCode,
      Gender: sex,
      Email_Id: null,
      Street: null,
      Place: null,
      City: null,
      State: null,
      Mobile_No: phoneNumber,
      Pin: null,
      Land_Mark: null,
      Country: null,
      Phone: null,
      Nationality: nationality,
      Passport_No: passportNumber,
      // MedicalAid_No: medicalAidNumber,
      // Ref_Code: medicalAidName,
      Ref_Type: '',
      National_Id: nationalityId,
      Error: null,
      Pt_Code: ptCode || '',
      Old_Pt_Code: null,
      Dept_Code: null,
      UserType: 'P',
      Start_Index: 0,
      Page_Count: 0,
      SID_No: null,
      SID_Date: null,
      Location: null,
      Latitude: null,
      Longitude: null,
      UID: null,
      Link_Pt_Code: null,
      TestInformation: null,
      PatientRegInfo: null,
      // Nationality_Desc:nationalityDesc
      
    };
    try {
      const response = isPrePopulated
        ? await editMemberAPIReq(payload).unwrap()
        : await addPatientAPIReq(payload).unwrap();
      if (response?.SuccessFlag === 'true') {
        const description =
          typeof response.Message?.[0]?.Description === 'string'
            ? t(response.Message?.[0]?.Description)
            : isPrePopulated
              ? t('Member Updated Successfully.')
              : t('Member Added Successfully.');
        setModalMessage(description);
        setModalVisible(true);
        setMember(payload as any);
        // Clear cart when adding or updating a member
        const cartItems = await getCart();
        for (const item of cartItems) {
          await removeFromCart(item.Service_Code);
          removeContext(item.Service_Code);
        }
        setTimeout(() => {
          setModalVisible(false);
          navigation.goBack();
        }, 2000);
      } else {
        setModalMessage(`❌ ${t('Failed to add/edit member. Please try again.')}`);
        setModalVisible(true);
      }
    } catch (error) {
      console.error('Error occurred:', error);
      const apiMessage =
        error?.data?.Message?.[0]?.Message ||
        t('Error occurred while adding/editing patient.');
      setModalMessage(apiMessage);
      setModalVisible(true);
    }
  };

  const handlePressOutside = () => {
    setCurrentDropdown(null);
    setCalendarVisible(false);
    Keyboard.dismiss();
  };

  const handleDateSelect = selectedDate => {
    setCalendarVisible(false);
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();
    const formattedDate = `${day}/${month}/${year}`;
    setDob(formattedDate);
  };

  const formatDateForPayload = dateString => {
    if (!dateString) {
      console.error('Invalid date string:', dateString);
      return '';
    }
    const [day, month, year] = dateString.split('/');
    return `${year}/${month}/${day}`;
  };
  const formatDateForRequest = dateString => {
    if (!dateString) {
      console.error('Invalid date string:', dateString);
      return '';
    }
    const [year, month, day] = dateString.split('/');
    return `${day}/${month}/${year}`;
  };

 const  validateFields =(values)=> {
  const errors = {};

  const requiredFields = [
    "ptCode", "firstName", "middleName", "surname", "dob", "sex",
    "nationality", "nationalityId", "passportNumber", "patientRelation", "title", "titleCode", "userDetails",
    "relationShipCode", 
  ];

  requiredFields.forEach((field) => {
    if (!values[field]) {
      errors[field] = `${field} is required`;
    }
  });

  return errors;
}


  // const handleSendOTP = async () => {
  //    const userDetailsString = await AsyncStorage.getItem('userDetails');
  //    const userDetails = JSON.parse(userDetailsString);
  //   try {
  //     const response = await sendOTPAPIReq({
  //       // {"Username": "9566771569", "PtCode": "0100007532", "MobileNo":"9292929292"}
  //       MobileNo: phoneNumber,
  //       Username: userDetails.UserName,
  //       PtCode:ptCode
  //     }).unwrap();
  //     const otpData = response;

  //     if (otpData?.SuccessFlag === 'true') {
  //       navigation.navigate('OtpNonLink', {
  //         phoneNumber: phoneNumber,
  //         otp: otpData.OTP_Code,
  //         validTime: otpData.Valid_Time,
  //         prePopulatedData: {
  //           ptCode,
  //           firstName,
  //           middleName,
  //           surname,
  //           dob: formatDateForRequest(dob),
  //           sex,
  //           nationality,
  //           nationalityId,
  //           passportNumber,
  //           medicalAidNumber,
  //           medicalAidName,
  //           patientRelation,
  //           title,
  //           titleCode,
  //           userDetails,
  //           relationShipCode,
  //           nationalityDesc
  //         },
  //       });
  //     } else {
  //       const errorMessage = 'Failed to send OTP.';
  //       setModalMessage(errorMessage);
  //       setModalVisible(true);
  //     }
  //   } catch (error) {
  //     const errorMessage ="Error sending OTP. Please try again."
  //       error?.data?.Message || 'Error sending OTP. Please try again.';
  //     setModalMessage(errorMessage);
  //     setModalVisible(true);
  //   }
  // };
  

  function validateMandatoryFields(data) {
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null || value === '' || (typeof value === 'string' && value.trim() === '')) {
      return {
        isValid: false,
        message: t(`${t(formatLabel(key))} ${t('is required')}`)
      };
    }
  }
  return { isValid: true, message: null };
}

function formatLabel(fieldName) {
  return fieldName
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, str => str.toUpperCase());
}

  const handleSendOTP = async () => {
  const userDetailsString = await AsyncStorage.getItem('userDetails');
  const userDetails = JSON.parse(userDetailsString);

  // Gather all fields into one object
  const formData = {
    ptCode,
    firstName,
    middleName,
    surname,
    dob: formatDateForRequest(dob),
    sex,
    nationality,
    nationalityId,
    // passportNumber,
    // medicalAidNumber,
    // medicalAidName,
    patientRelation,
    title,
    titleCode,
    userDetails,
    relationShipCode,
    // nationalityDesc
  };

  const ValidationformData = {
    title,
    titleCode,
    firstName,
    surname,
    dob: formatDateForRequest(dob),
    sex,
    nationality,
    // nationalityDesc,
    patientRelation: relationShipCode,
  };

  // Run validation
  const { isValid, message } = validateMandatoryFields(ValidationformData);

  const hasIdProof = (nationalityId?.trim()?.length ?? 0) > 0 || (passportNumber?.trim()?.length ?? 0) > 0;
  if (isValid && !hasIdProof) {
    setModalMessage(t('National ID or Passport is required.'));
    setModalVisible(true);
    return;
  }

  if (!isValid) {
    setModalMessage(message); // Show error in modal
    setModalVisible(true);
    return;
  }

  try {
    const response = await sendOTPAPIReq({
      MobileNo: phoneNumber,
      Username: userDetails.UserName,
      PtCode: ptCode
    }).unwrap();
    showToast(
      'success',
      `${t("OTP sent successfully")}`,
    );
    const otpData = response;
console.log(otpData,"otpData==>");
    if (otpData?.SuccessFlag === 'true') {
      navigation.navigate('OtpNonLink', {
        phoneNumber,
        otp: otpData.OTP_Code,
        validTime: otpData.Valid_Time,
        prePopulatedData: formData
      });
    } else {
      setModalMessage(t('Failed to send OTP.'));
      setModalVisible(true);
    }
  } catch (error) {
    const errorMessage = error?.data?.Message || 'Error sending OTP. Please try again.';
    setModalMessage(errorMessage);
    setModalVisible(true);
  }
};
  
  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={handlePressOutside}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.container}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
          <View style={styles.container}>
            <View style={styles.headerContainer}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{
                  flexDirection: 'row',
                  columnGap: 10,
                }}>
                {t('<') == '<' ? (
                  <ICONS.LeftIcon width={20} height={20} />
                ) : (
                  <ICONS.RightIcon width={20} height={20} />
                )}
                <Text style={styles.header}>{isUpdateMode ? t('Edit Members') : t('Add Member')}</Text>
              </TouchableOpacity>
              <View style={styles.headerFab}>
                <ContactFAB onPress={openContactUsModal} />
              </View>
            </View>

            <View style={{paddingHorizontal: 20}}>
              <View style={styles.button}>
                <View style={styles.buttonRow}>
                  {/* <TouchableOpacity
                    style={styles.gradientButton}
                    onPress={() => {
                      setPhoneNumber('');
                      setTitle('');
                      setFirstName('');
                      setMiddleName('');
                      setSurname('');
                      setNationalityId('');
                      setPassportNumber('');
                      // setMedicalAidNumber('');
                      // setMedicalAidName('');
                      setSex('');
                      setPatientRelation('');
                      setNationality('');
                      setDob('');
                      setSearchResults([]);
                      setMedicalAidSearchResults([]);
                      setIsPrePopulated(false);
                      setIsUpdateMode(false);
                      setPtCode('');
                      setGenderCode('');
                      setTitleCode('');
                      setRelationsShipCode('');
                      setFieldErrors({});
                    }}>
                    <LinearGradient
                      colors={THEME.BUTTON_GRADIENT_COLORS}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 0}}
                      style={styles.gradient}>
                      <Text style={styles.buttonText}>{t('Add New Member')}</Text>
                    </LinearGradient>
                  </TouchableOpacity> */}
                {/* <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={handleExistMember}>
                  <Text style={styles.outlineButtonText}>
                    {t('Add Existing Member')}
                  </Text>
                </TouchableOpacity> */}
                </View>
              </View>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContainer}
              scrollEnabled={!currentDropdown}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
            <View onStartShouldSetResponder={() => false}>
            <TouchableOpacity
              style={styles.sectionHeader}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => {
                setCurrentDropdown(null);
                setActiveSection(
                  activeSection === 'personal' ? null : 'personal',
                );
              }}>
              <Text style={styles.sectionTitle}>
                {t('Personal Information')}
              </Text>
              <Image
                source={
                  activeSection === 'personal'
                    ? IMAGES.UpArrow
                    : IMAGES.DownArrow
                }
                style={styles.arrowIcon}
              />
            </TouchableOpacity>

            {activeSection === 'personal' && (
              <View style={styles.personalInfoContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, { textAlign: I18nManager.isRTL ? 'right' : 'left', flex: 1 }]}
                      placeholder={t('Mobile number *')}
                      placeholderTextColor="#7E8299"
                      keyboardType="numeric"
                      value={phoneNumber}
                      maxLength={10}
                      onChangeText={text => {
                        handlePhoneNumberChange(text);
                        setFieldErrors(prev => ({ ...prev, phoneNumber: '' }));
                      }}
                      multiline={false}
                      numberOfLines={1}
                    />
                  </View>
                </View>
                {/* {fieldErrors.phoneNumber ? <Text style={styles.fieldErrorText}>{fieldErrors.phoneNumber}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <DynamicDropdown
                      placeholder={t('Title *')}
                      dropdownData={titles}
                      labelField={'Title_Desc'}
                      valueField={'Title_Code'}
                      onSelectOption={(code: string) => {
                        setTitleCode(code);
                        setFieldErrors(prev => ({ ...prev, title: '' }));
                      }}
                      selectedOption={titleCode}
                      onSelect={(item: { Title_Desc: React.SetStateAction<string>; }, field: any) => {
                        console.log({item, field});
                        setTitle(item?.Title_Desc);
                      }}
                      field={''}
                      showLabel={false}
                      propContainerStyle={styles.dropDownContainer}
                      propSelectedTextStyle={styles.dropdownText}
                      propPlaceholderStyle={styles.dropdownPlaceholderText}
                      propIconStyle={
                        I18nManager.isRTL ? styles.dropdownIconStyleArabic : styles.dropdownIconStyleDefault
                      }
                    />
                  </View>
                </View>
                {/* {fieldErrors.title ? <Text style={styles.fieldErrorText}>{fieldErrors.title}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, { textAlign: I18nManager.isRTL ? 'right' : 'left', flex: 1 }]}
                      placeholder={t('First name *')}
                      placeholderTextColor="#7E8299"
                      value={firstName}
                      onChangeText={text => {
                        setFirstName(text);
                        setFieldErrors(prev => ({ ...prev, firstName: '' }));
                      }}
                      multiline={false}
                      numberOfLines={1}
                    />
                  </View>
                </View>
                {/* {fieldErrors.firstName ? <Text style={styles.fieldErrorText}>{fieldErrors.firstName}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, {textAlign: I18nManager.isRTL ? 'right' : 'left', flex: 1}]}
                      placeholder={t('Middle name')}
                      placeholderTextColor="#7E8299"
                      value={middleName}
                      onChangeText={setMiddleName}
                      multiline={false}
                      numberOfLines={1}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, { textAlign: I18nManager.isRTL ? 'right' : 'left', flex: 1 }]}
                      placeholder={t('Surname *')}
                      placeholderTextColor="#7E8299"
                      value={surname}
                      onChangeText={text => {
                        setSurname(text);
                        setFieldErrors(prev => ({ ...prev, surname: '' }));
                      }}
                      multiline={false}
                      numberOfLines={1}
                    />
                  </View>
                </View>
                {/* {fieldErrors.surname ? <Text style={styles.fieldErrorText}>{fieldErrors.surname}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <TouchableOpacity
                    style={styles.formGroup}
                    onPress={() => {
                      setCalendarVisible(true);
                      setFieldErrors(prev => ({ ...prev, dob: '' }));
                    }}>
                    <Text
                      style={[
                        styles.input,
                        { color: !dob ? '#7E8299' : '#00071a', textAlign: 'left', flex: 1, paddingVertical: Platform.OS === 'ios'? wp('4%'): 0 },
                        
                      ]}>
                      {!dob ? t('Date of Birth *') : dob}
                    </Text>
                  </TouchableOpacity>
                </View>
                {/* {fieldErrors.dob ? <Text style={styles.fieldErrorText}>{fieldErrors.dob}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <DynamicDropdown
                      placeholder={t('Gender *')}
                      dropdownData={genders}
                      labelField={'Gender_Desc'}
                      valueField={'Gender_Code'}
                      onSelectOption={(code: string) => {
                        setGenderCode(code);
                        setFieldErrors(prev => ({ ...prev, sex: '' }));
                      }}
                      selectedOption={genderCode}
                      onSelect={(item: { Gender_Desc: string }) => {
                        console.log({item})
                        setSex(item?.Gender_Desc);
                      }}
                      field={''}
                      showLabel={false}
                      propContainerStyle={styles.dropDownContainer}
                      propSelectedTextStyle={styles.dropdownText}
                      propPlaceholderStyle={styles.dropdownPlaceholderText}
                    />
                  </View>
                </View>
                {/* {fieldErrors.sex ? <Text style={styles.fieldErrorText}>{fieldErrors.sex}</Text> : null} */}
              </View>
            )}

            {/* Proof Section */}
            <TouchableOpacity
              style={styles.sectionHeader}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => {
                const newActive = activeSection === 'proof' ? null : 'proof';
                setActiveSection(newActive);
                if (newActive === 'proof') fetchNationalityOptions();
              }}>
              <Text style={styles.sectionTitle}>{t('Proof')}</Text>
              <Image
                source={
                  activeSection === 'proof' ? IMAGES.UpArrow : IMAGES.DownArrow
                }
                style={styles.arrowIcon}
              />
            </TouchableOpacity>

            {activeSection === 'proof' && (
              <View style={styles.personalInfoContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <DynamicDropdown
                      placeholder={t('Select Nationality *')}
                      dropdownData={nationalities}
                      labelField={'Nationality_Desc'}
                      valueField={'Nationality_Code'}
                      enableSearch={true}
                      onSelectOption={(code: string) => {
                        setNationality(code);
                        setFieldErrors(prev => ({ ...prev, nationality: '' }));
                      }}
                      selectedOption={nationality}
                      onSelect={(item: { Nationality_Desc: string }) => {
                        setNationalityDesc(item?.Nationality_Desc);
                      }}
                      field={''}
                      showLabel={false}
                      propContainerStyle={styles.dropDownContainer}
                      propSelectedTextStyle={styles.dropdownText}
                      propPlaceholderStyle={styles.dropdownPlaceholderText}
                    />
                  </View>
                </View>
                  {/* {fieldErrors.nationality ? <Text style={styles.fieldErrorText}>{fieldErrors.nationality}</Text> : null} */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, {textAlign: I18nManager.isRTL ? 'right' : 'left'}]}
                      placeholder={t('National ID/Iqama ID *')}
                      placeholderTextColor="#7E8299"
                      value={nationalityId}
                      onChangeText={(text) => {
                        setNationalityId(text);
                        if (text?.trim() || passportNumber?.trim()) setFieldErrors(prev => ({ ...prev, nationalityId: '', passportNumber: '' }));
                      }}
                      multiline={false}
                      numberOfLines={1}
                      />
                  </View>
                </View>
                      {/* {fieldErrors.nationality ? <Text style={styles.fieldErrorText}>{fieldErrors.nationality}</Text> : null} */}
                {/* <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <TextInput
                      style={[styles.input, {textAlign: I18nManager.isRTL ? 'right' : 'left'}]}
                      // placeholder={t('Passport *')}
                      placeholderTextColor="#7E8299"
                      value={passportNumber}
                      onChangeText={(text) => {
                        setPassportNumber(text);
                        if (text?.trim() || nationalityId?.trim()) setFieldErrors(prev => ({ ...prev, nationalityId: '', passportNumber: '' }));
                      }}
                      multiline={false}
                      numberOfLines={1}
                      />
                  </View>
                </View> */}
                      {/* {(fieldErrors.nationalityId || fieldErrors.passportNumber) ? <Text style={styles.fieldErrorText}>{fieldErrors.nationalityId || fieldErrors.passportNumber}</Text> : null} */}
                {/* <View style={styles.formGroup}>
                  <TextInput
                    style={[styles.input, {textAlign: I18nManager.isRTL ? 'right' : 'left'}]}
                    placeholder={t('Medical AID Name')}
                    placeholderTextColor="#7E8299"
                    value={medicalAidName}
                    onChangeText={handleMedicalAidNameChange}
                    multiline={false}
                    numberOfLines={1}
                  />
                  {medicalAidSearchResults.length > 0 && (
                    <View style={styles.dropdownContainer}>
                      <FlatList
                        data={medicalAidSearchResults}
                        keyExtractor={item => item.Ref_Code}
                        renderItem={({item}) => (
                          <TouchableOpacity
                            style={styles.dropdownItem}
                            onPress={() => handleMedicalAidOptionSelect(item)}>
                            <Text style={styles.dropdownItemText}>
                              {item.Name}
                            </Text>
                          </TouchableOpacity>
                        )}
                      />
                    </View>
                  )}
                </View>
                <View style={styles.formGroup}>
                  <TextInput
                    style={[styles.input, {textAlign: I18nManager.isRTL ? 'right' : 'left'}]}
                    placeholder={t('Medical AID Number')}
                    placeholderTextColor="#7E8299"
                    value={medicalAidNumber}
                    onChangeText={setMedicalAidNumber}
                    multiline={false}
                    numberOfLines={1}
                  />
                </View> */}
              </View>
            )}

            {/* Patient Relation Section */}
            <TouchableOpacity
              style={styles.sectionHeader}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() =>
                setActiveSection(
                  activeSection === 'relation' ? null : 'relation',
                )
              }>
              <Text style={styles.sectionTitle}>{t('Patient Relation')}</Text>
              <Image
                source={
                  activeSection === 'relation'
                    ? IMAGES.UpArrow
                    : IMAGES.DownArrow
                }
                style={styles.arrowIcon}
              />
            </TouchableOpacity>
            {activeSection === 'relation' && (
              <View style={styles.personalInfoContainer}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <View style={styles.formGroup}>
                    <DynamicDropdown
                      placeholder={t('Relation *')}
                      dropdownData={relations}
                      labelField={'RelationShip_Desc'}
                      valueField={'RelationShip_Code'}
                      onSelectOption={(code: string) => {
                        setRelationsShipCode(code);
                        setFieldErrors(prev => ({ ...prev, patientRelation: '' }));
                      }}
                      selectedOption={relationShipCode}
                      onSelect={(item: { RelationShip_Desc: string }) => {
                        setPatientRelation(item?.RelationShip_Desc);
                      }}
                      field={''}
                      showLabel={false}
                      propContainerStyle={styles.dropDownContainer}
                      propSelectedTextStyle={styles.dropdownText}
                      propPlaceholderStyle={styles.dropdownPlaceholderText}
                      propIconStyle={
                        I18nManager.isRTL ? styles.dropdownIconStyleArabic : styles.dropdownIconStyleDefault
                      }
                    />
                  </View>
                </View>
                {/* {fieldErrors.patientRelation ? <Text style={styles.fieldErrorText}>{fieldErrors.patientRelation}</Text> : null} */}
              </View>
            )}
            <View style={styles.buttonContainer}>
              <GradientButton
                onPress={
                  isPrePopulated
                    ? isUpdateMode
                      ? handleAddMember
                      : handleSendOTP
                    : handleAddMember
                }
                title={
                  isPrePopulated
                    ? isUpdateMode
                      ? t('Update Member')
                      : t('Send OTP')
                    : t('Add Member')
                }
              />
            </View>
            </View>
            </ScrollView>
            <Modal
              transparent
              animationType="fade"
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalText}>{modalMessage}</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <LinearGradient
                      colors={THEME.BUTTON_GRADIENT_COLORS}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 0}}
                      style={styles.gradientButton1}>
                      <Text style={styles.modalButtonText}>{t('OK')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
            <ContactUsModal
              visible={isContactModalVisible}
              loading={isContactLoading}
              contactDetails={contactDetails}
              onClose={() => setIsContactModalVisible(false)}
            />
            {/* Date Picker Modal */}
            <CustomDatePicker
              dob={dob}
              setDob={setDob}
              visible={isCalendarVisible}
              setVisible={setCalendarVisible}
              isDateInverted={false}
            />
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};
export default AddMemberScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLOR.WHITE_COLOR, },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: COLOR.WHITE_COLOR,
   //backgroundColor: 'red',
   justifyContent: 'space-between',
  },

  backArrow: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  header: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
  },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 20, },
  sectionHeader: {
  
    height: 35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: wp('3%'),
    color: '#00071a',
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  arrowIcon: {
    width: 10,
    height: 12,
    tintColor: '#82869D',
    resizeMode: 'contain',
  },
  personalInfoContainer: {
    backgroundColor: '#EFF2F5',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    
  },
  formGroup: {
    marginBottom: 5,
    height: 50,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: wp('100%'),
   
  },
   dropDownContainer: {
    marginBottom: 5,
    height: 50,
    width: '100%', 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: wp('100%'),
    borderColor: COLOR.WHITE_COLOR,
    paddingHorizontal: 20,
    
    
   },
  input: {
    fontSize: wp('3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    paddingHorizontal: 20,
    color:'#00071a',
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
    
  },
  containerStyle: {
    height: wp('10%'),
  },
  dropdownContainer: {
    position: 'relative',
    marginTop: 5,
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: wp('100%'),
    elevation: 3,
    zIndex: 10,
  },
  dropdownIconStyleArabic: {
    position: 'absolute',
    left: wp('10%'),
    right: 'auto',
  },
  dropdownIconStyleDefault: {
    position: 'absolute',
    left: wp('71%'),
    right: 'auto',
  },
  dropdown: {
    height: wp('10%'),
    borderRadius: 100,
    backgroundColor: COLOR.WHITE_COLOR,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  dropdownText: {
    flex: 1,
    color: '#00071A',
    fontSize: wp('3%'),
    textAlign:Platform.OS === 'ios' ? I18nManager.isRTL ? 'right' : 'left' : 'left',

    
  },
  dropdownPlaceholderText: {
   fontSize: wp('3%'),
   color: '#7E8299',
  },
  placeholderText: { color: '#7E8299' },
  fieldErrorText: {
    color: '#7E8299',
    fontSize: wp('2.8%'),
    marginTop: 10,
    marginBottom: 10,
  },
  dropdownIcon: {
    width: 10,
    height: 12,
    tintColor: '#82869D',
    resizeMode: 'contain',
  },
  dropdownOptions: {
    backgroundColor: COLOR.WHITE_COLOR,
    // borderRadius: 8,
    borderTopWidth:1,
    borderTopColor:'#eee',
    zIndex: 999,
    maxHeight: 150,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownItemText: {
    fontSize: FONT_SIZE.M,
    color: '#7E8299',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  buttonContainer: { marginTop: 'auto', alignItems: 'center', marginBottom: 20 },
  button: {
    paddingVertical: 16,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  outlineButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderRadius: 100,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '500',
    alignItems: 'center',
    alignSelf: 'center',
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  gradientButton: {
    flex: 1,
    marginRight: 8,
  },
  gradientButton1: {
    borderRadius: wp('100%'),
    alignItems: 'center',
    width: wp('20%'),
    height: wp('8%'),
    justifyContent: 'center',
  },
  gradient: {
    borderRadius: wp('100%'),
    alignContent: 'center',
    width: wp('45%'),
    height: wp('11%'),
    justifyContent:'center'
  },
  buttonText: {
    alignSelf: 'center',
    color: COLOR.WHITE_COLOR,
    fontSize: wp('3.5%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: 10,
    padding: 30,
    width: '80%',
    alignItems: 'center',
  },
  modalText: {
    fontSize: 20,
    color: '#00071A',
    marginBottom: 15,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: 5,
  },
  modalButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  calendarContainer: {
    width: width * 0.8,
  },
});
