import React, {useCallback, useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
  ListRenderItem,
  FlatList,
  Animated,
  Alert,
  I18nManager,
  Modal,
  Pressable,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useTranslation} from 'react-i18next';
import {useAppSettings} from '../../context/AppSettingContext';
import {addToCart, getCart, removeFromCart} from '../../utils/cartStorage';
import {useCart} from '../../context/CartContext';
import {FONT_FAMILY, COLOR} from '../../utils/Constants';
import NoDataComponent from './NoDataComponent';
import { useCartDuplicateCheckMutation } from '../../redux/service/CartDuplicateCheckService';
import ErrorModal from './ErrorModal';
import RiyalPrice from './RiyalPrice';
import {IMAGES} from '../../utils/SharedImages';


const ShimmerView = ({style, children}: {style: any; children: any}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startAnimation();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <Animated.View style={[style, {opacity}]}>
      {children}
    </Animated.View>
  );
};

// Shimmer Placeholder for Individual Test Card
const TestCardShimmer = () => {
  return (
    <View style={styles.content}>
      <View style={styles.testCard}>
        <View style={styles.testCardContent}>
          <View style={styles.testInfo}>
            <View style={styles.cardTitleRow}>
              <ShimmerView style={styles.shimmerTitleText}>
                <View />
              </ShimmerView>
              <ShimmerView style={styles.shimmerAddToCartButton}>
                <View />
              </ShimmerView>
            </View>
            <View style={styles.shimmerPriceRow}>
              <ShimmerView style={styles.shimmerPriceText}>
                <View />
              </ShimmerView>
              <ShimmerView style={styles.shimmerMoreButton}>
                <View />
              </ShimmerView>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

// Shimmer Placeholder for Section
const SectionShimmer = () => {
  return (
    <View style={{marginTop: 20, marginHorizontal: 10}}>
      <ShimmerView style={styles.shimmerSectionTitle}>
        <View />
      </ShimmerView>
      <FlatList
        data={[1, 2, 3]} // Show 3 shimmer cards
        renderItem={() => <TestCardShimmer />}
        scrollEnabled={false}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `shimmer-${index}`}
      />
    </View>
  );
};

// Main Shimmer Placeholder
const MainShimmerPlaceholder = () => {
  return (
    <FlatList
      data={[1, 2, 3]} // Show 3 shimmer sections
      renderItem={() => <SectionShimmer />}
      scrollEnabled={false}
      keyExtractor={(item, index) => `shimmer-section-${index}`}
      contentContainerStyle={{paddingBottom: 400}}
      showsVerticalScrollIndicator={false}
    />
  );
};

type IndividualtestsSectionProps = {
  organList: { Org_Code: string; Image_Path: string }[];
  filteredIndividualTestPackageList: any[];
  testLoading: boolean;
  loadingMore: boolean;
  onEndReached: () => void;
};

const IndividualtestsSection = ({
  organList,
  filteredIndividualTestPackageList,
  testLoading,
  loadingMore,
  onEndReached,
}: IndividualtestsSectionProps) => {
  const navigation = useNavigation();
  type Test = {
    Service_Code: string;
    resultTime: string;
    images: ImageSourcePropType;
    Service_Name: string;
    Discount_Amount: number;
    Actual_Amount: number;
    Amount: number;
    Result: string;
    Organ_Code: string;
    Suppress_Discount?: boolean;
  };

  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const [cart, setCartItems] = useState<string[]>([]);
  const {addItem, removeContext, cartItems} = useCart();
  const [cartDuplicateCheckAPIReq, {error}] = useCartDuplicateCheckMutation();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [expandedServiceCode, setExpandedServiceCode] = useState<string | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipServiceName, setTooltipServiceName] = useState('');

  // Sync cart codes from cartItems context
  const fetchCartItems = async () => {
    setCartItems(cartItems.map((item: any) => item.Service_Code));
  };

  useFocusEffect(
    useCallback(() => {
      fetchCartItems();
    }, [cartItems]),
  );


const handleCheckDuplicates = async (
         item: any,
       ): Promise<{isValid: boolean; message: string}> => {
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

           return {isValid, message};
         } catch (err: any) {
           const errorMessage =
             err?.data?.Message ||
             'An error occurred while checking duplicates.';
           console.error('Duplicate check error:', errorMessage);
           return {isValid: false, message: errorMessage};
         }
       };

  const SubmiteToCart = async (item: any) => {
    const isAlreadySelected = cart.includes(item.Service_Code);

    if (isAlreadySelected) {
      removeContext(item.Service_Code);
      await removeFromCart(item.Service_Code);
      setCartItems(prev => prev.filter(code => code !== item.Service_Code));
    } else {
      let allowAdd = true;

      if (cartItems.length >= 1) {
        const {isValid, message} = await handleCheckDuplicates(item);

        if (isValid === 'true') {
           setErrorMessage(message[0]?.Message || 'This item already exists in the cart.');
           setShowErrorModal(true);
          // Alert.alert(
          //   'Error',
          //   message[0]?.Message || 'This item already exists in the cart.',
          //   [{text: 'OK', style: 'destructive'}],
          //   {cancelable: true},
          // );
          allowAdd = false;
        } else {
          allowAdd = true;
        }
      }

      if (allowAdd && item.Amount > 0) {
        const cartItem = { ...item, Service_Type: 'T' as const };
        addItem(cartItem);
        await addToCart(cartItem);

        const updatedCart = await getCart();
        setCartItems(updatedCart.map((i: any) => i.Service_Code));
      } else {
        if (item.Amount <= 0) {
          setErrorMessage('Amount must be greater than 0.');
           setShowErrorModal(true);
          // Alert.alert(
          //   'Error',
          //   'Amount must be greater than 0.',
          //   [{text: 'OK', style: 'destructive'}],
          //   {cancelable: true},
          // );
        }
      }
    }
  };

  const cardMinHeight = 91; // Fixed height for compact two-row card

  const renderItem: ListRenderItem<Test> = ({item}: {item: Test}) => {
    const isAlreadySelected = cart.includes(item.Service_Code);
    const expandedKey = `${item.Service_Code}_${item.Organ_Code ?? ''}`;
    const isExpanded = expandedServiceCode === expandedKey;
    const cartLine = cartItems.find(
      (c: any) => c.Service_Code === item.Service_Code,
    ) as {Amount?: number} | undefined;
    const displayAmount =
      cartLine != null &&
      cartLine.Amount != null &&
      !Number.isNaN(Number(cartLine.Amount))
        ? Number(cartLine.Amount)
        : Number(item?.Amount ?? 0);

    return (
      <TouchableOpacity
        style={styles.content}
        onPress={() =>
          navigation.navigate('TestDetailsScreen' as never, {item} as never)
        }
        onLongPress={() => {
          setTooltipServiceName(t(item.Service_Name));
          setTooltipVisible(true);
        }}
        activeOpacity={0.8}
        delayLongPress={400}>
        <View
          key={t(item.Service_Code)}
          style={[styles.testCard, {minHeight: cardMinHeight}, isAlreadySelected && styles.testCardSelected]}>
          <View style={styles.testCardContent}>
            <View style={styles.testInfo}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.testName} numberOfLines={2}>
                  {item?.Suppress_Discount ? <Text style={styles.suppressStar}>* </Text> : null}
                  {t(item.Service_Name)}
                </Text>
                <TouchableOpacity
                  style={styles.addToCartButton}
                  onPress={e => {
                    e.stopPropagation();
                    SubmiteToCart(item);
                  }}>
                  <Text style={styles.addToCartButtonText}>
                    {isAlreadySelected ? t('Remove') : t('Add To Cart')}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.priceRow}>
                <View style={styles.priceWrap}>
                  <RiyalPrice
                    amount={String(displayAmount.toFixed(2))}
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
        </View>
      </TouchableOpacity>
    );
  };

  // Show shimmer while loading
  if (testLoading) {
    return <MainShimmerPlaceholder />;
  }

  return (
    <>
      <FlatList
        data={filteredIndividualTestPackageList}
        renderItem={({item}) => {
        return (
        <View style={{marginTop: 20, marginHorizontal: wp('2%')}}>
              <Text style={styles.titleText}>{t(item?.title)}</Text>
              <FlatList
                data={item?.data?.[0]}
                keyExtractor={(item: any, index: number) =>
                  `package-${item?.Service_Code}-${index}`
                }
                renderItem={renderItem}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pb30}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.6}
              />
            </View>
          );
        }}
        keyExtractor={(item, index) => `testPackage-${item?.title}-${index}`}
        ListEmptyComponent={testLoading ? null : <NoDataComponent />}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loaderWrap}>
              <Text style={styles.loaderText}>{t('Loading more...')}</Text>
            </View>
          ) : null
        }
        contentContainerStyle={{paddingBottom: 400}}
        showsVerticalScrollIndicator={false}
      />
      <ErrorModal
        visible={showErrorModal}
        message={errorMessage}
        onClose={() => setShowErrorModal(false)}
      />
      <Modal
        visible={tooltipVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTooltipVisible(false)}>
        <Pressable
          style={styles.tooltipBackdrop}
          onPress={() => setTooltipVisible(false)}>
          <View style={styles.tooltipBubble}>
            <Text style={styles.tooltipText}>{tooltipServiceName}</Text>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    
    
    
  },
  sectionTitle: {
    color: '#00071A',
    fontSize: hp('2.2%'),
    fontWeight: 'bold',
    marginHorizontal: wp('1%'),
    //marginTop: hp('2.5%'),
    
    
    
  },
  loaderWrap: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    color: '#6B7280',
    fontSize: wp('3.2%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  scrollRow: {
    paddingHorizontal: wp('2%'),
    marginVertical: hp('1.5%'),
  },
  testCard: {
    width: wp('80%'),
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e4e6ef',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    minHeight: 91,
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
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.8%'),
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartButtonText: {
    fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
    fontWeight: '600',
    fontSize: wp('3.2%'),
    color: '#FFFFFF',
  },
  cardLeftBlock: {
    width: wp('12%'),
    height: wp('12%'),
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
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
   
  },
  testPrice: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  removeButtonP: {
    backgroundColor: '#1F3A8B',
    paddingHorizontal: wp('1.5%'),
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
    color: '#FFFFFF',
  },
  moreButton: {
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
  content: {
    width: wp('80%'),
    marginTop: 15,
    marginRight: 20,
    marginLeft: 5,
    marginBottom: 4,
  },
  testCardSelected: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderWidth: 1,
  },
  // Shimmer specific styles
  shimmerTextLarge: {
    height: wp('4%'),
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    width: '80%',
  },
  shimmerTitleText: {
    flex: 1,
    height: wp('4.2%'),
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginRight: wp('2.5%'),
  },
  shimmerTextSmall: {
    height: wp('3.5%'),
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    width: '40%',
  },
  shimmerPriceText: {
    width: wp('18%'),
    height: wp('3.8%'),
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  shimmerPriceRow: {
    marginTop: hp('0.5%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shimmerAddToCartButton: {
    width: wp('24%'),
    height: hp('4.1%'),
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  shimmerMoreButton: {
    width: wp('14%'),
    height: hp('2.8%'),
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
  },
  shimmerSectionTitle: {
    height: 16,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    width: '60%',
    marginBottom: 10,
  },
  shimmerDivider: {
    marginHorizontal: wp('2%')
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
    width: '100%',
    textAlign: 'left'
  },
  pb30: {
    paddingRight: 30,
    // backgroundColor: 'red',
  },
  tooltipBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  tooltipBubble: {
    maxWidth: wp('85%'),
    marginHorizontal: wp('4%'),
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2%'),
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  tooltipText: {
    fontSize: wp('4%'),
    color: '#00071a',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    textAlign: 'left',
  },
});

export default IndividualtestsSection;
