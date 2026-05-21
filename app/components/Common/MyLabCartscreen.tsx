import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ImageSourcePropType,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useTranslation} from 'react-i18next';
import {getCart, removeFromCart, saveCart} from '../../utils/cartStorage';
import {ICONS, IMAGES} from '../../utils/SharedImages';
import {useCart} from '../../context/CartContext';
import {useAppSettings} from '../../context/AppSettingContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import {deleteDocumentImage, getAllSavedImages} from '../../utils/fileHelper';
import RiyalPrice from './RiyalPrice';
import { Microscope } from 'lucide-react-native';
import { useOrganMutation } from '../../redux/service/OrganListService';
import { useServiceDetailsMutation } from '../../redux/service/ServiceDetailsService';
import { usePackageMutation } from '../../redux/service/PackageListService';
import ContactFAB from './ContactFAB';
import ContactUsModal, { ContactDetails } from './ContactUsModal';
import { useContactUsMutation } from '../../redux/service/ContactUsService';
import { getLangData } from '../../utils/ConfigStorage';

type CartItem = {
  Service_Code: string;
  Service_Name: string;
  T_Bill_Amount?: number;
  Organ_Code?: string;
  Organ_Name?: string;
  Service_Type?: 'P' | 'T';
  Amount?: number;
  Result?: string;
  Suppress_Discount?: boolean;
  Prof_image?: string;
  MrpRate?: number;
  Tests_Count?: number;
  About_Service?: string;
};

/**
 * Fields to sync from Package List / Service Details so cart matches Home & booking lists
 * (patient-specific Amount from Package API, not only generic service details).
 */
const PRICING_SYNC_KEYS = [
  'Amount',
  'MrpRate',
  'Actual_Amount',
  'Discount_Amount',
  'T_Bill_Amount',
  'T_Net_Amount',
  'Original_Amount',
  'Scheme_Amount',
  'Suppress_Discount',
  'Tests_Count',
  'Service_Name',
  'Result',
  'About_Service',
  'Prof_image',
  'Organ_Name',
  'Organ_Code',
] as const;

function mergeCartItemWithApiRow(
  stored: CartItem,
  fresh: Record<string, unknown> | undefined,
): CartItem {
  if (!fresh) return stored;
  const next: CartItem = {...stored};
  for (const key of PRICING_SYNC_KEYS) {
    const v = fresh[key as string];
    if (v !== undefined && v !== null) {
      (next as Record<string, unknown>)[key] = v;
    }
  }
  return next;
}

function packageListNoData(result: any): boolean {
  return (
    result?.SuccessFlag === 'false' &&
    result?.Code === 404 &&
    result?.Message?.[0]?.Message === 'No data found.'
  );
}

/** Same pricing source as PackagesComponent / IndividualtestsComponent (Firm + patient context). */
async function fetchListRowForCartItem(
  item: CartItem,
  packageAPIReq: (body: any) => any,
): Promise<Record<string, unknown> | null> {
  const SelectedFirmNo = await AsyncStorage.getItem('FirmNo');
  const parsedFirmNo = SelectedFirmNo ? JSON.parse(SelectedFirmNo) : null;
  const selectedUser = await AsyncStorage.getItem('selectedUser');
  const parsedUser = selectedUser ? JSON.parse(selectedUser) : null;

  const isPackage = item.Service_Type === 'P';
  const searchValues = [item.Service_Code, item.Service_Name].filter(
    (s): s is string => typeof s === 'string' && String(s).trim() !== '',
  );

  for (const searchText of searchValues) {
    const body: Record<string, unknown> = {
      Firm_No: parsedFirmNo,
      Service_Type: isPackage ? 'P' : 'T',
      Search_Text: searchText,
      Client_Type: 'S',
      Ref_Type: 'S',
      Ref_Code: '00000000',
      Coverage_Percent: '0',
      Offer_Amount: '1',
      Organ_Code: isPackage ? '' : item.Organ_Code ?? '',
      Start_Index: 0,
      Page_Count: 100,
      ServiceFilter: isPackage ? 'P' : 'T',
    };
    if (parsedUser) {
      body.Gender_Code = parsedUser?.Pt_Gender_Code;
      body.Pt_Code = parsedUser?.Pt_Code;
      body.Nationality = parsedUser?.Pt_Nationality;
      body.Discount_Percentage = parsedUser?.Discount_Percentage;
    }

    try {
      const result = await packageAPIReq(body).unwrap();
      if (packageListNoData(result)) continue;
      const rows = Array.isArray(result?.Message) ? result.Message : [];
      const match = rows.find(
        (r: {Service_Code?: string}) => r.Service_Code === item.Service_Code,
      );
      if (match) return match as Record<string, unknown>;
    } catch {
      continue;
    }
  }
  return null;
}

const MyLabCartscreen = () => {
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const navigation = useNavigation();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [ptCode, setPtCode] = useState(null);
  const [isStar, setIsStar] = useState(false)
  const [organList, setOrganList] = useState([]);
  const [organAPIReq] = useOrganMutation();
  const [packageAPIReq] = usePackageMutation();
  const [serviceDetailsAPIReq] = useServiceDetailsMutation();
  const {removeContext, removePrescriptions, replaceCart} = useCart();
  const cartRefreshSeq = useRef(0);
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
  const [contactUsAPIReq] = useContactUsMutation();
  const [expandedServiceCode, setExpandedServiceCode] = useState<string | null>(null);

  console.log(organList, 'organList',cartItems);

  useEffect(() => {
    const fetchPtCode = async () => {
      try {
        const code = await AsyncStorage.getItem('PtCode');
        console.log(code, 'code');

        setPtCode(code);
      } catch (error) {
        console.error('Failed to load PtCode:', error);
      }
    };

    fetchPtCode();
    getAllPrescription();
  }, []);

  useEffect(() => {
    const fetchOrganList = async () => {
      try {
        const result = await organAPIReq({ServiceType: 'T'}).unwrap();
        console.log(result?.Message, 'fetch organ');

        setOrganList(result?.Message);
       // setLoading(false);
      } catch (err) {
        console.log('Failed to fetch organ list:', err);
        //setLoading(false);
      }
    };
    fetchOrganList();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const seq = ++cartRefreshSeq.current;
      let cancelled = false;

      const loadAndRefreshCart = async () => {
        const cart = await getCart();
        if (cancelled || seq !== cartRefreshSeq.current) return;

        checkStar(cart);

        if (!cart.length) {
          setCartItems([]);
          return;
        }

        setCartItems(cart);

        try {
          const updated = await Promise.all(
            cart.map(async (item: CartItem) => {
              try {
                const listRow = await fetchListRowForCartItem(
                  item,
                  packageAPIReq,
                );
                if (listRow) {
                  return mergeCartItemWithApiRow(item, listRow);
                }

                const result = await serviceDetailsAPIReq({
                  Service_Code: item.Service_Code,
                }).unwrap();
                const failed =
                  result?.SuccessFlag === 'false' ||
                  result?.SuccessFlag === false;
                if (failed) {
                  return item;
                }
                const fresh = result?.Message?.[0] as
                  | Record<string, unknown>
                  | undefined;
                return mergeCartItemWithApiRow(item, fresh);
              } catch {
                return item;
              }
            }),
          );

          if (cancelled || seq !== cartRefreshSeq.current) return;

          checkStar(updated);
          setCartItems(updated);
          await saveCart(updated);
          replaceCart(updated);
        } catch (e) {
          console.log('Cart price refresh failed:', e);
        }
      };

      loadAndRefreshCart();

      return () => {
        cancelled = true;
      };
    }, [packageAPIReq, serviceDetailsAPIReq, replaceCart]),
  );

  const checkStar = (cart) => {
    const isStar = cart?.some(item => item?.Suppress_Discount === true);
        setIsStar(isStar)
  }
  const getAllPrescription = async () => {
    const allPrescription = await getAllSavedImages();
    setPrescriptions(allPrescription);
  };

  const removeItem = async (serviceCode: string) => {
    await removeFromCart(serviceCode);
    removeContext(serviceCode);
    const updatedCart = await getCart();
    checkStar(updatedCart)
    setCartItems(updatedCart);
  };

  const cardMinHeight = 88; // Fixed height for compact two-row test card (matches IndividualtestsSection)

  const renderItem = ({item}: {item: CartItem}) => {
    /* Service_Type === 'P' → current design (Package card); !== 'P' → reference design (Test card with isP/organ) */
    if (item?.Service_Type === 'P') {
      return (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('TestDetailsScreen' as never, {item} as never)
          }
          activeOpacity={0.8}
          style={{
            backgroundColor: '#fff',
            flexDirection: 'row',
            width: wp('92%'),
            height: wp('25%'),
            alignSelf: 'center',
            borderRadius: 8,
            borderColor: '#E4E6EF',
            borderWidth: 0.5,
            marginBottom: hp('2%'),
          }}>
          <View style={{ width: '30%', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
            <Image
              source={item?.Prof_image ? {uri: item?.Prof_image} : IMAGES.Doctors}
              style={{ width: wp('25%'), height: wp('20%'), borderRadius: 10 }}
              resizeMode="cover"
            />
          </View>
          <View style={{ width: '70%', height: '100%', flexDirection: 'column', paddingRight: 5, paddingVertical: '2.5%' }}>
            <View style={{ height: '35%' }}>
              <Text style={{
                color: '#00071A',
                fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
                fontWeight: '600',
                fontSize: wp('4%'),
                letterSpacing: 0,
              }}>
                {item?.Suppress_Discount ? <Text style={styles.suppressStar}>* </Text> : null}
                {item?.Service_Name}
              </Text>
            </View>
            <View style={{ height: '65%', width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'column', width: '65%', height: '100%' }}>
                <View style={{ flexDirection: 'row', height: '50%', width: '100%' }}>
                  <View>
                    <Text style={{
                      fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
                      fontWeight: '400',
                      fontSize: wp('3%'),
                      letterSpacing: 0,
                      textAlign: 'center',
                      color: '#3F4254',
                    }}>
                      {t('Samples Included')}
                    </Text>
                  </View>
                  <View>
                    <View style={[styles.badge, { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }]}>
                      <Microscope size={wp('3')} color="#00071A" />
                      <Text style={styles.badgeText}>{item?.Tests_Count ?? 0}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', height: '50%', width: '100%' }}>
                  <RiyalPrice amount={String((item?.Amount ?? 0).toFixed(2))} />
                  {item?.MrpRate != null &&
                    Number(item.MrpRate) > (item?.Amount ?? 0) && (
                    // <Text style={styles.oldPrice}>SAR {Number(item.MrpRate).toFixed(0)}</Text>
                    <RiyalPrice amount={String((item?.MrpRate ?? 0).toFixed(2))} textStyle={styles.oldPrice} />
                  )}
                </View>
              </View>
              <TouchableOpacity
                onPress={() => removeItem(item.Service_Code)}
                style={[styles.removeButtonP, {backgroundColor: COLOR.PRIMARY_BUTTON_COLOR}]}>
                <Text style={[styles.removeButtonPText, {color: COLOR.PRIMARY_BUTTON_TEXT_COLOR}]}>{t('Remove')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    /* Service_Type !== 'P' → same design as IndividualtestsSection (test card: two rows, no image) */
    const expandedKey = `${item.Service_Code}_${item.Organ_Code ?? ''}`;
    const isExpanded = expandedServiceCode === expandedKey;

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('TestDetailsScreen' as never, {item} as never)
        }
        activeOpacity={0.8}
        style={[styles.testCard, {minHeight: cardMinHeight}]}>
        <View style={styles.testCardContent}>
          <View style={styles.testInfo}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.testName} numberOfLines={2}>
                {item?.Suppress_Discount ? <Text style={styles.suppressStar}>* </Text> : null}
                {item?.Service_Name}
              </Text>
              <TouchableOpacity
                style={[styles.addToCartButton, {backgroundColor: COLOR.PRIMARY_BUTTON_COLOR}]}
                onPress={e => {
                  e.stopPropagation();
                  removeItem(item.Service_Code);
                }}>
                <Text style={[styles.addToCartButtonText, {color: COLOR.PRIMARY_BUTTON_TEXT_COLOR}]}>{t('Remove')}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.priceRow}>
              <View style={styles.priceWrap}>
                <RiyalPrice
                  amount={String((item?.Amount ?? 0).toFixed(2))}
                  textStyle={styles.testPriceBold}
                />
              </View>
              {!!item?.About_Service && (
                <TouchableOpacity
                  style={styles.moreButton}
                  activeOpacity={0.8}
                  onPress={e => {
                    e.stopPropagation();
                    setExpandedServiceCode(prev =>
                      prev === expandedKey ? null : expandedKey,
                    );
                  }}>
                  <Text style={styles.moreButtonText}>
                    {isExpanded ? `${t('Less')} ▲` : `${t('More')} ▼`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            {isExpanded && !!item?.About_Service && (
              <View style={styles.accordionContainer}>
                <Text style={styles.accordionTitle}>{t('About Test')}</Text>
                <Text style={styles.accordionText}>{item.About_Service}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const getTotalCartValue = cartItems.reduce((acc, item) => {
    const base = parseFloat(item?.Amount || 0);
    return acc + base;
  }, 0);
  const removeImage = (index: number, image) => {
    deleteDocumentImage(image);
    removePrescriptions(index);
    setPrescriptions(prev => prev.filter((_, i) => i !== index));
  };
  const isBookingDisabled = cartItems.length <= 0 && prescriptions.length <= 0;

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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            {t('<') == '<' ? (
              <ICONS.LeftIcon width={20} height={20} />
            ) : (
              <ICONS.RightIcon width={20} height={20} />
            )}

            <Text style={styles.headerTitle}>{t('My Cart')}</Text>
          </TouchableOpacity>
        </View>
        <ContactFAB onPress={openContactUsModal} />
      </View>

      <View style={styles.content}>
        {cartItems.length <= 0 && prescriptions.length <= 0 ? (
          <Text style={{textAlign: 'center'}}>{t('No items in cart')}</Text>
        ) : (
          <>
            <View style={styles.imagePreviewContainer}>
              {prescriptions.map((img, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <Image source={{uri: img.uri}} style={styles.previewImage} />
                  <TouchableOpacity
                    style={styles.removeIcon}
                    onPress={() => removeImage(index, img)}>
                    <Text style={styles.removeIconText}>❌</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <FlatList
              data={cartItems}
              keyExtractor={item => item.Service_Code}
              renderItem={renderItem}
              contentContainerStyle={styles.pb50}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
      <View
        style={{
          flexDirection:"row",
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: hp('1%')
        }}>
        <Text
          style={{
            fontWeight: 'medium',
            fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
            color: '#00071a',
            fontSize: wp('4'),
          }}>
          {`${t('Total cart value')} `}
        </Text>
              <RiyalPrice amount={String(getTotalCartValue)} />
      </View>
      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('BookingTest')}>
          <Text style={styles.addButtonText}>{t('Add Test')}</Text>
        </TouchableOpacity>

        <LinearGradient
          colors={
            isBookingDisabled
              ? ['#ccc', '#ccc']
              : THEME.BUTTON_GRADIENT_COLORS
          }
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={[styles.gradientButton, isBookingDisabled && {opacity: 0.5}]}>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate('AppointmentBooking')}
            disabled={isBookingDisabled}
            activeOpacity={!isBookingDisabled ? 0.7 : 1}>
            <Text
              style={[
                styles.bookButtonText,
                isBookingDisabled && {color: '#999'},
              ]}>
              {t('Book Now')}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
      {/* {isStar&&
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: hp('1%'),
        }}>
        <Text
          style={{
            fontWeight: 'regular',
            fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
            color: '#d9524f',
            fontSize: wp('3%'),
            lineHeight: 18,
          }}>
          {t('Note * Indicates non discounted test')}
        </Text>
      </View>
      } */}
      <ContactUsModal
        visible={isContactModalVisible}
        loading={isContactLoading}
        contactDetails={contactDetails}
        onClose={() => setIsContactModalVisible(false)}
      />
    </SafeAreaView>
  );
};

export default MyLabCartscreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2%'),
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    backgroundColor: 'white',
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: wp('1%'),
    flexDirection: 'row',
    justifyContent: 'center',
    columnGap: 10,
  },
  headerTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  content: {
    flex: 1,
    marginTop: hp('1%'),
    paddingHorizontal: wp('4%'),
  },
  testCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: hp('2%'),
    paddingVertical: wp('2.5%'),
    paddingHorizontal: wp('1.3%'),
    borderWidth: 1,
    borderColor: '#e4e6ef',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    minHeight: 88,
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  priceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testPriceBold: {
    fontWeight: '700',
    color: '#00071a',
  },
  addToCartButton: {
    backgroundColor: '#1F3A8B',
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1%'),
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartButtonText: {
    fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
    fontWeight: '400',
    fontSize: wp('3%'),
    letterSpacing: 0,
    color: '#FFFFFF',
  },
  cardLeftBlock: {
    width: wp('20%'),
    height: wp('20%'),
    marginRight: wp('4%'),
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardLeftBlockCircle: {
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  cardImageCircle: {
    borderRadius: 999,
  },
  cardImagePlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  testInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp('0.6%'),
  },
  testName: {
    flex: 1,
    fontSize: wp('4.2%'),
    color: '#00071a',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    textAlign: 'left',
  },
  suppressStar: {
    color: 'red',
    fontSize: wp('3%'),
    fontWeight: 'bold',
    paddingRight: wp('1%'),
  },
  serviceDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('0.5%'),
  },
  serviceDetail: {
    fontSize: wp('3.5%'),
    color: '#5a5a5a',
    marginRight: wp('2%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  testCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testCountIcon: {
    width: 14,
    height: 14,
    marginRight: 4,
    opacity: 0.85,
  },
  testCountText: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent:'space-between',
    //alignItems: 'center',
    flexWrap: 'wrap',
  },
  mrpStrikethrough: {
    textDecorationLine: 'line-through',
    fontSize: wp('3.5%'),
    color: '#888',
    marginLeft: wp('2%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testPrice: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  divider: {
    width: 1,
    height: hp('2.5%'),
    backgroundColor: '#00071a',
    marginHorizontal: wp('2%'),
  },
  resultTime: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  removeButton: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1%'),
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonIcon: {
    width: 20,
    height: 20,
    tintColor: '#fff',
  },
  removeButtonP: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1%'),
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonPText: {
    fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
    fontWeight: '400',
    fontSize: wp('3%'),
    letterSpacing: 0,
    color: COLOR.PRIMARY_BUTTON_TEXT_COLOR,
  },
  moreButton: {
    //backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    // paddingHorizontal: wp('3.5%'),
    // paddingVertical: hp('1%'),
    // borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginTop: hp('0.5%'),
  },
  moreButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3.5%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  accordionContainer: {
    marginTop: hp('1%'),
    paddingTop: hp('0.5%'),
    borderTopWidth: 1,
    borderTopColor: '#e4e6ef',
  },
  accordionTitle: {
    fontSize: wp('3.5%'),
    fontWeight: '600',
    color: '#00071a',
    marginBottom: hp('0.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  accordionText: {
    fontSize: wp('3%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  bottomButtons: {
    flexDirection: 'row',
    padding: wp('4%'),
    backgroundColor: '#fff',
  },
  addButton: {
    flex: 1,
    height: hp('6%'),
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp('2%'),
  },
  addButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('4%'),
    fontWeight: '600',
    lineHeight: 18,
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
  },
  gradientButton: {
    flex: 1,
    borderRadius: 25,
    overflow: 'hidden',
    marginLeft: wp('2%'),
  },
  bookButton: {
    height: hp('6%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: '600',
    lineHeight: 18,
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
  },

  imagePreviewContainer: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
    flexWrap: 'wrap',
  },
  imageWrapper: {
    position: 'relative',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeIcon: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 2,
    elevation: 2,
  },
  removeIconText: {
    fontSize: 14,
  },
  pb50: {
    paddingBottom: 50
  },
  price: {
    fontWeight: "700",
    color: "#000000",
    marginRight: 8,
    fontSize: wp('4%'),
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  oldPrice: {
    fontWeight: "400",
    color: "#000000",
    marginRight: 8,
    fontSize: wp('3%'),
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textDecorationLine: "line-through",
  },
  badge: {
    width: wp('10%'),
    backgroundColor: "COLOR.PRIMARY_BUTTON_LIGHT_COLOR",
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 6,
  },
  badgeText: {
    fontSize: wp('2.5%'),
    color: "#00071A",
    fontWeight: "400",
    fontFamily: FONT_FAMILY?.fontFamilyAnekLatinRegular,
    // lineHeight: 20,
    letterSpacing: 0
  },
});
