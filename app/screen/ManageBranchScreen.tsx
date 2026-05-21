import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  I18nManager,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ICONS, IMAGES } from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, THEME} from '../utils/Constants';
import { useBranchMutation } from '../redux/service/GetBranch';
import { useUserVsBranchMutation } from '../redux/service/GetUserVsDefaultBranch';
import { showToast } from '../utils/toastService';
import {useTranslation} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import { useLocation } from '../context/LocationContext';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BackHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, { ContactDetails } from '../components/Common/ContactUsModal';
import { useContactUsMutation } from '../redux/service/ContactUsService';
import { getLangData } from '../utils/ConfigStorage';
const { width, height } = Dimensions.get('window');

const fallbackImages = [
  IMAGES.Rectangle_1,
];

type Branch = {
  Firm_No: string,
  Street: string,
  Place_Name: string,
  Branch_Name: string,
  City_Name: string,
  Firm_Name: string,
  State_Name: string,
  Country_Name: string,
  Pin_Code: string,
  Latitude: string,
  Longitude: string,
  Branch_Image_Url: string
}

const LabCard = ({ selectBranch, item, handleBranchSelect }: any) => {
  //console.log(item,selectBranch,"item");
  
    const {t} = useTranslation();
  const isValidImage = item?.Branch_Image_Url && item?.Branch_Image_Url?.trim() !== '';
  const randomFallback = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
  const imageSource = isValidImage ? { uri: item?.Branch_Image_Url } : randomFallback;

  return (
    <View style={styles.card}>
      <Image source={imageSource} style={styles.image} resizeMode="cover" />
      <View style={[
        styles.packageHeader,
      ]}>
      <Text style={styles.labName} numberOfLines={2} ellipsizeMode="tail">{item?.Firm_Name}</Text>
      </View>
      <View style={styles.infoRow}>
        <Image source={IMAGES.Location} style={styles.infoIcon} tintColor={'#7e8299'}/>
        <Text style={styles.labDetails} numberOfLines={2} ellipsizeMode="tail">{item?.Branch_Name}</Text>
      </View>
      <View style={styles.infoRow}>
        <Image source={IMAGES.Timer} style={styles.infoIcon}tintColor={'#7e8299'} />
        <Text style={styles.labDetails} numberOfLines={2} ellipsizeMode="tail">{item?.Place_Name}</Text>
      </View>
      <TouchableOpacity
        style={[
          styles.selectButton,
          selectBranch === item.Firm_No && { backgroundColor: COLOR.PRIMARY_BUTTON_COLOR },
        ]}
        onPress={() => handleBranchSelect(item)}
      >
        <Text
          style={[
            styles.selectButtonText,
            { color: selectBranch === item.Firm_No ? '#FFFFFF' : COLOR.PRIMARY_BUTTON_COLOR },
          ]}
        >
          {selectBranch === item.Firm_No ? t('Selected') : t('Select')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const ManageBranchesScreen = ({ navigation }: any) => {


  //usestate
  const { t } = useTranslation();
  const { setLocation } = useLocation();
  const [getBrachList, setGetBranchList] = useState<Branch[]>([]);
  const [selectBranch, setSelectBranch] = useState<Branch | null>(null);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<string | null>(null);

  console.log(selectBranch);
  
  //Api
  const [get_BranchApi] = useBranchMutation();
  const [userVsBranchMutationAPi] = useUserVsBranchMutation();
   const [hasBranch, setHasBranch] = useState(false);
   const [isContactModalVisible, setIsContactModalVisible] = useState(false);
   const [isContactLoading, setIsContactLoading] = useState(false);
   const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
   const [contactUsAPIReq] = useContactUsMutation();

  useEffect(() => {
    const checkBranch = async () => {
      const selectedBranchString = await AsyncStorage.getItem('FirmNo');
      setHasBranch(!!selectedBranchString); // true if exists, false if null
    };
    checkBranch();
  }, []);
  const openContactUsModal = async () => {
    setIsContactLoading(true);
    try {
      const userLang = await getLangData();
      const response: any = await contactUsAPIReq({ Language: userLang }).unwrap();
      console.log(response, 'response');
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


  const filteredList = getBrachList.filter(item =>
    item.Place_Name.toLowerCase().includes(searchText.toLowerCase()) ||
    item.Branch_Name.toLowerCase().includes(searchText.toLowerCase()) ||
    // item.City_Name.toLowerCase().includes(searchText.toLowerCase()) ||
    item.Firm_Name.toLowerCase().includes(searchText.toLowerCase())
    
  );

  useFocusEffect(
    React.useCallback(() => {
      let backHandler;

      const setupBackHandler = async () => {
        const selectedBranchString = await AsyncStorage.getItem('FirmNo');

        const backAction = () => {
          if (!selectedBranchString) {
            Alert.alert(
              t('Firm not selected!'),
              t('Please select a branch before exiting.'),
              [
                {
                  text: t('OK'),
                  onPress: () => {
                    navigation.navigate('ManageBranch'); // optional: navigate to branch screen
                  },
                },
              ]
            );
            return true; // prevent default back action
          }

 
        };

        backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          backAction
        );
      };

      setupBackHandler();

      return () => {
        if (backHandler) backHandler.remove();
      };
    }, []) 
  );


  
  useEffect(() => {
    setLoading(true);
    const fetchBranchData = async () => {
      try {
        const response = await get_BranchApi({ language: " " }).unwrap();
        setGetBranchList(response.Message);
      } catch (error) {
        console.log('Error fetching branch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBranchData();
  }, []);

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
          const parsed = JSON.parse(signUpDetailsString);
          if (typeof parsed === 'string') {
            setUserDetails(parsed);
          } else if (parsed?.UserName) {
            setUserDetails(parsed.UserName);
          }
        }
      } catch (error) {
        console.error("Error reading user details:", error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    const fetchSelectedBranch = async () => {
      try {
        const selectedBranchString = await AsyncStorage.getItem('FirmNo');
        console.log(selectedBranchString,"selectedBranchString");
        
        if (selectedBranchString) {
          const selectedBranch = JSON.parse(selectedBranchString);
          setSelectBranch(selectedBranch);
        }
      } catch (error) {
        console.error("Error reading selected branch:", error);
      }
    };
    fetchSelectedBranch();
  }, []);


  const handleBranchSelect = async (branch: Branch) => {
    setSelectBranch(branch?.Firm_No);
    const latitude = parseFloat(branch.Latitude);
    const longitude = parseFloat(branch.Longitude);
    if (!isNaN(latitude) && !isNaN(longitude)) {
      await AsyncStorage.setItem('SelectedBranchLat', latitude.toString());
      await AsyncStorage.setItem('SelectedBranchLong', longitude.toString());
      setLocation({ latitude, longitude });
    }
    // Save the selected branch information
    await AsyncStorage.setItem('SelectedBranch', JSON.stringify(branch));
  };

  const handleSelect = async () => {
   if (!selectBranch) {
   showToast('error', t('Please select a branch and continue'));
  return;
}
    setLoading(true);
    try {
      const response = await userVsBranchMutationAPi({
        Username: userDetails,
        Default_Firm_No: selectBranch
      }).unwrap();

      if (response?.SuccessFlag === 'true') {

        await AsyncStorage.setItem("Branch_Name", JSON.stringify(response?.Message?.[0]?.Branch_Name));
        await AsyncStorage.setItem("FirmNo", JSON.stringify(response?.Message?.[0]?.Default_Firm_No));
        showToast('success', t('Add Branch successfully'));
        navigation.navigate('Bottom');
      }
    } catch (error) {
      console.log('Error selecting branch:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );
  }
  const isBranch=async()=>{
        const selectedBranchString = await AsyncStorage.getItem('FirmNo');
        return selectedBranchString ? true : false
  }

  return (
    <SafeAreaView style={{flex: 1,
    backgroundColor: 'white',}}>
      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          {/* <TouchableWithoutFeedback onPress={Keyboard.dismiss}> */}
            <View style={{ flex: 1 }}>
              <View style={styles.headerContainer}>
               {hasBranch ?
               (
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
                  <Text style={styles.header}>{t('Manage Branch')}</Text>
                </TouchableOpacity>
               ) : (
                  <Text style={styles.header}>{t('Manage Branch')}</Text>
               )}
               <View>
                 <ContactFAB onPress={openContactUsModal} />
               </View>
              </View>

              <View style={styles.searchContainer}>
                <Image source={IMAGES.Search} style={styles.searchIcon} />
                <TextInput
                  style={[styles.searchInput, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
                  placeholder={t("Search labs")}
                  placeholderTextColor="#7E8299"
                  value={searchText}
                  onChangeText={setSearchText}
                />
              </View>

              <FlatList
                data={filteredList}
                numColumns={2}
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: hp('4%') }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                keyExtractor={(item) => item.Firm_No.toString()}
                columnWrapperStyle={styles.columnWrapperStyle}
                renderItem={({ item }) => (
                  <LabCard
                    selectBranch={selectBranch}
                    item={item}
                    handleBranchSelect={handleBranchSelect}
                  />
                )}
                showsVerticalScrollIndicator={false}
              />
            </View>
          {/* </TouchableWithoutFeedback> */}
        </KeyboardAvoidingView>

        {/* Continue button placed outside the scrollable view */}
        <View style={styles.fixedButtonContainer}>
          <TouchableOpacity onPress={handleSelect}>
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.addLabText}>{t('Continue')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
        <ContactUsModal
          visible={isContactModalVisible}
          loading={isContactLoading}
          contactDetails={contactDetails}
          onClose={() => setIsContactModalVisible(false)}
        />
      </View>
    </SafeAreaView>
  );
};

export default ManageBranchesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    paddingHorizontal: width * 0.05,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.02,
    justifyContent: 'space-between',
  },
  backArrow: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    paddingHorizontal: wp('4%'),
    marginBottom: 12,
    height: 45,
  },
  searchIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    paddingLeft: 8,
    color: '#00071a',
    fontSize: wp('3.5%'),
    fontWeight: '500',
    lineHeight:18,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  columnWrapperStyle: {
    justifyContent: 'space-between',
  },
  card: {
    width: (width - 60) / 2,
    backgroundColor: '#fff',
    borderRadius: 12,
    //overflow: 'hidden',
    padding: 10,
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: 100,
    borderRadius: 8,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 50,
  },
  labName: {
    flex: 1,
    fontSize: wp('3.5%'),
    marginTop: 6,
    fontWeight:'600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoIcon: {
    width: 8,
    height: 10,
    resizeMode: 'contain',
    marginRight: 6,
  },
  labDetails: {
    fontSize: wp('3%'),
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#3F4254',
  },
  selectButton: {
    marginTop: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: 100,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '600',
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  gradientButton: {
    borderRadius: wp('100%'),
    alignContent: 'center',
    width: wp('90%'),
    height: wp('15%'),
    justifyContent:'center',
    alignSelf:'center'
  },
  addLabText: {
      alignSelf: 'center',
      color: COLOR.WHITE_COLOR,
      fontSize: wp('4%'),
      fontWeight: '600',
      fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  fixedButtonContainer: {
    padding: 10,
    backgroundColor: 'white',
  },
});
