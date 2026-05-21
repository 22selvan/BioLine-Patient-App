/* eslint-disable react-native/no-inline-styles */
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useState, useEffect } from 'react';
import {useTranslation} from 'react-i18next';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  BackHandler,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../../utils/toastService';
import Header from './Header';
import { IMAGES } from '../../utils/SharedImages';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useAppSettings } from '../../context/AppSettingContext';
import { FlatList } from 'react-native';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import { ScrollView } from 'react-native-gesture-handler';
import RiyalPrice from './RiyalPrice';
import { Microscope } from 'lucide-react-native';
import { IS_ARABIC } from '../../utils/utils';
import { useOrganMutation } from '../../redux/service/OrganListService';

// You would need to install:
// npm install expo-linear-gradient

const Confetti = () => {
  return (
    <View style={styles.confettiContainer}>
      {[...Array(20)].map((_, i) => {
        const randomLeft = Math.random() * 100;
        const randomTop = Math.random() * 30;
        const randomColor = ['#FF5252', '#2196F3', '#FFEB3B', '#4CAF50'][
          Math.floor(Math.random() * 4)
        ];
        const randomSize = Math.random() * 10 + 5;
        const randomRotate = Math.random() * 360;

        return (
          <View
            key={i}
            style={[
              styles.confetti,
              {
                left: `${randomLeft}%`,
                top: `${randomTop}%`,
                backgroundColor: randomColor,
                width: randomSize,
                height: randomSize / 2,
                transform: [{ rotate: `${randomRotate}deg` }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const AppointmentConfirmation = ({ route }) => {
  const {
    bookingDetails,
    user,
    booked,
    bookingId,
    paidAmt,
    cartItems,
    titleText,
    paymentStatus,
  } = route?.params;
  const isPaymentSuccessful = paymentStatus === 'paid';

  const [showTestDetails, setShowTestDetails] = useState(false);
  const [organList, setOrganList] = useState([]);
  const [organAPIReq] = useOrganMutation();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { settings } = useAppSettings();

  useEffect(() => {
    const fetchOrganList = async () => {
      try {
        const result = await organAPIReq({ ServiceType: 'T' }).unwrap();
        setOrganList(result?.Message ?? []);
      } catch (err) {
        // ignore
      }
    };
    fetchOrganList();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );

  // Same card design as BookingTestSummary: Package (P) row layout; Test (!== P) organ + home collection + count
  const renderItem = ({ item, index }) => {
    const isP = item?.Service_Type === 'P';

    
    if (isP) {
      console.log('itemxxxxxxxx',item);
      const amount = item?.Amount ?? 0;
      const showOldPrice =
        item?.MrpRate !== null && Number(item.MrpRate) > item?.Amount;
      return (
        <View key={`${item?.Service_Name}_${index}`} style={styles.testCard}>
          <View style={styles.testCardContent}>
            <View style={styles.packageLeftBlock}>
              <Image
                source={
                  item?.Prof_image && String(item.Prof_image).trim()
                    ? { uri: String(item.Prof_image).trim() }
                    : IMAGES.Doctors
                }
                resizeMode="cover"
                style={styles.packageCardImage}
              />
            </View>

            <View style={styles.testInfo}>
              <View style={styles.packageHeader}>
                <Text
                  style={{
                    color: '#00071A',
                    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
                    fontWeight: '600',
                    fontSize: wp('4%'),
                    letterSpacing: 0,
                    textAlign: IS_ARABIC ? 'right' : 'left',
                    writingDirection: IS_ARABIC ? 'rtl' : 'ltr',
                    flexShrink: 1,
                  }}>
                  {item?.Suppress_Discount ? (
                    <Text
                      style={{
                        color: 'red',
                        fontSize: wp('3%'),
                        fontWeight: 'bold',
                        paddingRight: IS_ARABIC ? 0 : wp('1%'),
                        paddingLeft: IS_ARABIC ? wp('1%') : 0,
                      }}>
                      *{' '}
                    </Text>
                  ) : null}
                  {item?.Service_Name}
                </Text>
              </View>

              <View
                style={{
                  width: '100%',
                  flexDirection: 'column',
                  marginTop: hp('0.3%'),
                }}>
                <View
                  style={{
                    flexDirection: IS_ARABIC ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                  }}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
                      fontWeight: '400',
                      fontSize: wp('3%'),
                      color: '#3F4254',
                      textAlign: IS_ARABIC ? 'right' : 'left',
                    }}>
                    {t('Samples Included')}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        flexDirection: 'row',
                        justifyContent: 'space-evenly',
                        alignItems: 'center',
                      },
                    ]}>
                    <Microscope size={wp('3')} color="#00071A" />
                    <Text style={styles.badgeText}>
                      {item?.Tests_Count ?? 1}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: IS_ARABIC ? 'row-reverse' : 'row',
                    alignItems: 'center',
                    marginTop: hp('0.2%'),
                  }}>
                  <RiyalPrice
                    amount={String(amount.toFixed(2))}
                    textStyle={styles.confirmPrice}
                    iconColor="#3f4254"
                    dynamicHeight={0.024}
                  />
                  {showOldPrice && (
                    <Text style={styles.oldPrice}>
                      <RiyalPrice
                        amount={String(item.MrpRate?.toFixed(2))}
                        textStyle={styles.oldPrice}
                        iconColor="#3f4254"
                        dynamicHeight={0.024}
                      />
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>
        </View>
      );
    }

    // Test (!== P): organ image + home collection + test count + price
    const organForTest: any = organList?.find(
      (o: any) => o?.Org_Code === item?.Organ_Code,
    );
    const testAmount = item?.Amount ?? 0;
    const testShowOldPrice =
      item?.T_Bill_Amount != null &&
      Number(item.T_Bill_Amount) > testAmount;
    return (
      <View
        key={`${item?.Service_Name}_${index}`}
        style={styles.testCard}>
        <View style={styles.testCardContent}>
          <View
            style={[styles.cardLeftBlock, styles.cardLeftBlockCircle]}>
            <Image
              source={
                organForTest?.Image_Path &&
                String(organForTest.Image_Path).trim()
                  ? { uri: String(organForTest.Image_Path).trim() }
                  : IMAGES.Logo
              }
              resizeMode="contain"
              style={[styles.cardImage, styles.cardImageCircle]}
            />
          </View>
          <View style={styles.testInfo}>
            <View style={styles.packageHeader}>
              <Text style={styles.testName}>
                {item?.Suppress_Discount ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: wp('3%'),
                      fontWeight: 'bold',
                      paddingRight: wp('1%'),
                    }}>
                    *{' '}
                  </Text>
                ) : null}
                {item?.Service_Name}
              </Text>
            </View>
            <View
              style={{
                width: '100%',
                flexDirection: 'column',
                marginTop: hp('0.3%'),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
                    fontWeight: '400',
                    fontSize: wp('3%'),
                    color: '#3F4254',
                  }}>
                  {t('Samples Included')}
                </Text>
                <View
                  style={[
                    styles.badge,
                    {
                      flexDirection: 'row',
                      justifyContent: 'space-evenly',
                      alignItems: 'center',
                    },
                  ]}>
                  <Microscope size={wp('3')} color="#00071A" />
                  <Text style={styles.badgeText}>
                    {item?.Tests_Count ?? 1}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: hp('0.3%'),
                }}>
                <RiyalPrice
                  amount={String(testAmount.toFixed(2))}
                  textStyle={styles.confirmTestPrice}
                  iconColor="#3f4254"
                  dynamicHeight={0.024}
                />
                {/* {testShowOldPrice && (
                  <Text style={styles.oldPrice}>
                    <RiyalPrice amount={String(item.T_Bill_Amount.toFixed(2))} textStyle={styles.oldPrice} iconColor="#3f4254" dynamicHeight={0.024} />
                  </Text>
                )} */}
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        {/* <Header branchName="" screenName={t('Confirmation')} /> */}
      </View>
      {/* Success Message with Confetti */}
      <View style={styles.successContainer}>
        {/* <Confetti /> */}
        <View style={{ paddingHorizontal: 16 }}>
          <Text style={styles.successText}>{t('Appointment Booked')}</Text>
          <Text style={styles.successText}>{t('Successfully')}!</Text>
        </View>
        <View
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            left: wp(33),
            bottom: wp(30),
          }}>
          <Image
            source={IMAGES.successPop}
            resizeMode="contain"
            style={{ width: wp(100), height: wp(50) }}
          />
        </View>
      </View>

      <ScrollView>
        {/* Appointment Details Card */}
        <View style={styles.card}>
          {/* Test Info */}
          {/* <View style={styles.testInfoRow}>
          <View style={styles.testIconContainer}>
            <Image
              source={{
                uri: 'https://via.placeholder.com/40/FFA726/FFFFFF?text=🧪',
              }}
              style={styles.testIcon}
            />
          </View>
          <View style={styles.testDetails}>
            <Text style={styles.testTitle}>Total Tests 2</Text>
            <View style={styles.testPriceRow}>
              <Text style={styles.testPrice}>SAR 1,198</Text>
              <View style={styles.separator} />
              <Text style={styles.resultTime}>Result 24hrs</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Text style={styles.expandIcon}>▼</Text>
          </TouchableOpacity>
        </View> */}
          <TouchableOpacity
            style={styles.testCard}
            disabled={cartItems.length < 1}
            onPress={() => setShowTestDetails(!showTestDetails)}>
            <View style={styles.testCardContent}>
              <View style={styles.bloodIconContainer}>
                <Image
                  source={IMAGES.BookSummary}
                  resizeMode="contain"
                  style={{ width: wp(6), height: wp(6) }}
                />
              </View>
              <View style={styles.testDetails}>
                <Text style={styles.testTitle}>{t(titleText)}</Text>
                {/* <Text style={styles.testTitle}>
                  {cartItems[0]?.Service_Name}
                </Text>
                <View style={styles.testInfoRow}>
                  <Text style={styles.testPrice}>
                    {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
                    {cartItems[0]?.Amount?.toFixed(2)}
                  </Text>
                  <View style={styles.divider} />
                  <Text style={styles.testResult}>
                    {t('Result')}: {cartItems[0]?.Result || 'N/A'}
                  </Text>
                </View> */}
              </View>
              {cartItems.length > 0 && (
                <Text style={styles.chevron}>
                  {showTestDetails ? '▲' : '▼'}
                </Text>
              )}
            </View>
          </TouchableOpacity>
          {showTestDetails && (
            <>
              <FlatList
                data={cartItems}
                keyExtractor={(item, idx) =>
                  item?.Service_Code != null
                    ? String(item.Service_Code)
                    : `item_${idx}`
                }
                renderItem={renderItem}
                ListEmptyComponent={
                  <Text style={{ textAlign: 'center' }}>
                    {t('No items in cart')}
                  </Text>
                }
              />
            </>
          )}

          {/* Patient Info */}
          <View style={styles.infoSection}>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoValue}>{t('Patient')}</Text></View>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoLabel}>
                {`${t(user?.Pt_Title_Desc)}`}{IS_ARABIC ? '.' : ''}{user?.Pt_First_Name} {user?.Pt_Middle_Name} {user?.Pt_Sur_Name}
              </Text></View>
          </View>

          {/* Collection Info */}
          <View style={styles.infoSection}>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoLabel}>
                {bookingDetails?.selectedVisitType == 'Home Visit'
                  ? t('Sample will be collected at your home')
                  : t('Sample will be collected at your lab')}
              </Text></View>
            <View style={[
              styles.packageHeader,
            ]}>
              {bookingDetails?.selectedVisitType == 'Home Visit' ?
                <Text style={styles.infoAddress}>
                  {bookingDetails?.selectedAddress?.Full_Address}
                </Text> : ""}

            </View>
          </View>

          {/* Scheduled Slot */}
          <View style={styles.infoSection}>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoValue}>{t('Scheduled Slot')}</Text>
            </View><View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoLabel}>
                {booked?.day}
                {booked?.suffix} {booked?.monthName} {booked?.time}
              </Text></View>
          </View>

          {/* Booking ID */}
          <View style={styles.infoSection}>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoValue}>{t('Booking ID')}</Text></View>
            <View style={[
              styles.packageHeader,
            ]}>
              <Text style={styles.infoLabel}>{bookingId}</Text></View>
          </View>

          {/* Paid Amount */}
          <View style={styles.infoSection}>
            <View style={[
              styles.packageHeader
            ]}>
              <Text style={styles.infoLabel}>
                {t(isPaymentSuccessful ? 'Amount Paid' : 'To be Paid')}
              </Text>
            </View>
            <View style={[
              styles.packageHeader,
            ]}>
                <RiyalPrice amount={paidAmt} textStyle={styles.infoLabel} />
              </View>
          </View>
        </View>
      </ScrollView>
      {/* Bottom Buttons */}
      {/* <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.trackButton}
          onPress={() =>
            showToast(
              'error',
              t('Soldiers are Working on the screen 🪖, bare with us'),
            )
          }>
          <Text style={styles.trackButtonText}>{t('Track Your Test')}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Bottom')}>
          <LinearGradient
            colors={THEME.BUTTON_GRADIENT_COLORS}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.homeButton}>
            <Text style={styles.homeButtonText}>{t('Home')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View> */}

      {/* Footer Note */}
      {/* <Text style={styles.footerNote}>
        {t('*No hidden charges · Free cancellation until 6 hrs before')}
      </Text> */}

      <View style={styles.paymentButtonsContainer}>
        <TouchableOpacity
          style={styles.cashButton}
          onPress={() => navigation.navigate('Bottom', { screen: 'Booking' })}>
          <Text style={styles.cashButtonText}>{t('Track Your Test')}</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={styles.onlineButtonContainer}
          onPress={() => navigation.navigate('Bottom')}>
          <LinearGradient
            colors={[COLOR.PRIMARY_BUTTON_COLOR, '#9b71aa', '#87c699']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.onlineButton}>
            <Text style={styles.onlineButtonText}>{t('Home')}</Text>
          </LinearGradient>
        </TouchableOpacity> */}
        <LinearGradient
          colors={THEME.BUTTON_GRADIENT_COLORS}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientButton}>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate('Bottom')}>
            <Text
              style={
                styles.bookButtonText
              }>
              {t('Home')}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>

      {/* Footer Note */}
      {/* <Text style={styles.footerNote}>
        {t('*No hidden charges · Free cancellation until 6 hrs before')}
      </Text> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  gradientButton: {
    flex: 1,
    borderRadius: 25,
    overflow: 'hidden',
    marginLeft: wp('1%'),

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
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  successContainer: {
    paddingVertical: wp(3),
    flexDirection: 'row',
    position: 'relative',
    justifyContent: 'space-between',
    width: wp('100%'),
  },
  confettiContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  confetti: {
    position: 'absolute',
    borderRadius: 1,
  },
  successText: {
    fontSize: 24,
    color: '#50cd89',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 2,
    padding: 16,
    marginBottom: 24,
    borderColor: '#e4e6ef',
    borderWidth: 1,
  },
  testInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
  },
  testIcon: {
    width: 40,
    height: 40,
  },
  testDetails: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testTitle: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  testPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  testPrice: {
    fontSize: wp('3%'),
    color: '#666',
  },
  separator: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD',
    marginHorizontal: 8,
  },
  resultTime: {
    fontSize: wp('3%'),
    color: '#666',
  },
  expandIcon: {
    fontSize: wp('4%'),
    color: '#666',
  },
  divider: {
    height: hp('2%'),
    width: 1,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    marginHorizontal: wp('2%'),
  },
  infoSection: {
    marginBottom: wp('2%'),
  },
  infoLabel: {
    fontSize: wp('4%'),
    color: '#00071a',
    // lineHeight: 27,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  infoValue: {
    fontSize: wp('4%'),
    color: '#3f4254',
    lineHeight: 27,
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  infoAddress: {
    fontSize: wp('3%'),
    color: '#3f4254',
    marginTop: 4,
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textAlign: 'left',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  trackButton: {
    borderWidth: 1,
    borderColor: '#5C6BC0',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackButtonText: {
    color: '#5C6BC0',
    fontWeight: '500',
  },
  homeButton: {
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  // footerNote: {
  //   fontSize: 12,
  //   color: '#999',
  //   textAlign: 'center',
  //   marginBottom: 16,
  // },
  testCard: {
    backgroundColor: 'white',
    borderRadius: wp('3%'),
    borderColor: '#e4e6ef',
    borderWidth: 1,
    padding: wp('2%'),
    marginBottom: hp('1%'),
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLeftBlock: {
    width: wp('20%'),
    height: wp('20%'),
    marginRight: wp('4%'),
    borderRadius: 8,
    overflow: 'hidden',
  },
  packageLeftBlock: {
    width: wp('20%'),
    height: wp('20%'),
    marginRight: wp('4%'),
    borderRadius: 10,
    overflow: 'hidden',
  },
  cardLeftBlockCircle: {
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImage: {
    width: '75%',
    height: '75%',
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: '9%',
    tintColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImageCircle: {
    borderRadius: 999,
  },
  packageCardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  bloodIconContainer: {
    width: wp('13%'),
    height: wp('13%'),
    borderRadius: wp('6.5%'),
    backgroundColor: '#ffebee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp('4%'),
  },
  testResult: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  chevron: {
    fontSize: wp('3%'),
    color: '#666',
  },
  iconContainer: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: wp('3%'),
  },
  testInfo: {
    flex: 1,
  }, packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testName: {
    fontSize: wp('4%'),
    fontWeight: '500',
    color: '#00071a',
    marginBottom: hp('0.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  paymentButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('2%'),
    paddingHorizontal: 16,
  },
  cashButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: wp('6%'),
    paddingVertical: hp('2%'),
   // padding: wp('4%'),
    alignItems: 'center',
    marginRight: wp('1%'),
    overflow: 'hidden',
    marginLeft: wp('1%'),
  },
  cashButtonText: {
    fontSize: wp('4%'),
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
    lineHeight: 18,
  },
  onlineButtonContainer: {
    flex: 1,
    marginLeft: wp('2%'),
    borderRadius: wp('6%'),
    overflow: 'hidden',
  },
  onlineButton: {
    padding: wp('4%'),
    alignItems: 'center',
  },
  onlineButtonText: {
    fontSize: wp('4%'),
    color: 'white',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
    lineHeight: 18,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: wp('3%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '400',
    lineHeight: 18,
    marginBottom: wp('3%'),
  },
  riyalIcon: {
    width: 16,
    height: 16,
    marginRight: 4

  },
  price: {
    flexDirection: "row",
    fontSize: wp('4%'),
    fontWeight: 'bold',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  pricetext: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  // Align with BookingTestSummary package/test card pricing
  confirmPrice: {
    fontWeight: '700',
    color: '#000000',
    marginRight: 8,
    fontSize: wp('4%'),
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  confirmTestPrice: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  badge: {
    width: wp('10%'),
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 6,
  },
  badgeText: {
    fontSize: wp('2.5%'),
    color: '#00071A',
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    letterSpacing: 0,
  },
  oldPrice: {
    fontWeight: '400',
    color: '#000000',
    marginRight: 8,
    fontSize: wp('3%'),
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textDecorationLine: 'line-through',
  },
});

export default AppointmentConfirmation;
