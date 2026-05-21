import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Image,
    Dimensions,
    Modal,
    RefreshControl,
    BackHandler,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ICONS, IMAGES } from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../utils/Constants';
import { useManageMemberListMutation } from '../redux/service/ManageMemberListService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDeleteMemberMutation } from '../redux/service/DeleteMemberService';
import ConfirmGradientButton from '../components/Common/ConfirmGradientButton';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useCart } from '../context/CartContext';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, { ContactDetails } from '../components/Common/ContactUsModal';
import { useContactUsMutation } from '../redux/service/ContactUsService';
import { getLangData } from '../utils/ConfigStorage';

const { width, height } = Dimensions.get('window');

interface MemberItem {
    Pt_Code: string;
    Pt_Name: string;
    Pt_First_Age: string;
    Pt_Gender: string;
    RelationShip_Name: string;
    Nationality_Desc: string;
    Pt_Title_Desc: string
}


const ManageMemberScreen = ({ route }: any) => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const [manageMemberListAPIReq, { isLoading }] = useManageMemberListMutation();
    const [deleteMemberAPIReq] = useDeleteMemberMutation();
    const [members, setMembers] = useState<MemberItem[]>([]);
    const [userDetails, setUserDetails] = useState<string | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [confirmationModalVisible, setConfirmationModalVisible] = useState(false);
    const [memberToDelete, setMemberToDelete] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
      const [onEditOLd, SetonEditOLd] = useState(false);
    const {clearCart} = useCart();
    const [isContactModalVisible, setIsContactModalVisible] = useState(false);
    const [isContactLoading, setIsContactLoading] = useState(false);
    const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
    const [contactUsAPIReq] = useContactUsMutation();


      const MemberCard = ({ item, onEdit, onDelete }: { item: MemberItem, onEdit: (item: MemberItem) => void, onDelete: (id: string) => void }) => {
 
   
    return (
        <View style={styles.card}>
            <View style={styles.rowWithIcons}>
                <View style={styles.infoContainer}>
                    <View style={[
                        styles.packageHeader,
                    ]}>
                    <Text style={styles.name}>{t(item?.Pt_Title_Desc)}{item?.Pt_Name}</Text>
                    </View>
                    <View style={[
                        styles.packageHeader,
                    ]}>
                    <Text style={styles.details}>{item?.Pt_First_Age} | {t(item?.Pt_Gender)} | {t(item?.RelationShip_Name)}</Text>
                    </View>
                </View>
                <View style={styles.iconContainer}>
                    <TouchableOpacity style={styles.iconCircle} onPress={() => onEdit(item)}>
                        <Image source={IMAGES?.UserPen} style={styles.icon} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconCircle} onPress={() => onDelete(item.Pt_Code)}>
                        <Image source={IMAGES?.Delete} style={[styles.icon, styles.deleteIcon]} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};


      

    const fetchMembers = async (username: string) => {
        try {
            const response = await manageMemberListAPIReq({ Username: username }).unwrap();
            if (response.SuccessFlag === 'true' && response.Message) {
                const detail = response?.Message?.[0]?.Patient_Detail;
                setMembers(detail ?? []);
                console.log(detail,"working");
                
                        const SelectedPtcode: any = await AsyncStorage.getItem('PtCode');
                        const ptCode = JSON.parse(SelectedPtcode);

                // const memberArray = response.Message[0].Patient_Detail
                // const selfDataFun = memberArray.find(item => item.Pt_Code === ptCode);
                // const selectedPtCode = selfDataFun[0]?.Pt_Code || memberArray[0]?.Pt_Code;
                // const selectedData = selfDataFun|| memberArray;
                // await AsyncStorage.setItem('PtCode', JSON.stringify(selectedPtCode));     
                // console.log(selfDataFun,memberArray,ptCode,"working3");
                 
                // await AsyncStorage.setItem('selectedUser', JSON.stringify(selfDataFun));

                
                    const memberArray = response?.Message?.[0]?.Patient_Detail || [];
                    const selfDataFun = memberArray?.find(item => item?.Pt_Code === ptCode);

                    console.log(selfDataFun, memberArray, ptCode, "working3");

                    // Store matched data or null
                    if (selfDataFun) {
                    await AsyncStorage.setItem('selectedUser', JSON.stringify(selfDataFun));
                    } else {
                    // If not found, store null safely
                    await AsyncStorage.setItem('selectedUser', JSON.stringify(null));
                    }
                    
            }
        } catch (error) {
            const errMsg = (error as any)?.data?.Message?.[0]?.Message ?? 'Failed to fetch members';
            setModalMessage(errMsg);
            console.log('Failed to fetch members:', errMsg);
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

    const initUserAndFetch = async () => {
        try {
            const userDetailsString = await AsyncStorage.getItem('userDetails');
            if (userDetailsString) {
                const userDetails = JSON.parse(userDetailsString);
                if (userDetails?.UserName) {
                    setUserDetails(userDetails.UserName);
                    fetchMembers(userDetails.UserName);
                    return;
                }
            }
            const signUpDetailsString = await AsyncStorage.getItem('userSignUpDetails');
            if (signUpDetailsString) {
                const parsed = JSON.parse(signUpDetailsString);
                if (typeof parsed === 'string') {
                    setUserDetails(parsed);
                    fetchMembers(parsed);
                } else if (parsed?.UserName) {
                    setUserDetails(parsed.UserName);
                    fetchMembers(parsed.UserName);
                }
            } else {
                console.warn('No user details found in AsyncStorage');
            }
        } catch (error) {
            console.error('Error initializing user and fetching members:', error);
        }
    };

    useEffect(() => {
        initUserAndFetch();
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (userDetails) {
                fetchMembers(userDetails);
            }
        }, [userDetails])
    );

    const handleEdit = (item: MemberItem) => {
        SetonEditOLd(true)
        navigation.navigate('AddMember', { item });
    };

    const handleExistMember = () => {
        navigation.navigate('ExistMemberSearch', {
            searchResults: route.params?.searchResults || [],
        });
    };

    const handleDelete = (id: string) => {
        
        setMemberToDelete(id);
        setConfirmationModalVisible(true);
    };

    const confirmDelete = async () => {
        SetonEditOLd(false)
        if (memberToDelete && userDetails) {
            console.log(memberToDelete,userDetails,"userDetails");
            
            try {
                const response = await deleteMemberAPIReq({
                    Username: userDetails,
                    Pt_Code: memberToDelete,
                }).unwrap();
                if (response.SuccessFlag === 'true') {
                    const apiMessage = response?.Message?.[0]?.Message;
                    // Try to translate common success messages
                    const translatedMessage = apiMessage?.includes('deleted successfully') || apiMessage?.includes('Patient deleted')
                        ? t('Patient deleted successfully')
                        : t(apiMessage) !== apiMessage ? t(apiMessage) : apiMessage;
                    setModalMessage(translatedMessage);
                    setModalVisible(true);
                    clearCart();
                    await AsyncStorage.multiRemove(['cart']);
                // const deletMember   = members.filter(m => m.Pt_Code !== memberToDelete)    
                // const matchedData = deletMember.filter(item => item.RelationShip_Code === "000");
                // const defaultSelect = matchedData.length > 0 ? matchedData[0] :  deletMember[0]
                // console.log(defaultSelect,"working3");
                                     
                // await AsyncStorage.setItem('selectedUser', JSON.stringify(defaultSelect));
                //     setMembers(members.filter(m => m.Pt_Code !== memberToDelete));
                const deletMember = members.filter(m => m.Pt_Code !== memberToDelete);
                const matchedData = deletMember.filter(item => item.RelationShip_Code === "000");

                // Check if there's a default selection or set it to null
                const defaultSelect = matchedData.length > 0 ? matchedData[0] : deletMember.length > 0 ? deletMember[0] : null;

                console.log(defaultSelect, "working3");

                // Safely store null or an object in AsyncStorage
                if (defaultSelect) {
                await AsyncStorage.setItem('selectedUser', JSON.stringify(defaultSelect));
                } else {
                // If there's no defaultSelect, clear the selectedUser
                await AsyncStorage.setItem('selectedUser', JSON.stringify(null));
                }

                // Update state
                setMembers(deletMember);
                }else{
                     setModalMessage(response?.Message?.[0]?.Message ?? '');
                }
            } catch (error) {
                console.error('Delete failed:', error);
            } finally {
                setConfirmationModalVisible(false);
                setMemberToDelete(null);
            }
        }
    };

    if (isLoading && members.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <SpinnerIndicator />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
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
                <Text style={styles.header}>{t('Manage Members')}</Text>
                </TouchableOpacity>
                <View>
                  <ContactFAB onPress={openContactUsModal} />
                </View>
            </View>

            <FlatList
                data={members}
                keyExtractor={(item) => item.Pt_Code}
                renderItem={({ item }) => (
                    <MemberCard item={item} onEdit={handleEdit} onDelete={handleDelete} />
                )}
                contentContainerStyle={{ gap: 16 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            if (userDetails) {
                                setRefreshing(true);
                                fetchMembers(userDetails).finally(() => setRefreshing(false));
                            }
                        }}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>{t('No data found')}</Text>
                    </View>
                }
            />

            <View style={styles.footer}>
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.outlineButton} onPress={handleExistMember}>
                        <Text style={styles.outlineButtonText}>{t('Add Existing Member')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.gradientButton} onPress={() => navigation.navigate('AddMember')}>
                        <LinearGradient
                            colors={THEME.BUTTON_GRADIENT_COLORS}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradient}
                        >
                            <Text style={styles.buttonText}>{t('Add New Member')}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Delete Confirmation Modal */}
            <Modal animationType="slide" transparent visible={confirmationModalVisible} onRequestClose={() => setConfirmationModalVisible(false)}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalText}>{t('Are you sure you want to delete this member?')}</Text>
                        <View style={styles.modalButtonContainer}>
                            <ConfirmGradientButton
                                title={t("Cancel")}
                                onPress={() => setConfirmationModalVisible(false)}
                                style={styles.gradientButton1}
                                noGradient={true}
                            />
                            <ConfirmGradientButton
                                title={t("Delete")}
                                onPress={confirmDelete}
                                style={styles.gradientButton1}
                    noGradient={false}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Message Modal */}
            <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalText}>{modalMessage}</Text>
                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <LinearGradient colors={THEME.BUTTON_GRADIENT_COLORS}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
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
        </SafeAreaView>
    );
};

export default ManageMemberScreen;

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
    backArrow: { width: 10, height: 16, resizeMode: 'contain', marginRight: 16 },
    header: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
    },
    card: {
        borderWidth: 1,
        borderColor: '#E4E6EF',
        borderRadius: 8,
        padding: 16,
        backgroundColor: COLOR.WHITE_COLOR,
    },
    rowWithIcons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoContainer: { flex: 1 },
    packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
    name: {
        fontSize: wp('4%'),
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
        fontWeight:'500',
        color: '#00071A',
    },
    details: {
        fontSize: wp('3%'),
        color: '#3F4254',
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
        marginTop: 4,
    },
    iconContainer: {
        flexDirection: 'row',
        gap: 10,
        marginLeft: 12,
        alignItems: 'center',
    },
    iconCircle: { backgroundColor: '#F3F4F6', borderRadius: 20, padding: 8 },
    icon: { width: 20, height: 20, tintColor: '#82869D', resizeMode: 'contain' },
    deleteIcon: { width: 16, height: 18, resizeMode: 'contain' },
    footer: { paddingVertical: 16, backgroundColor: COLOR.WHITE_COLOR },
    buttonRow: { flexDirection: 'row', justifyContent: 'space-evenly' },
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
        fontSize: FONT_SIZE.SM,
        fontFamily: FONT_FAMILY.fontFamilyWixMedium,
    },
    gradientButton: { flex: 1, marginLeft: 8, },
    gradientButton1: {
    width: wp('20%'),
    height: wp('8%'),
    borderRadius: wp('100%'),
    alignItems: 'center',
    justifyContent: 'center',
    },
    modalButtonText: { color: COLOR.WHITE_COLOR, fontFamily: FONT_FAMILY.fontFamilyWixMedium, fontSize: FONT_SIZE.SM },
    gradient: { 
        borderRadius: wp('100%'), 
        alignItems: 'center',
        justifyContent:'center',

    width: wp('45%'),
    height: wp('12%'),
    },
    buttonText: {
        color: COLOR.WHITE_COLOR,
        fontSize: FONT_SIZE.SM,
        fontFamily: FONT_FAMILY.fontFamilyWixMedium,
    },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { fontSize: FONT_SIZE.L, color: '#00071A' },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: FONT_SIZE.L, color: 'red' },
    centeredView: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalView: {
        backgroundColor: COLOR.WHITE_COLOR,
        borderRadius: 10,
        padding: 30,
        width: '80%',
        alignItems: 'center',
    },
    modalText: { marginBottom: 15, textAlign: 'center', fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium, fontSize: FONT_SIZE.M },
    modalButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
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