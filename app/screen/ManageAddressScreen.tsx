import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  Modal,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import {useMemberAddressListMutation} from '../redux/service/MemberAddressListService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import {useDeleteAddressMutation} from '../redux/service/DeleteAddressService';
import ConfirmGradientButton from '../components/Common/ConfirmGradientButton';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, { ContactDetails } from '../components/Common/ContactUsModal';
import { useContactUsMutation } from '../redux/service/ContactUsService';
import { getLangData } from '../utils/ConfigStorage';

const {width, height} = Dimensions.get('window');


type AddressItem = {
  Address_Type_Code: string;
  Address_Type_Desc: string;
  Full_Address: string;
};



const ManageAddressScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const [memberAddressListAPIReq, {isLoading}] = useMemberAddressListMutation();
  const [deletePatientAddressAPIReq] = useDeleteAddressMutation();
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [userDetails, setUserDetails] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
  const [contactUsAPIReq] = useContactUsMutation();

  const AddressCard = ({item, onEdit, onDelete}: any) => (
  
  <View style={styles.card}>
      <View style={[
        styles.packageHeader,
      ]}>
    <Text style={styles.type}>{t(item?.Address_Type_Desc)}</Text>
    </View>
    <View style={styles.addressRow}>
      <Text style={styles.address}>{item?.Full_Address}</Text>
      <View style={styles.iconContainer}>
        <TouchableOpacity
          style={styles.iconCircle}
          onPress={() => onEdit(item)}>
          <Image source={IMAGES?.UserPen} style={styles.icon} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconCircle}
          onPress={() => onDelete(item.Address_Type_Code)}>
          <Image
            source={IMAGES?.Delete}
            style={[styles.icon, styles.deleteIcon]}
          />
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

  const fetchUserDetails = async () => {
    try {
      const userDetailsString = await AsyncStorage.getItem('userDetails');
      if (userDetailsString) {
        const parsed = JSON.parse(userDetailsString);
        if (parsed?.UserName) {
          setUserDetails(parsed.UserName);
          return;
        }
      }
      const signUpDetailsString = await AsyncStorage.getItem(
        'userSignUpDetails',
      );
      if (signUpDetailsString) {
        const parsed = JSON.parse(signUpDetailsString);
        if (typeof parsed === 'string') {
          setUserDetails(parsed);
        } else if (parsed?.UserName || parsed?.username) {
          const username = parsed.UserName || parsed.username;
          setUserDetails(username);
        } else {
          console.warn('Username not found in userSignUpDetails');
        }
      } else {
        console.warn('No user details found in AsyncStorage');
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const fetchAddresses = async () => {
    if (!userDetails) return;
    try {
      const response = await memberAddressListAPIReq({
        Username: userDetails,
      }).unwrap();
      if (response.SuccessFlag === 'True' && response.Message?.length > 0) {
        setAddresses(response?.Message?.[0]?.User_Address ?? []);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
      setAddresses([]);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAddresses();
    }, [userDetails]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAddresses();
    setRefreshing(false);
  };

  const handleEdit = (item: any) => {
    navigation.navigate('AddAddress', {item, isEditMode: true});
  };

  const confirmDelete = (addressType: string) => {
    setAddressToDelete(addressType);
    setDeleteConfirmVisible(true);
  };

  const proceedToDelete = async () => {
    if (!userDetails || !addressToDelete) return;
    try {
      const response = await deletePatientAddressAPIReq({
        Username: userDetails,
        Address_Type: addressToDelete,
      }).unwrap();
console.log('response', response);
      if (response?.SuccessFlag === 'true') {
        setSuccessMessage(response?.Status_Description);
        setSuccessModalVisible(true);
        fetchAddresses();
      }
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setDeleteConfirmVisible(false);
      setAddressToDelete(null);
    }
  };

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

  return (
    <>
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: COLOR.WHITE_COLOR,
      }}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              columnGap: 10,
            }}>
            {t('<') == '<' ? (
              <ICONS.LeftIcon width={20} height={20} />
            ) : (
              <ICONS.RightIcon width={20} height={20} />
            )}
            <Text style={styles.header}>{t('Manage Address')}</Text>
          </TouchableOpacity>
          <ContactFAB onPress={openContactUsModal} />
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <SpinnerIndicator />
          </View>
        ) : (
          <FlatList
            data={addresses}
            keyExtractor={item => item?.Address_Type_Code}
            renderItem={({item}) => (
              <AddressCard
                item={item}
                onEdit={handleEdit}
                onDelete={confirmDelete}
              />
            )}
            contentContainerStyle={{gap: 16}}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListEmptyComponent={
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>{t('No data found')}</Text>
              </View>
            }
          />
        )}

        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={() => navigation.navigate('AddAddress')}>
          <LinearGradient
            colors={THEME.BUTTON_GRADIENT_COLORS}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.gradient}>
            <Text style={styles.buttonText}>{t('Add Address')}</Text>
          </LinearGradient>
        </TouchableOpacity>

        <ContactUsModal
          visible={isContactModalVisible}
          loading={isContactLoading}
          contactDetails={contactDetails}
          onClose={() => setIsContactModalVisible(false)}
        />
      </View>
    </SafeAreaView>

    <Modal
      visible={successModalVisible}
      transparent
      animationType="fade"
      statusBarTranslucent={Platform.OS === 'android'}
      onRequestClose={() => setSuccessModalVisible(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{t('Success')}</Text>
          <Text style={styles.modalText}>{t(`${successMessage}`)}</Text>
          <TouchableOpacity onPress={() => setSuccessModalVisible(false)}>
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.modalButton}>
              <Text style={styles.modalButtonText}>{t('OK')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>

    <Modal
      visible={deleteConfirmVisible}
      transparent
      animationType="fade"
      statusBarTranslucent={Platform.OS === 'android'}
      onRequestClose={() => setDeleteConfirmVisible(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{t('Confirm Delete')}</Text>
          <Text style={styles.modalText}>
            {t('Are you sure you want to delete this address?')}
          </Text>
          <View style={{flexDirection: 'row', gap: 10}}>
            <ConfirmGradientButton
              title={t('Cancel')}
              onPress={() => setDeleteConfirmVisible(false)}
              style={styles.modalButton}
              noGradient={true}
            />
            <ConfirmGradientButton
              title={t('Delete')}
              onPress={proceedToDelete}
              style={styles.modalButton}
              noGradient={false}
            />
          </View>
        </View>
      </View>
    </Modal>
    </>
  );
};

export default ManageAddressScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.WHITE_COLOR,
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
  header: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  card: {
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 8,
    padding: 16,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  type: {
    fontSize: wp('4.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
    marginBottom: wp('2%'),
    color: '#00071A',
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  address: {
    fontSize: wp('3.5%'),
    color: '#3F4254',
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    flex: 1,
    textAlign: 'left',
  },
  iconContainer: {
    flexDirection: 'row',
    gap: 10,
    marginLeft: 12,
  },
  iconCircle: {
    backgroundColor: '#e4e6ef',
    borderRadius: 100,
    padding: 10,
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: '#82869D',
    resizeMode: 'contain',
  },
  deleteIcon: {
    width: 16,
    height: 18,
    tintColor: '#82869D',
    resizeMode: 'contain',
  },
  buttonContainer: {
    marginTop: 'auto',
    marginBottom: 16,
  },
  gradient: {
    borderRadius: wp('100%'),
    alignItems: 'center',
    width: wp('90%'),
    height: wp('10%'),
  },
  buttonText: {
    alignSelf: 'center',
    color: COLOR.WHITE_COLOR,
    fontSize: wp('4%'),
    fontWeight: '600',
    marginTop: wp('2.3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLOR.WHITE_COLOR,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: FONT_SIZE.L,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    marginBottom: 10,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
  modalText: {
    fontSize: FONT_SIZE.M,
    textAlign: 'center',
    marginBottom: 20,
    color: '#00071A',
  },
  modalButton: {
    width: wp('20%'),
    height: wp('8%'),
    borderRadius: wp('100%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    color: COLOR.WHITE_COLOR,
    fontSize: FONT_SIZE.M,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: wp('4%'),
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
});
