import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  I18nManager,
  PixelRatio,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useTranslation} from 'react-i18next';
import { useAppSettings } from '../../context/AppSettingContext';
import { getCart, addToCart, removeFromCart } from '../../utils/cartStorage';
import { useCart } from '../../context/CartContext';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import { useCartDuplicateCheckMutation } from '../../redux/service/CartDuplicateCheckService';
import { Microscope } from 'lucide-react-native';

interface PackageItem {
  Service_Name: string;
  Discount_Amount: number;
  Actual_Amount: number;
  Service_Code: string;
  recommended?: boolean;
  Amount?: number;
  Test_Count?: number;
  Prof_image?: string;
  MrpRate?: number;
}
import NoDataComponent from './NoDataComponent';
import ErrorModal from './ErrorModal';
import { IMAGES } from '../../utils/SharedImages';
import RiyalPrice from './RiyalPrice';

interface PackageSectionProps {
  filteredpackageList: any[];
  packageLoading: boolean;
}

const PackageSection: React.FC<PackageSectionProps> = ({
  filteredpackageList,
  packageLoading,
}) => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { settings } = useAppSettings();
  const [cartDuplicateCheckAPIReq, { error }] = useCartDuplicateCheckMutation();
  const [cart, setCartItems] = useState<string[]>([]);
  const { addItem, removeContext, cartItems } = useCart();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const cardWidth = useMemo(
    () => PixelRatio.roundToNearestPixel((windowWidth * 80) / 100),
    [windowWidth],
  );
  const contentMinHeight = useMemo(
    () => PixelRatio.roundToNearestPixel((windowHeight * 12) / 100),
    [windowHeight],
  );

  const fetchCartItems = async () => {
    setCartItems(cartItems.map((item: any) => item.Service_Code));
  };

  useFocusEffect(
    useCallback(() => {
      console.log("useFocusEffect");
      fetchCartItems();
    }, [cartItems]),
  );

  const handleCheckDuplicates = async (
    item: any,
  ): Promise<{ isValid: boolean; message: string }> => {
    try {
      const payload = {
        New_Service_Code: item.Service_Code,
        Service_Reg_Data: cartItems.map(i => ({
          Service_Code: i.Service_Code,
        })),
      };

      const response = await cartDuplicateCheckAPIReq(payload).unwrap();
      const isValid = response.IsDuplicate;
      const message = response.Message;

      return { isValid, message };
    } catch (err: any) {
      const errorMessage =
        err?.data?.Message ||
        'An error occurred while checking duplicates.';
      console.error('Duplicate check error:', errorMessage);
      return { isValid: false, message: errorMessage };
    }
  };

  const handleAddToCart = async (isInCart: any, item: any) => {

    if (isInCart) {
      removeContext(item.Service_Code);
      await removeFromCart(item.Service_Code);
      setCartItems(prev => prev.filter(i => i !== item.Service_Code));
    } else {

      let allowAdd = true;

      if (cartItems.length >= 1) {
        const { isValid, message } = await handleCheckDuplicates(item);

        if (isValid === 'true') {
          setErrorMessage(
            message[0]?.Message,
          );
          setShowErrorModal(true);

          allowAdd = false;
        } else {
          allowAdd = true;
        }
      }

      if (allowAdd && item.Amount > 0) {
        const cartItem = { ...item, Service_Type: 'P' as const };
        addItem(cartItem);
        await addToCart(cartItem);
        const updatedCart = await getCart();
        setCartItems(updatedCart.map((i: any) => i.Service_Code));
      } else {
        if (item.Amount <= 0) {
          setErrorMessage('Amount must be greater than 0.');
          setShowErrorModal(true);

        }
      }

    }
  };


  // const renderPackageCard = ({ item, index }: { item: any; index: number }) => {
  //   const isInCart = cart.includes(item.Service_Code);

  //   return (
  //     <TouchableOpacity
  //       onPress={() =>
  //         navigation.navigate('TestDetailsScreen' as never, { item })
  //       }
  //       key={index}
  //       style={[styles.testContainer]}>
  //       <Text
  //         numberOfLines={1}
  //         style={{ fontWeight: 'bold', fontSize: 16, color: 'black' }}>
  //         {t(item?.Service_Name) || '-'}
  //       </Text>
  //       <TouchableOpacity
  //         activeOpacity={0.8}
  //         onPress={() => { handleAddToCart(isInCart, item) }}
  //         style={styles.testContainerButton}>
  //         <LinearGradient
  //           colors={THEME.BUTTON_GRADIENT_COLORS}
  //           start={{ x: 0, y: 0 }}
  //           end={{ x: 1, y: 0 }}
  //           style={styles.addButton}>
  //           <Text style={styles.buttonText}>{isInCart ? t('Remove') : I18nManager.isRTL ? t('Add') : t('Add to Lab')}</Text>
  //         </LinearGradient>
  //        <RiyalPrice amount={item?.Amount?.toFixed(2)}/>
  //       </TouchableOpacity>
  //     </TouchableOpacity>
  //   );
  // };

  const renderPackageCard = ({ item, index }: { item: any; index: number }) => {
    console.log(item?.Suppress_Discount, 'item');
    const isInCart = cart.includes(item.Service_Code);
    const cartLine = cartItems.find(
      (c: any) => c.Service_Code === item.Service_Code,
    ) as {Amount?: number; MrpRate?: number} | undefined;
    const listAmount = item?.Amount != null ? Number(item.Amount) : 0;
    const listMrp = item?.MrpRate != null ? Number(item.MrpRate) : 0;
    const displayAmount =
      cartLine != null &&
      cartLine.Amount != null &&
      !Number.isNaN(Number(cartLine.Amount))
        ? Number(cartLine.Amount)
        : listAmount;
    const displayMrp =
      cartLine != null &&
      cartLine.MrpRate != null &&
      !Number.isNaN(Number(cartLine.MrpRate))
        ? Number(cartLine.MrpRate)
        : listMrp;
        console.log(displayAmount,displayMrp, 'displayAmount==>');
    const hasProfImage = item?.Prof_image && String(item.Prof_image).trim() !== '';
    //const showMrp = displayMrp > 0;
    const showMrp = displayMrp != null && Number(displayMrp) > displayAmount;
    const testCount = item?.Tests_Count ?? item?.Test_Count ?? 0;
    const price = displayAmount;
    const oldPrice = showMrp ? displayMrp : 0;

    return (
      <View key={index} style={[styles.cardContainer, { width: cardWidth }]}>
      <TouchableOpacity
      activeOpacity={0.9}
        style={styles.cardTouchable}
        onPress={() =>
          navigation.navigate('TestDetailsScreen' as never, { item })
        }
      >
        {/* <View style={{ backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', width: '100%', height: '50%' }}> */}
        <View style={styles.imageBlock}>
          {/* <Image
            source={hasProfImage ? { uri: String(item.Prof_image).trim() } : IMAGES.Doctors}
            style={styles.cardImage}
            resizeMode="cover"
          /> */}
          {hasProfImage ? (
              <Image
                source={{ uri: String(item.Prof_image).trim() }}
                style={styles.cardImage}
                resizeMode="stretch"
              />
            ) : (
              <Image
                source={IMAGES.Doctors}
                style={styles.cardImage}
                resizeMode="stretch"
              />
            )}
        </View>
        <View style={[styles.content, { minHeight: contentMinHeight }]}>
          <Text style={styles.title} numberOfLines={2}>
            {item?.Suppress_Discount ? (
              <Text style={styles.suppressDiscountStar}>* </Text>
            ) : null}
            {t(item?.Service_Name) || '-'}
          </Text>

          <View style={styles.subtitleRow}>
            <Text style={styles.subtitle}>{t('Samples Included')}</Text>

            {testCount > 0 && (
              <View style={[styles.badge, { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }]}>
                <Microscope size={wp('3.3')} color="#00071A" />
                <Text style={styles.badgeText}>{testCount}</Text>
              </View>
            )}
          </View>

          <View style={styles.bottomRow}>
          <View style={styles.priceRow}>
                <RiyalPrice
                  amount={displayAmount.toFixed(2)}
                  textStyle={styles.currentPriceText}
                />
                {showMrp && (
                  <View style={styles.mrpWrapper}>
                    <RiyalPrice
                      amount={displayMrp.toFixed(2)}
                      textStyle={styles.mrpStrikethrough}
                    />
                  </View>
                )}
              </View>
            {/* <View style={styles.priceContainer}>
              <Text style={styles.price}>SAR {price.toFixed(2)}</Text>
              {showMrp && oldPrice > 0 && (
                <Text style={styles.oldPrice}>SAR {oldPrice.toFixed(2)}</Text>
              )}
            </View> */}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleAddToCart(isInCart, item)}
                style={styles.addToCartButton}>
                <Text style={styles.addToCartButtonText}>
                  {isInCart
                    ? t('Remove')
                    : I18nManager.isRTL
                      ? t('Add To Cart')
                      : t('Add To Cart')}
                </Text>
              </TouchableOpacity>

            {/* <TouchableOpacity
              style={styles.button}
              onPress={() => handleAddToCart(isInCart, item)}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{isInCart ? t('Remove') : I18nManager.isRTL ? t('Add') : t('Add to Lab')}</Text>
            </TouchableOpacity> */}
          </View>
        </View>
      </TouchableOpacity>
      </View>
    );
  };

  return (
    <>
      <FlatList
        data={filteredpackageList}
        renderItem={({ item }) => {
          const packageData = item?.data?.[0] || [];
          const isSingleCard = packageData.length === 1;
          const isArabic = I18nManager.isRTL;
          const shouldCenter = isSingleCard && isArabic;
          
          return (
            <View style={{ marginTop: 20, marginHorizontal: 10 }}>
              <Text style={styles.titleText}>{t(item?.title)}</Text>
              <FlatList
                data={packageData}
                keyExtractor={(item: any, index: number) =>
                  `package-${item?.Service_Code}-${index}`
                }
                renderItem={renderPackageCard}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={shouldCenter ? styles.centerSingleCard : undefined}
              />
            </View>
          );
        }}
        keyExtractor={(item, index) => `testPackage-${item?.title}-${index}`}
        ListEmptyComponent={packageLoading ? null : <NoDataComponent />}
        contentContainerStyle={{ paddingBottom: 400 }}
        showsVerticalScrollIndicator={false}
      />
      <ErrorModal
        visible={showErrorModal}
        message={errorMessage}
        onClose={() => setShowErrorModal(false)}
      />
    </>
  );
};

export default PackageSection;

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  sectionTitle: {
    color: '#00071A',
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
    marginHorizontal: wp('3%'),
    marginTop: hp('2.5%'),
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scrollRow: {
    paddingHorizontal: wp('2%'),
    marginVertical: hp('1.5%'),
  },
  packageCard: {
    width: wp('60%'),
    marginHorizontal: wp('2%'),
    padding: wp('4%'),
    backgroundColor: '#C8DFFF',
    borderRadius: wp('3%'),
    flexDirection: 'row',
    position: 'relative',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    width: '100%',
    fontSize: wp('4.7%'),
    letterSpacing: 0,
    fontWeight: '600',
    color: '#00071A',
    marginBottom: wp('1%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  suppressDiscountStar: {
    color: 'red',
    fontWeight: '700',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addButton: {
    borderRadius: 100,
    minWidth: width * 0.32,
    paddingHorizontal: 6,
    height: width * 0.07,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // buttonText: {
  //   color: 'white',
  //   fontSize: wp('3%'),
  //   fontWeight: 600,
  //   textAlign: 'center',
  // },
  // price: {
  //   flexDirection:"row",
  //   fontSize: wp('4%'),
  //   fontWeight: 'bold',
  //   color: '#000',
  //   fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  // },
   pricetext: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  cardContainer: {
    marginTop: 15,
    marginRight: 20,
    marginLeft: 5,
    marginBottom: 4,
    backgroundColor: '#fff',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    overflow:Platform.OS === 'ios' ? 'visible' : 'hidden',
  },
  cardTouchable: {
    flexDirection: 'column',
  },
  imageBlock: {
    marginHorizontal: 7,
    marginTop: 7,
    marginBottom: 4,
    aspectRatio: 1.75,
    backgroundColor: '#f0f0f0',
    padding: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    resizeMode: 'stretch',
  },
  cardContent: {
    paddingHorizontal: 14,
    //paddingTop: 8,
    paddingBottom: 10,
    //minHeight: 120,
  },
  packageTitle: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#000',
    //marginBottom: 6,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  serviceDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    //marginBottom: 12,
    flexWrap: 'wrap',
  },
  serviceDetail: {
    fontSize: 14,
    color: '#5a5a5a',
    marginRight: 8,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  testCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    //backgroundColor: '#E8EEF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  testCountIcon: {
    width: 14,
    height: 14,
    marginRight: 5,
    opacity: 0.85,
  },
  testCountText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  priceAndButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    //backgroundColor:'red',
    //minHeight: 44,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  currentPriceText: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#000',
  },
  mrpWrapper: {
    marginLeft: 8,
  },
  mrpStrikethrough: {
    textDecorationLine: 'line-through',
    fontSize: 13,
    color: '#888',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  addToCartButton: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 38,
  },
  addToCartButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
    width: '100%',
    textAlign: 'left'
  },
    riyalIcon: {
    width: 16,
    height: 16,
    marginRight:4
   
  },
  centerSingleCard: {
    flexGrow: 1,
    justifyContent: 'flex-start',
  },

  card: {
    width: wp('72%'),
    height: wp('72%'),
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 0.3,
    borderColor: '#3F425426',
    overflow: "hidden",
    marginVertical: 10,
    //marginHorizontal: 12,
    elevation: 3, // Android shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  image: {
    width: "100%",
    height: '95%',
    resizeMode: "cover",
    borderRadius: 8,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    width: '100%',
    marginTop: 4,
  },
  subtitle: {
    fontSize: wp('3.3%'),
    color: "#6B7280",
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '400',
    letterSpacing: 0,
    // lineHeight: 25,
    textAlign:'center'
  },
  badge: {
    width: wp('13%'),
    backgroundColor: "COLOR.PRIMARY_BUTTON_LIGHT_COLOR",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: wp('3%'),
    color: "#00071A",
    fontWeight: "400",
    fontFamily: FONT_FAMILY?.fontFamilyAnekLatinRegular,
    // lineHeight: 20,
    letterSpacing: 0
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: '100%',
    marginTop: 8,
  },
  // priceContainer: {
  //   flexDirection: "row",
  //   alignItems: "center",
  // },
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
    fontSize: wp('2.8%'),
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textDecorationLine: "line-through",
  },
  button: {
    backgroundColor: "#1F3A8B",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
    marginBottom: 15
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: wp('3%'),
    fontWeight: 400,
    textAlign: 'center',
    letterSpacing: 0,
    fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular
  },
});
