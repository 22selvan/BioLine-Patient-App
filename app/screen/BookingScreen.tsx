import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import LinearGradient from 'react-native-linear-gradient';
import {IMAGES} from '../utils/SharedImages';
import {FONT_FAMILY, COLOR, THEME} from '../utils/Constants';
import {useOrderBookingListMutation} from '../redux/service/Order_Booking_List';
import {useOrderBookingDetailsMutation} from '../redux/service/Order_Booking_Detail';
import {usePostBookingPaymentMutation} from '../redux/service/PostBookingPaymentService';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {useTranslation} from 'react-i18next';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '../components/Common/Header';
import NoDataComponent from '../components/Common/NoDataComponent';
import { IS_ARABIC } from '../utils/utils';
import PaymentComponent from '../components/Common/PaymentComponent';
import {
  useCreateVendorPaymentOrderMutation,
  useGetPaymentVendorListMutation,
  useGetVendorPaymentDetailsMutation,
  useVerifyVendorPaymentMutation,
} from '../redux/service/VendorPaymentService';
import {
  buildPaymentConfig,
  initializeVendorContext,
  registerVendorOrderWithMoyasarReceipt,
  verifyPayment,
  type PaymentInitInput,
  type PaymentVendorContext,
} from '../services/payment/PaymentFlowService';
import {showToast} from '../utils/toastService';
import {
  type PaymentConfig,
  PaymentResponse,
  PaymentStatus,
  type PaymentResult,
} from 'react-native-moyasar-sdk';
import {getSuffix} from '../utils/dateSuffix';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const {width, height} = Dimensions.get('window');

type OnlinePaymentMethod = 'credit_card' | 'apple_pay';
type OnlinePayStep =
  | 'idle'
  | 'validating'
  | 'initializing'
  | 'awaiting_payment'
  | 'verifying';

const withTimeout = async <T,>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string,
): Promise<T> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
};

const parseQueryFromUrl = (url?: string) => {
  if (!url || typeof url !== 'string' || !url.includes('?')) {
    return {};
  }
  const query = url.split('?')[1] || '';
  return query.split('&').reduce((acc: Record<string, string>, pair) => {
    const [rawKey, rawValue] = pair.split('=');
    if (!rawKey) {
      return acc;
    }
    acc[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue || '');
    return acc;
  }, {});
};

function shouldRegisterVendorOrderForMoyasarPayment(payment: PaymentResponse) {
  return (
    !!payment.id &&
    payment.status !== PaymentStatus.failed &&
    payment.status !== PaymentStatus.voided
  );
}

const BookingCard = ({
  item,
  onPressCard,
  onPressPay,
  isCardDisabled,
  isPayDisabled,
  isPayProcessing,
}: any) => {

  const {t} = useTranslation();

  const DateFormat = (dateString: string) => {
    if (!dateString) return '';

    const parts = dateString.split('/'); // Assuming format is "YYYY/MM/DD"
    if (parts.length !== 3) return dateString; // return as-is if format is unexpected

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`; // Format to "DD-MM-YYYY"
  };

  <Text>{DateFormat(item?.Visit_Date)}</Text>;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {backgroundColor: '#fff'},
        isCardDisabled ? {opacity: 0.7} : null,
      ]}
      disabled={isCardDisabled}
      onPress={() => onPressCard(item)}>
      <View style={styles.cardContent}>
        <View style={styles.topRow}>
          <View
            style={[
              styles.iconWrapper,
              {backgroundColor: item?.BookingType_ColorCode},
            ]}>
            <Image source={IMAGES.BookSummary} style={styles.cardIcon} />
          </View>

          <View style={styles.middleSection}>
              <View style={[
                styles.packageHeader,
              ]}>
            <Text style={styles.title}>{t(`${item?.Pt_Title_Desc}`)}{IS_ARABIC ? '.' : ''}{item?.Pt_Name}</Text></View>
              <View style={[
                styles.packageHeader,
              ]}>
            <Text style={styles.sdlText}>{item?.Branch_Name}</Text></View>
              <View style={[
                styles.packageHeader,
              ]}>
            <Text style={styles.subText}>
              {DateFormat(item?.Visit_Date)} | {item?.Visit_Time} |
              {t(item?.Booking_Type_Desc)}
            </Text></View>
              <View style={[
                styles.packageHeader,
              ]}>
            <Text style={styles.bookingId}>
             {t( "Booking ID")} :<Text style={styles.bold}>{item?.Booking_No}</Text>
            </Text></View>
            {item?.Sid_No && (
              <View style={[
                styles.packageHeader,
              ]}>
              <Text style={styles.bookingId}>
               {t("Sample ID")}: <Text style={styles.bold}>{item?.Sid_No}</Text>
              </Text></View>
            )}
              <View style={[
                styles.packageHeader,
              ]}>
            <Text style={{color:item?.Booking_Status_Color_Code}}>{t(item?.Booking_Status_Desc)}</Text>
            </View>
            {/* {renderStatus()} */}
          </View>
          <View style={styles.locationSection}></View>
          {item?.Booking_Status_Desc === "Cancelled Bookings" ? "" : item?.Booking_Type === "L" ? "" : item?.Patient_Due > 0 ?  (
            <TouchableOpacity
              disabled={isPayDisabled}
              onPress={() => onPressPay(item)}
              style={{
              marginTop: 8,
            paddingVertical: 6,
            alignSelf: 'flex-start',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isPayDisabled ? 0.7 : 1,
            }}>
              <LinearGradient
                colors={THEME.BUTTON_GRADIENT_COLORS}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={[styles.payNowButton,{width:'100%', height: 30}]}>
                <Text style={styles.payNowText}>
                  {`${t('Pay')}`}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          ) :  item?.Bill_Amount <= 0 ?  <Image
                              source={IMAGES.Upload}
                              resizeMode="contain"
                              style={{width: 40, height: 40,tintColor: COLOR.PRIMARY_BUTTON_COLOR}}
                            /> :  (
            <View  style={{
              marginTop: 8,
            paddingVertical: 6,
            alignSelf: 'flex-start',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isPayDisabled ? 0.7 : 1,
            backgroundColor: '#f7fff9',
            borderWidth: 1.5,
            borderColor: '#40c057',
            borderRadius: 20,
            paddingHorizontal: 15,
       
            }}>
              <Text style={styles.paidButtonText}>{t('Paid')}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const BookingsScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const [GetOrderbookinglist] = useOrderBookingListMutation();
  const [GetOrderbookingDetails] = useOrderBookingDetailsMutation();
  const [PostBookingPayment] = usePostBookingPaymentMutation();
  const [getPaymentVendorListAPIReq] = useGetPaymentVendorListMutation();
  const [getVendorPaymentDetailsAPIReq] = useGetVendorPaymentDetailsMutation();
  const [createVendorPaymentOrderAPIReq] = useCreateVendorPaymentOrderMutation();
  const [verifyVendorPaymentAPIReq] = useVerifyVendorPaymentMutation();
  const [getOrderList, setGetOrderList] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [onlineMethod, setOnlineMethod] =
    useState<OnlinePaymentMethod>('credit_card');
  const [onlinePayStep, setOnlinePayStep] = useState<OnlinePayStep>('idle');
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [paymentVendorContext, setPaymentVendorContext] =
    useState<PaymentVendorContext | null>(null);
  const paymentVendorContextRef = useRef<PaymentVendorContext | null>(null);
  const paymentInitInputRef = useRef<PaymentInitInput | null>(null);
  const lastRegisteredMoyasarPaymentIdRef = useRef<string | null>(null);
  const [selectedBookingItem, setSelectedBookingItem] = useState<any>(null);
  const [activePayBookingNo, setActivePayBookingNo] = useState<string | null>(
    null,
  );
  /** On iOS: show modal to choose Credit Card vs Apple Pay before opening payment UI */
  const [iosPaymentMethodModalVisible, setIosPaymentMethodModalVisible] =
    useState(false);
  const flatListRef = useRef<FlatList>(null);
  const scrollOffsetRef = useRef(0);
  const shouldRestoreScrollRef = useRef(false);

  const fetchOrderBookingDetails = useCallback(async (isRefresh = false) => {
    // const userName = JSON.parse(await AsyncStorage.getItem('UserName'));
  const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const userName = storedUserDetails ? JSON.parse(storedUserDetails)?.UserName : null;
    console.log(userName,"userName");
    
    if (!userName) {
      setLoading(false);
      return;
    }
    
    // Check if we should restore scroll position (only if not a manual refresh)
    if (!isRefresh) {
      const savedOffset = await AsyncStorage.getItem('bookingListScrollOffset');
      if (savedOffset && parseFloat(savedOffset) > 0) {
        shouldRestoreScrollRef.current = true;
        scrollOffsetRef.current = parseFloat(savedOffset);
      }
    } else {
      // On manual refresh, don't restore scroll position
      shouldRestoreScrollRef.current = false;
    }
    
    setLoading(true);
    try {
      const response = await GetOrderbookinglist({Username: userName}).unwrap();

      // Check for SuccessFlag before proceeding
      if (response?.SuccessFlag === 'true') {
        setLoading(false);
        console.log('Order Message:', response?.Message?.[0]?.Booking_Detail);
        setGetOrderList(response?.Message?.[0]?.Booking_Detail);
      } else {
        console.warn('API call succeeded but SuccessFlag is false:', response);
        setLoading(false);
      }
    } catch (error) {
      console.error('Fetch failed:', error);
      setLoading(false);
    }
  }, [GetOrderbookinglist]);

  useFocusEffect(
    useCallback(() => {
      console.log('Screen focused. Fetching data...');
      fetchOrderBookingDetails();
    }, [fetchOrderBookingDetails]),
  );

  const paymentClients = useMemo(
    () => ({
      getPaymentVendorList: getPaymentVendorListAPIReq,
      getVendorPaymentDetails: getVendorPaymentDetailsAPIReq,
      createVendorPaymentOrder: createVendorPaymentOrderAPIReq,
      verifyVendorPayment: verifyVendorPaymentAPIReq,
    }),
    [
      createVendorPaymentOrderAPIReq,
      getVendorPaymentDetailsAPIReq,
      getPaymentVendorListAPIReq,
      verifyVendorPaymentAPIReq,
    ],
  );

  const isScreenFrozen =
    !!activePayBookingNo ||
    onlinePayStep !== 'idle' ||
    iosPaymentMethodModalVisible ||
    paymentModalVisible;

  const resetPaymentUiState = useCallback(() => {
    setIosPaymentMethodModalVisible(false);
    setPaymentModalVisible(false);
    setPaymentConfig(null);
    setPaymentVendorContext(null);
    paymentVendorContextRef.current = null;
    paymentInitInputRef.current = null;
    lastRegisteredMoyasarPaymentIdRef.current = null;
    setSelectedBookingItem(null);
    setActivePayBookingNo(null);
    setOnlinePayStep('idle');
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      resetPaymentUiState();
    });
    return unsubscribe;
  }, [navigation, resetPaymentUiState]);

  useEffect(() => {
    const parentNavigation = navigation.getParent?.();
    if (!parentNavigation) {
      return;
    }
    const unsubscribeTabPress = parentNavigation.addListener(
      'tabPress',
      (event: any) => {
        if (!isScreenFrozen) {
          return;
        }
        event.preventDefault();
        showToast('error', t('Please wait...'));
      },
    );
    return unsubscribeTabPress;
  }, [navigation, isScreenFrozen, t]);

  useEffect(() => {
    if (
      !paymentModalVisible ||
      onlinePayStep !== 'awaiting_payment' ||
      onlineMethod !== 'apple_pay'
    ) {
      return;
    }

    const timeoutId = setTimeout(() => {
      console.log('[PaymentModal] watchdog timeout');
      setOnlinePayStep('idle');
      setPaymentModalVisible(false);
      showToast('error', t('Payment did not start. Please try again.'));
      resetPaymentUiState();
      setIosPaymentMethodModalVisible(false);
    }, 12000);

    return () => clearTimeout(timeoutId);
  }, [paymentModalVisible, onlinePayStep, onlineMethod, t, resetPaymentUiState]);

  const handlePaymentFailure = useCallback(
    (message?: string) => {
      console.log('[BookingPay] failure', {message});
      resetPaymentUiState();
      showToast('error', message || t('Payment failed. Please try again.'));
    },
    [resetPaymentUiState, t],
  );

  const handleCardPress = async (item: any) => {
       const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const userName = storedUserDetails ? JSON.parse(storedUserDetails)?.UserName : null;
    console.log('Card pressed:', item?.bookingId);
    navigation.navigate('BookingSummary', {item, userName});
  };

  const buildPaymentInitInput = async (item: any): Promise<PaymentInitInput> => {
    const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const parsedDetails = storedUserDetails ? JSON.parse(storedUserDetails) : {};
    const payableAmount = Number(Number(item?.Patient_Due || 0).toFixed(2));
    return {
      payableAmount,
      patientRef: String(item?.Pt_Code || item?.Pt_No || item?.Booking_No || '000000'),
      userInfo: {
        name: String(
          item?.Pt_Name ||
            parsedDetails?.Pt_Name ||
            parsedDetails?.UserName ||
            'Patient',
        ),
        mobile: String(item?.Pt_Mobile_No || parsedDetails?.Mobile || ''),
        email: String(item?.Pt_Email || parsedDetails?.Email || ''),
      },
      bookingMeta: {
        bookingNo: String(item?.Booking_No || ''),
      },
    };
  };

  /**
   * Run payment init and open payment modal. Used by Android directly and by iOS after user picks method.
   * @param method - credit_card or apple_pay
   * @param item - booking item to pay (defaults to selectedBookingItem for iOS modal flow)
   */
  const startPaymentWithMethod = async (
    method: OnlinePaymentMethod,
    item: any,
  ) => {
    const bookingItem = item ?? selectedBookingItem;
    if (!bookingItem) return;
    if (method === 'apple_pay' && Platform.OS === 'ios') {
      const isEmulator = await DeviceInfo.isEmulator();
      // if (isEmulator) {
      //   showToast(
      //     'error',
      //     t('Apple Pay requires a physical iPhone. Simulator is not supported.'),
      //   );
      //   return;
      // }
    }
    try {
      setSelectedBookingItem(bookingItem);
      setOnlineMethod(method);
      setOnlinePayStep('validating');
      showToast('success', t('Validating payment...'));
      const initInput = await buildPaymentInitInput(bookingItem);
      setOnlinePayStep('initializing');
      showToast('success', t('Initializing payment...'));
      const vendorContext = await withTimeout(
        initializeVendorContext(initInput, paymentClients),
        20000,
        t('Payment initialization timed out. Please try again.'),
      );
      paymentInitInputRef.current = initInput;
      paymentVendorContextRef.current = vendorContext;
      lastRegisteredMoyasarPaymentIdRef.current = null;
      setPaymentVendorContext(vendorContext);
      const config = await withTimeout(
        buildPaymentConfig(method, initInput, vendorContext),
        10000,
        t('Unable to open payment screen. Please try again.'),
      );
      setPaymentConfig(config);
      setOnlinePayStep('awaiting_payment');
      setPaymentModalVisible(true);
      console.log('[BookingPay] initialized', {
        bookingNo: bookingItem?.Booking_No,
        method,
      });
    } catch (error: any) {
      const message =
        error?.message || error?.data?.message || t('Unable to initialize payment flow');
      console.log('[BookingPay] init failed', {error, message, step: error?.step});
      handlePaymentFailure(message);
      resetPaymentUiState();
      return;
    }
  };

  const handlePayNowPress = async (item: any) => {
    if (activePayBookingNo) {
      return;
    }
    if (onlinePayStep !== 'idle') {
      return;
    }
    const dueAmount = Number(item?.Patient_Due || 0);
    if (!dueAmount || dueAmount <= 0) {
      showToast('error', t('Amount zero Cannot Be Paid Online. Please use Pay Cash'));
      return;
    }
    setSelectedBookingItem(item);
    setActivePayBookingNo(String(item?.Booking_No || item?.bookingId || ''));
    if (Platform.OS === 'ios') {
      setIosPaymentMethodModalVisible(true);
      return;
    }
    await startPaymentWithMethod(onlineMethod, item);
  };

  const handlePaymentModalClose = () => {
    if (onlinePayStep === 'verifying') {
      showToast('error', t('Please wait...'));
      return;
    }
    showToast('error', t('Payment canceled by user.'));
    resetPaymentUiState();
  };

  const ensureVendorOrderRegistered = async (
    moyasarPaymentId: string,
  ): Promise<PaymentVendorContext | null> => {
    if (lastRegisteredMoyasarPaymentIdRef.current === moyasarPaymentId) {
      return paymentVendorContextRef.current;
    }
    const ctx = paymentVendorContextRef.current;
    const initInput = paymentInitInputRef.current;
    if (
      !ctx?.vendorName ||
      !ctx?.companyToken ||
      !ctx?.merchantOrderId ||
      !initInput
    ) {
      showToast(
        'error',
        t('Payment init failed (ORDER): missing vendor context.'),
      );
      return null;
    }
    try {
      const next = await registerVendorOrderWithMoyasarReceipt(
        initInput,
        moyasarPaymentId,
        ctx,
        paymentClients,
      );
      lastRegisteredMoyasarPaymentIdRef.current = moyasarPaymentId;
      paymentVendorContextRef.current = next;
      setPaymentVendorContext(next);
      return next;
    } catch (error: any) {
      const message =
        error?.message || error?.data?.message || t('Order registration failed.');
      showToast('error', message);
      return null;
    }
  };

  const handlePaymentResult = async (result: PaymentResult) => {
    setPaymentModalVisible(false);
  
    try {
      const resultObj = result as any;
      let activeVendorContext = paymentVendorContextRef.current;

      if (
        result instanceof PaymentResponse &&
        shouldRegisterVendorOrderForMoyasarPayment(result)
      ) {
        const updated = await ensureVendorOrderRegistered(result.id);
        if (!updated) {
          handlePaymentFailure(
            t('Payment init failed (ORDER): could not register order.'),
          );
          resetPaymentUiState();
          return;
        }
        activeVendorContext = updated;
      }

      const parsedUrlData = parseQueryFromUrl(resultObj?.url);
      const status = String(
        resultObj?.status || parsedUrlData?.status || '',
      ).toLowerCase();
      const paymentId =
        resultObj?.id || resultObj?.paymentId || parsedUrlData?.id || '';
      if (!status && (resultObj?.message || resultObj?.error)) {
        handlePaymentFailure(
          resultObj?.message || resultObj?.error || t('Payment failed. Please try again.'),
        );
        return;
      }
      if (status === 'cancelled_by_user' || status === 'canceled_by_user') {
        showToast('error', t('Payment canceled by user.'));
        resetPaymentUiState();
        return;
      }

      if (!paymentId && resultObj?.message === 'cancelled_by_user') {
        showToast('error', t('Payment canceled by user.'));
        resetPaymentUiState();
        return;
      }

      if (!paymentId) {
        console.log('[BookingPay] missing payment id', {resultObj});
        handlePaymentFailure(t('Unable to read payment reference.'));
        resetPaymentUiState();
        return;
      }

      const successStatuses = new Set([
        'paid',
        'authorized',
        'captured',
        'verified',
        'success',
      ]);
      const failureStatuses = new Set(['failed', 'failure', 'error']);
      const cancelStatuses = new Set(['cancel', 'cancelled', 'canceled']);

      if (!successStatuses.has(status)) {
        if (failureStatuses.has(status)) {
          handlePaymentFailure(t('Payment failed. Please try again.'));
          resetPaymentUiState();
          return;
        }
        if (cancelStatuses.has(status) || status.includes('cancel')) {
          showToast('error', t('Payment canceled by user.'));
          resetPaymentUiState();
          return;
        }
        showToast('error', t('Payment canceled by user.'));
        resetPaymentUiState();
        return;
      }

      const vendorName = activeVendorContext?.vendorName || '';
      const response: any = resultObj || {};
      const orderId =
        response?.orderId ||
        response?.order_id ||
        response?.merchantOrderId ||
        response?.merchant_order_id ||
        response?.metadata?.orderId ||
        response?.metadata?.order_id ||
        response?.metadata?.merchantOrderId ||
        parsedUrlData?.orderId ||
        parsedUrlData?.order_id ||
        parsedUrlData?.merchantOrderId ||
        activeVendorContext?.merchantOrderId ||
        '';
      const token = activeVendorContext?.companyToken || '';
      if (!vendorName || !orderId || !token) {
        console.log('[BookingPay] verify payload missing', {
          vendorName: Boolean(vendorName),
          orderId: Boolean(orderId),
          token: Boolean(token),
        });
        handlePaymentFailure(t('Payment verification failed.'));
        resetPaymentUiState();
        return;
      }

      setOnlinePayStep('verifying');
      const verifyResult = await withTimeout(
        verifyPayment(
          {
            vendorName,
            transactionId: String(paymentId),
            orderId: String(orderId),
            token: String(token),
          },
          paymentClients,
        ),
        25000,
        t('Payment verification timed out. Please try again.'),
      );
      console.log("working verifyResult",verifyResult)
      if (!verifyResult?.status) {
        console.log('[BookingPay] verify failed', {verifyResult});
        handlePaymentFailure(verifyResult?.message || t('Payment verification failed.'));
        resetPaymentUiState();
        return;
      }
      resetPaymentUiState();
      showToast('success', t('Payment verified successfully'));

      // Call post-booking payment API (pa_vs_bo)
      try {
        const storedUserDetails = await AsyncStorage.getItem('userDetails');
        const parsedDetails = storedUserDetails
          ? JSON.parse(storedUserDetails)
          : null;
        const bookingItem = selectedBookingItem;
        const payRefNo =
          verifyResult?.paymentId || verifyResult?.transaction_ref || paymentId;
        if (bookingItem && parsedDetails?.UserName && payRefNo) {
          const paymentPayload = {
            Username: parsedDetails.UserName,
            Booking_Type: bookingItem?.Booking_Type,
            Firm_No: bookingItem?.Firm_No,
            Booking_Date: bookingItem?.Booking_Date,
            Booking_No: bookingItem?.Booking_No,
            Pay_Mode: 'O',
            Pay_Ref_No: String(payRefNo),
            Paid_Amount: Number(bookingItem?.Patient_Due || 0),
            IsValidated: true,
          };
          console.log("working paymentPayload",paymentPayload)
          const paymentResult = await withTimeout(
            PostBookingPayment(paymentPayload).unwrap(),
            20000,
            t('Payment update timed out. Please try again.'),
          );
          if (
            paymentResult?.SuccessFlag !== 'true' &&
            paymentResult?.status !== true
          ) {
            console.log('[BookingPay] pa_vs_bo failed', paymentResult);
            handlePaymentFailure(
              paymentResult?.Message?.[0]?.Message ||
                paymentResult?.message ||
                t('Payment update failed.'),
            );
            resetPaymentUiState();
            return;
          }
        }
      } catch (paymentError: any) {
        console.log('[BookingPay] pa_vs_bo exception', paymentError);
        handlePaymentFailure(
          paymentError?.data?.message ||
            paymentError?.message ||
            t('Payment update failed.'),
        );
        resetPaymentUiState();
        return;
      }

      // Fetch full booking details and navigate to AppointmentConfirmation
      // try {
      //   const storedUserDetails = await AsyncStorage.getItem('userDetails');
      //   const parsedDetails = storedUserDetails
      //     ? JSON.parse(storedUserDetails)
      //     : null;
      //   const bookingItem = selectedBookingItem;
      //   if (bookingItem && parsedDetails?.UserName) {
      //     const detailsResponse = await GetOrderbookingDetails({
      //       Username: parsedDetails.UserName,
      //       Booking_Type: bookingItem?.Booking_Type,
      //       Firm_No: bookingItem?.Firm_No,
      //       Booking_Date: bookingItem?.Booking_Date,
      //       Booking_No: bookingItem?.Booking_No,
      //     }).unwrap();

      //     if (detailsResponse?.SuccessFlag === 'true') {
      //       const booking = Array.isArray(detailsResponse?.Message)
      //         ? detailsResponse.Message[0]
      //         : detailsResponse?.Message;

      //       if (booking) {
      //         const visitDate = booking?.Visit_Date || bookingItem?.Visit_Date || '';
      //         const [year, month, day] = visitDate.split('/').map(Number);
      //         const appointmentDate = new Date(
      //           Number.isFinite(year) ? year : new Date().getFullYear(),
      //           (Number.isFinite(month) ? month : new Date().getMonth() + 1) - 1,
      //           Number.isFinite(day) ? day : new Date().getDate(),
      //         );
      //         const [hourStr, minuteStr] = (booking?.Visit_Time || bookingItem?.Visit_Time || '00:00').split(
      //           ':',
      //         );
      //         const hour = parseInt(hourStr, 10);
      //         const minute = parseInt(minuteStr, 10);
      //         const timeFormatted = new Date(appointmentDate);
      //         timeFormatted.setHours(hour, minute);
      //         const time = timeFormatted.toLocaleTimeString(undefined, {
      //           hour: 'numeric',
      //           minute: '2-digit',
      //           hour12: true,
      //         });
      //         const dayNumber = appointmentDate.getDate();
      //         const monthName = appointmentDate.toLocaleString(undefined, {
      //           month: 'long',
      //         });
      //         const suffix = getSuffix(dayNumber);

      //         const bookingDetails = {
      //           selectedVisitType:
      //             booking?.Booking_Type_Code === 'H' ? 'Home Visit' : 'Lab Visit',
      //           selectedAddress: {
      //             Full_Address: booking?.Full_Address || '',
      //           },
      //         };

      //         const user = {
      //           Pt_Title_Desc: booking?.Title_Desc || '',
      //           Pt_First_Name: booking?.Pt_Name || '',
      //           Pt_Middle_Name: '',
      //           Pt_Sur_Name: '',
      //         };

      //         const booked = {
      //           day: dayNumber,
      //           suffix,
      //           monthName,
      //           time,
      //         };

      //         const bookingId = booking?.Booking_No || bookingItem?.Booking_No || '';
      //         const paidAmt = (
      //           Number(booking?.Patient_Amount ?? booking?.Total_Bill_Amount ?? bookingItem?.Patient_Amount ?? bookingItem?.Total_Bill_Amount ?? 0)
      //         ).toFixed(2);

      //         const cartItems =
      //           booking?.Service_Detail?.map((svc: any) => ({
      //             Service_Code: svc?.Service_Code,
      //             Service_Name: svc?.Service_Name,
      //             Amount: svc?.Service_Amount,
      //             Result: svc?.Result,
      //             Suppress_Discount: svc?.Suppress_Discount,
      //           })) || [];

      //         const titleText = 'Selected test(s)';

      //         navigation.navigate('AppointmentConfirmation', {
      //           bookingDetails,
      //           user,
      //           booked,
      //           bookingId,
      //           paidAmt,
      //           cartItems,
      //           titleText,
      //         });
      //       }
      //     }
      //   }
      // } catch (detailsError) {
      //   console.log('[BookingPay] details/confirmation error', detailsError);
      // }

      resetPaymentUiState();
      fetchOrderBookingDetails(true);
    } catch (error: any) {
      console.log('[BookingPay] verify exception', {error});
      handlePaymentFailure(
        error?.message || error?.data?.message || t('Payment verification failed.'),
      );
      resetPaymentUiState();
      return;
    }
  };

  const handleScroll = (event: any) => {
    const offset = event.nativeEvent.contentOffset.y;
    scrollOffsetRef.current = offset;
    // Save scroll position to AsyncStorage for persistence
    if (offset > 0) {
      AsyncStorage.setItem('bookingListScrollOffset', offset.toString());
    }
  };

  const handleContentSizeChange = async () => {
    // Restore scroll position after content loads
    if (shouldRestoreScrollRef.current) {
      try {
        const savedOffset = await AsyncStorage.getItem('bookingListScrollOffset');
        const offset = savedOffset ? parseFloat(savedOffset) : scrollOffsetRef.current;
        
        if (offset > 0) {
          setTimeout(() => {
            flatListRef.current?.scrollToOffset({
              offset: offset,
              animated: false,
            });
            shouldRestoreScrollRef.current = false;
          }, 100);
        }
      } catch (error) {
        console.error('Error restoring scroll position:', error);
      }
    }
  };

  // Only show full-screen loading on initial load (when no data exists)
  if (isLoading && (getOrderList?.length === 0 || getOrderList === null)) {
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.headerContainer}>
        <Header screenName = "My Bookings"/>
      </View>
      {Platform.OS === 'ios' && (
        <Modal
          animationType="slide"
          transparent
          visible={iosPaymentMethodModalVisible}
          onRequestClose={() => resetPaymentUiState()}>
          <TouchableWithoutFeedback onPress={() => resetPaymentUiState()}>
          <View style={styles.iosPaymentChoiceOverlay}>
              <TouchableWithoutFeedback onPress={() => {}}>
                <View style={styles.iosPaymentChoiceCard}>
                  <Text style={styles.iosPaymentChoiceTitle}>{t('Choose payment method')}</Text>
                  <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={[styles.gradientButton, {width: '100%', flex: undefined}]}>
                    <TouchableOpacity
                      style={styles.bookButton}
                      onPress={() => {
                        setIosPaymentMethodModalVisible(false);
                        setTimeout(() => startPaymentWithMethod('credit_card', selectedBookingItem), 300);
                      }}>
                      <Text style={styles.bookButtonText}>{t('Credit Card')}</Text>
                    </TouchableOpacity>
                  </LinearGradient>
                  <Text style={styles.iosPaymentChoiceOr}>{t('or')}</Text>
                  <TouchableOpacity
                    style={[styles.iosPaymentChoiceButton, styles.iosPaymentChoiceButtonApplePay]}
                    onPress={() => {
                      setIosPaymentMethodModalVisible(false);
                      setTimeout(() => startPaymentWithMethod('apple_pay', selectedBookingItem), 300);
                    }}>
                    <Text style={styles.iosPaymentChoiceButtonText}>{t('Apple pay')}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
       {
        

        <FlatList
          ref={flatListRef}
          data={getOrderList}
          keyExtractor={(_, index) => index.toString()}
          showsVerticalScrollIndicator={false} 
          refreshing={isLoading}
          onRefresh={() => fetchOrderBookingDetails(true)}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={handleContentSizeChange}
          renderItem={({item}) => (
            <BookingCard
              item={item}
              onPressCard={handleCardPress}
              onPressPay={handlePayNowPress}
              isCardDisabled={!!activePayBookingNo || onlinePayStep !== 'idle'}
              isPayDisabled={!!activePayBookingNo || onlinePayStep !== 'idle'}
              isPayProcessing={
                !!activePayBookingNo &&
                String(item?.Booking_No || item?.bookingId || '') ===
                  activePayBookingNo
              }
            />
          )}
            contentContainerStyle={{
              flexGrow: 1,
              paddingBottom: 100,
              justifyContent: (getOrderList?.length ?? 0) === 0 ? 'center' : 'flex-start',
              alignItems: (getOrderList?.length ?? 0) === 0 ? 'center' : 'stretch',
            }}
            ListEmptyComponent={!isLoading ? <NoDataComponent /> : null}
        />
       }
      <PaymentComponent
        visible={paymentModalVisible}
        method={onlineMethod}
        paymentConfig={paymentConfig}
        step={onlinePayStep}
        onClose={handlePaymentModalClose}
        onResult={handlePaymentResult}
        onMoyasarPaymentCreated={async payment => {
          if (!shouldRegisterVendorOrderForMoyasarPayment(payment)) {
            return true;
          }
          const ok = await ensureVendorOrderRegistered(payment.id);
          return !!ok;
        }}
      />
      {isScreenFrozen ? <View pointerEvents="auto" style={styles.freezeOverlay} /> : null}
    </SafeAreaView>
  );
};

export default BookingsScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingHorizontal: width * 0.05,
  },
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  methodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  methodChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: 18,
    backgroundColor: '#fff',
  },
  methodChipActive: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  methodChipText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: 13,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  methodChipTextActive: {
    color: '#fff',
  },
  gradientButton: {
    flex: 1,
    borderRadius: 25,
    overflow: 'hidden',
    //marginLeft: wp('2%'),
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
    fontFamily: FONT_FAMILY.fontFamilyWixSemiBold,
  },
  iosPaymentChoiceOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: wp('8%'),
  },
  iosPaymentChoiceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: hp('4%'),
    paddingHorizontal: wp('8%'),
    alignItems: 'center',
    minWidth: wp('84%'),
  },
  iosPaymentChoiceTitle: {
    fontSize: wp('5.5%'),
    color: '#1f2937',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    marginBottom: hp('3%'),
  },
  iosPaymentChoiceButton: {
    width: '100%',
    borderRadius: 999,
    paddingVertical: hp('1.7%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: hp('0.8%'),
  },
  iosPaymentChoiceButtonCreditCard: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  iosPaymentChoiceButtonApplePay: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  iosPaymentChoiceButtonText: {
    fontSize: wp('4.5%'),
    color: '#ffffff',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
  },
  iosPaymentChoiceOr: {
    fontSize: wp('4.2%'),
    color: '#374151',
    marginVertical: hp('1%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  paymentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: wp('4%'),
  },
  backArrow: {
    width: 10,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  header: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    // padding: 5,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E4E6EF',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 55,
    height: 55,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    // marginTop:30
  },
  cardIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  locationIcon: {
    width: 14,
    height: 18,
    resizeMode: 'contain',
    marginRight: 4,
  },
  rowBetween: {
    // flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    // flexDirection: 'row',
    alignItems: 'center',
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight:'medium',
    marginVertical: 8,
    color: '#00071A',
  },
  subText: {
    fontSize: 13,
    color: '#3f4254',
    marginVertical: 8,
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  bookingId: {
    fontSize: 14,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight:'600',
  },
  bold: {
    fontSize: 14,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight:'600',
  },
  sdlText: {
    fontSize: 14,
    color: '#00071A',
    fontWeight:'medium',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  allocated: {
    marginTop: 8,
    fontSize: 14,
    color: '#F89C47',
    fontWeight:'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    marginBottom: 4,
  },
  payNowButton: { // Slightly more padding for better touch target
  borderRadius: 100,
  alignSelf: 'flex-start',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 60,            // Ensures it doesn't get squished
  overflow: 'hidden',
  width: '100%',
  height: 30,
  },
  payNowText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight:'600'
  },
  paidButton: {
    backgroundColor: '#D4EDDA',
    borderWidth: 1.5,
    borderColor: '#1B5E20',
  },
  paidButtonText: {
    color: '#1B5E20',
    fontSize: 12,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
  },
  reportDelivered: {
    marginTop: 8,
    color: '#40c057',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 5,
  },

  middleSection: {
    flex: 1,
    paddingHorizontal: 10,
  },

  locationSection: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  statusWrapper: {
    marginTop: 10,
    paddingHorizontal: 10,
  },
  //   reportDelivered: { color: '#2ECC71' },
  denied: {
    color: '#E74C3C',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  pending: {
    color: '#F39C12',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  refunded: {
    color: '#9B59B6',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  completed: {
    color: '#16A085',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  partial: {
    color: '#D35400',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  delivered: {
    color: '#27AE60',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  confirmed: {
    color: '#2980B9',
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  freezeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    zIndex: 999,
  },
});
