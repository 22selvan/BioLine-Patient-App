import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {FONT_FAMILY, COLOR, THEME} from '../utils/Constants';
import {useTranslation} from 'react-i18next';
import {ICONS} from '../utils/SharedImages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useContactUsMutation} from '../redux/service/ContactUsService';
import {useCart} from '../context/CartContext';
import {deleteAllPrescriptionImages} from '../utils/fileHelper';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Header from '../components/Common/Header';
import { getLangData } from '../utils/ConfigStorage';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import ContactUsModal, {ContactDetails} from '../components/Common/ContactUsModal';

const {width, height} = Dimensions.get('window');

const SettingsScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const route = useRoute();
  const openContactUsParam = (route.params as { openContactUs?: boolean } | undefined)?.openContactUs;
  const [activeModal, setActiveModal] = useState<null | 'contact' | 'logout'>(
    null,
  );
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
  const [contactUsAPIReq] = useContactUsMutation();
  const {clearCart, clearPrescriptions} = useCart();

  const openContactUsModal = useCallback(async () => {
    const userLang = await getLangData();
    try {
      const response: any = await contactUsAPIReq({Language: userLang}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setContactDetails(response?.Message?.[0]);
        setActiveModal('contact');
      }
    } catch (error: unknown) {
      console.log('Contact Us API Error', error);
    }
  }, [contactUsAPIReq]);

  useFocusEffect(
    useCallback(() => {
      if (openContactUsParam) {
        openContactUsModal();
        navigation.setParams({openContactUs: undefined});
      }
    }, [openContactUsParam, openContactUsModal, navigation]),
  );

  const menuItems = [
    {
      label: t('Manage Branches'),
      icon: ICONS.ManageBranches,
      screen: 'ManageBranch',
    },
    {
      label: t('Manage Members'),
      icon: ICONS.ManageMembers,
      screen: 'ManageMember',
    },
    {
      label: t('Manage Address'),
      icon: ICONS.ManageAddress,
      screen: 'ManageAddress',
    },
    {label: t('About Us'), icon: ICONS.AboutUs, screen: 'AboutUs'},
    {label: t('Contact Us'), icon: ICONS.ContactUs},
    {label: t('Log Out'), icon: ICONS.Logout},
  ];

  const handleMenuPress = async (item: any) => {
    if (item.label === t('Contact Us')) {
      const userLang = await getLangData();
      console.log(userLang,"userLang");
      try {
        const response: any = await contactUsAPIReq({Language: userLang}).unwrap();
        if (response?.SuccessFlag === 'true') {
          setContactDetails(response?.Message?.[0]);
          setActiveModal('contact');
        }
      } catch (error) {
        console.log('Contact Us API Error', error);
      }
    } else if (item.label === t('Log Out')) {
      setActiveModal('logout');
    } else if (item.screen) {
      const selectedBranchString = await AsyncStorage.getItem('FirmNo');
    const normalizedBranch = JSON.parse(selectedBranchString || '{}');
    const hasValidBranch =
      normalizedBranch !== '' &&
      normalizedBranch !== null &&
      normalizedBranch !== undefined

      console.log(hasValidBranch,"hasValidBranch",normalizedBranch,selectedBranchString);
         
        if(item.screen === 'ManageMember' || item.screen === "ManageAddress"){
          if(!hasValidBranch){
            Alert.alert(
              t('Branch not selected'),
              t('Please select a branch to continue'),
              [{ text: 'OK', onPress: () => navigation.navigate('ManageBranch') }],
            );
          } else {
            navigation.navigate(item.screen);
          }
        } else {
          navigation.navigate(item.screen);
        }

    
    }
  };

  const clearData = async () => {
    try {
      // Clear all data EXCEPT APP_LANGUAGE to preserve user's language preference
      await AsyncStorage.multiRemove([
        'userDetails',
        'cart',
        'PtCode',
        'selectedUser',
        'UserType',
        'UserName',
        'FirmNo',
        'Branch_Name',
        'User_Latitude',
        'User_Longitude',
        "SelectedBranchLong",
        "Branch_Latitude",
        "SelectedBranchLong",
        "userSignUpDetails",
        "SelectedBranch",
        // Note: APP_LANGUAGE is intentionally NOT cleared to preserve user's language preference
      ]);
      clearCart();
      clearPrescriptions();
      await deleteAllPrescriptionImages();
      navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
    } catch (error: unknown) {
      console.log(error instanceof Error ? error.message : error);
    }
  };

  return (
       <SafeAreaView style={{
    flex: 1,
    backgroundColor: 'white',
  }}>
    <View style={styles.container}>
      <View style={styles.headerContainer}>
         <Header screenName = "Settings"/>
        {/* <TouchableOpacity
          onPress={() => navigation.navigate('Bottom')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            columnGap: 10,
          }}>
          "Profile": "الملف الشخصي"
          {t('<') == '<' ? (
            <ICONS.LeftIcon width={20} height={20} />
          ) : (
            <ICONS.RightIcon width={20} height={20} />
          )}
          <Text style={styles.header}>{t('Settings')}</Text>
        </TouchableOpacity> */}
      </View>

      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.menuItem}
          onPress={() => handleMenuPress(item)}>
          <View style={styles.menuContent}>
            <item.icon width={24} height={24} />
            <Text style={styles.menuText}>{item.label}</Text>
          </View>
        </TouchableOpacity>
      ))}

      <ContactUsModal
        visible={activeModal === 'contact'}
        contactDetails={contactDetails}
        onClose={() => setActiveModal(null)}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={activeModal === 'logout'}
        onRequestClose={() => setActiveModal(null)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ICONS.BigLogout width={50} height={50} fill="#000" />
            <Text style={styles.modalTitle}>
              {t('Do you really want to logout of your account?')}
            </Text>

            <View
              style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.button}
                onPress={() => setActiveModal(null)}>
                <Text style={styles.buttonText}>{t('Cancel')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{flex: 1, marginHorizontal: 5}}
                onPress={() => {
                  setActiveModal(null);
                  clearData();
                }}>
                <LinearGradient
                  colors={THEME.BUTTON_GRADIENT_COLORS}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.callButton}>
                  <Text style={styles.gradientText}>{t('Logout')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
    </SafeAreaView>
  );
};

export default SettingsScreen;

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
  },
  backArrow: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  header: {
    fontSize: wp('4.5%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  menuItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E4E6EF',
  },
  menuContent: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  menuText: {
    fontSize: wp('4%'),
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight: '500',
    lineHeight:27
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFF2F5',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    marginBottom: 10,
    marginTop: 15,
  },
  contactIconWhatsApp: {
    width: 24,
    height: 24,
    tintColor: '#25D366',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  buttonContainerCenter: {
    justifyContent: 'center',
  },
  buttonFullWidth: {
    flex: 1,
    maxWidth: '100%',
  },
  contactInfoContainer: {
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    columnGap: 10,
  },
  contactIcon: {
    width: 20,
    height: 20,
  },
  contactText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 100,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderWidth: 1,
    marginHorizontal: 5,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  callButton: {
    // paddingVertical: 10,
    // paddingHorizontal: 20,
    borderRadius: wp('100%'),
    alignItems: 'center',
        width: wp('40%'),
        height: wp('10%'),
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
  gradientText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: 'white',
  },
});
