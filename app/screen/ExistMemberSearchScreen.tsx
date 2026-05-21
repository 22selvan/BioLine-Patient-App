import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Modal,
  ActivityIndicator,
  I18nManager
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ICONS, IMAGES } from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import { useSearchPatient_ToLinkMutation } from '../redux/service/SearchPatient_ToLinkService';
import { useGetPatient_NonLinkMutation } from '../redux/service/GetPatient_NonLinkService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';

const ExistMemberSearchScreen = ({ route }: any) => {
  //usestate
  const navigation = useNavigation();
  const { searchResults, phoneNumber } = route.params;
  const [searchValue, setSearchValue] = useState(phoneNumber || '');
  const [filteredResults, setFilteredResults] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isSubmitButton, setIsSubmitButton] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  const [userDetails, setUserDetails] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  //Api
  const [searchPatient_ToLinkAPIReq] = useSearchPatient_ToLinkMutation();
  const [getPatient_NonLinkAPIReq] = useGetPatient_NonLinkMutation();

  useEffect(() => {
    if (searchResults && searchResults.length > 0) {
      setData(searchResults);
      setFilteredResults(searchResults);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [searchResults]);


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
        const signUpDetailsString = await AsyncStorage.getItem('userSignUpDetails');
        if (signUpDetailsString) {
          if (typeof JSON.parse(signUpDetailsString) === 'string') {
            setUserDetails(JSON.parse(signUpDetailsString));
          }
          else if (JSON.parse(signUpDetailsString)?.UserName) {
            setUserDetails(JSON.parse(signUpDetailsString).UserName);
          }
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  const handleSearch = useCallback(async (searchText) => {
    console.log(searchText);

    
    
    if (!searchText || searchText.length < 7) {
      setFilteredResults([]);
      setIsSubmitButton(false);
      return;
    }
        const userDetailsString = await AsyncStorage.getItem('userDetails');
        const userDetails = JSON.parse(userDetailsString);
        console.log(userDetails,"userDetails");
        
    setIsSearching(true);
    try {
      const response = await searchPatient_ToLinkAPIReq({
        Username: userDetails.UserName,
        Mobile_No: searchText
      }).unwrap();

      if (response?.SuccessFlag === 'true') {
        const searchResultsData = response?.Message?.[0]?.Patient_Detail || [];
        setFilteredResults(searchResultsData);
        setIsSubmitButton(searchResultsData.length > 0);
      } else {
        setFilteredResults([]);
        setIsSubmitButton(false);
      }
    } catch (error) {
      console.error('Search error:', error);
      setFilteredResults([]);
      setIsSubmitButton(false);
    } finally {
      setIsSearching(false);
    }
  }, [searchPatient_ToLinkAPIReq]);

  const handleTextChange = (text) => {
    const numbersOnly = text.replace(/[^0-9]/g, '');
    setSearchValue(numbersOnly);
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    setDebounceTimer(
      setTimeout(() => {
        handleSearch(numbersOnly);
      }, 500)
    );
  };

  const handleRadioButtonPress = async (item) => {
    setSelectedItem(selectedItem?.Pt_Code === item.Pt_Code ? null : item);
    if (selectedItem?.Pt_Code !== item.Pt_Code) {
      setIsSearching(true);
      try {
        const response = await getPatient_NonLinkAPIReq({
          Username: userDetails,
          Pt_Code: item.Pt_Code
        }).unwrap();

        console.log('responsegetPatient_NonLinkAPIReq', response);

        if (response?.SuccessFlag === 'true') {
          const patientData = response?.Message?.[0];
          console.log('patinetdata', patientData);

          navigation.navigate("AddMember", {
            selectedPatient: {
              Mobile_No: patientData.Mobile_No || '',
              Title_Desc: patientData.Title_Desc || '',
              First_Name: patientData.First_Name || '',
              Pt_Title_Code: patientData.Title_Code || '',
              Middle_Name: patientData.Middle_Name || '',
              Sur_Name: patientData.Sur_Name || '',
              Dob: patientData.DOB || '',
              Gender: patientData.Gender || '',
              Nationality: patientData.Nationality || '',
              Nationality_Desc: patientData.Nationality_Desc || '',
              National_Id:
                patientData.National_Id ||
                patientData.Pt_NationalId ||
                '',
              Pt_NationalId: patientData.Pt_NationalId || '',
              Passport_No: patientData.Passport_No || '',
              Pt_Name: patientData.Patient_Name || '',
              Pt_Code: patientData.Patient_Code || '',
              RelationShip_Code: patientData.RelationShip_Code || '',
              Gender_Code: patientData?.Gender_Code || '',
            },
          });
        } else {
          setModalMessage('Failed to fetch patient details');
          setModalVisible(true);
        }
      } catch (error) {
        console.error('Fetch patient error:', error);
        setModalMessage('Failed to fetch patient details');
        setModalVisible(true);
      } finally {
        setIsSearching(false);
      }
    }
  };
  console.log('selectedItemfromlink', selectedItem);



  const handleSubmit = () => {
    if (!searchValue) {
      setModalMessage(t('Please enter the mobile number'));
      setModalVisible(true);
      return;
    }

    if (selectedItem) {
      handleRadioButtonPress(selectedItem);
    } else {
      console.log(typeof searchValue,"searchValue")
      if (searchValue.trim().length < "8") {
        setModalMessage(t('Please enter a valid Mobile Numbers.'));
        setModalVisible(true);
        return
      }
      setModalMessage(t('Please select a patient first'));
      setModalVisible(true);
    }
  };
  


  const renderItem = ({ item }) => (
    <View style={[
      styles.resultItem,
      selectedItem?.Pt_Code === item.Pt_Code && styles.resultItemSelected
    ]}>
      <Text style={styles.resultText}>
       {t(item.Pt_Title_Desc) + item.Pt_Name + ' , ' + item.Pt_First_Age + ' , ' + t(item.Pt_Gender)}
      </Text>
      <TouchableOpacity
        style={[
          styles.radioButton,
          selectedItem?.Pt_Code === item.Pt_Code && styles.radioButtonSelected
        ]}
        onPress={() => handleRadioButtonPress(item)}
      >
        {selectedItem?.Pt_Code === item.Pt_Code && (
          <View style={styles.radioButtonInner} />
        )}
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{
                                flexDirection: 'row',
                                columnGap: 10,
                              }}>
                        {t('<') == '<' ? (
                          <ICONS.LeftIcon width={20} height={20} />
                        ) : (
                          <ICONS.RightIcon width={20} height={20} />
                        )}
            </TouchableOpacity>
            <Text style={styles.headerText}>{t("Add Member")}</Text>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={[styles.input,  { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
              placeholder={t("Enter mobile number or patient id number")}
              placeholderTextColor="#B1B5C3"
              value={searchValue}
              onChangeText={handleTextChange}
              keyboardType="phone-pad"
              maxLength={15}
            />
            {isSearching && (
              <ActivityIndicator
                style={styles.loadingIndicator}
                size="small"
                color="#2C3E94"
              />
            )}
          </View>

          {filteredResults.length > 0 ? (
            <FlatList
              data={filteredResults}
              keyExtractor={(item) => item.Pt_Code}
              renderItem={renderItem}
              style={styles.resultsList}
              contentContainerStyle={{ paddingBottom: 80 }}
            />
          ) : (
            <View style={styles.noResults}>
              {searchValue.length >= 7 && !isSearching && (
                <Text style={styles.noResultsText}>{t('No data found')}</Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.bottomButtonWrapper}>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSearching}
          >
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.gradientButton, isSearching && styles.disabledButton]}
            >
              {isSearching ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {isSubmitButton ? t('Submit') : t('Search')}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

        </View>
      </KeyboardAvoidingView>

      <Modal
        transparent
        animationType="fade"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>{modalMessage}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <LinearGradient
                colors={['#2C3E94', '#A185BE', '#8ACABF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButtonOk}
              >
                <Text style={styles.modalButtonText}>{t("OK")}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ExistMemberSearchScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  content: {
    padding: 20,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backIcon: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  headerText: {
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  searchContainer: {
    position: 'relative',
  },
  input: {
    height: 45,
    fontSize: FONT_SIZE.SM,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    borderRadius: 100,
    paddingHorizontal: 16,
    backgroundColor: COLOR.WHITE_COLOR,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    marginBottom: 16,
  },
  loadingIndicator: {
    position: 'absolute',
    right: 16,
    top: 12,
  },
  resultsList: {
    flex: 1,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: FONT_SIZE.L,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E4E6EF',
  },
  resultText: {
    fontSize: FONT_SIZE.L,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    flex: 1,
    padding: 2,
    marginRight: 16,
  },
  radioButtonContainer: {
    alignItems: 'flex-end',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#A185BE',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  radioButtonSelected: {
    borderColor: '#2C3E94',
    backgroundColor: '#2C3E94',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  resultItemSelected: {
    backgroundColor: '#F5F7FF',
  },
  bottomButtonWrapper: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  gradientButton: {
    height: 48,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  gradientButtonOk: {
    // paddingHorizontal: 20,
    // paddingVertical: 10,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
        width: wp('20%'),
        height: wp('8%'),
  },
  buttonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: FONT_SIZE.SM,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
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
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
  },
  modalButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: FONT_SIZE.SM,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
