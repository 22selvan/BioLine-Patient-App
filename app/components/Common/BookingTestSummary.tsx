import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Appearance,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  FlatList,
  TouchableWithoutFeedback,
  Platform,
  Dimensions,
  I18nManager,
  InteractionManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Header from './Header';
import {ScrollView} from 'react-native-gesture-handler';
import {useTranslation} from 'react-i18next';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {getCart} from '../../utils/cartStorage';
import {showToast} from '../../utils/toastService';
import {useSampleCollectionChargeMutation} from '../../redux/service/SampleCollectionCharge';
import {Modal} from 'react-native';
import {useDiscountCouponListMutation} from '../../redux/service/DiscountCouponList';
import {useValidateBookingMutation} from '../../redux/service/ValidateBookingService';
import {useOrderBookingMutation} from '../../redux/service/OrderBookingService';
import {
  orderTransformer,
  validateTranformer,
} from '../../utils/serviceRegDataFormator';
import {readFile} from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import {getSuffix} from '../../utils/dateSuffix';
import {useAppSettings} from '../../context/AppSettingContext';
import {ICONS, IMAGES} from '../../utils/SharedImages';
import {useCart} from '../../context/CartContext';
import RNFS from 'react-native-fs';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import {deleteDocumentImage, getAllSavedImages} from '../../utils/fileHelper';
import SpinnerIndicator from './SpinnerIndicator';
import { formatNegativeValue, IS_ARABIC } from '../../utils/utils';
import RiyalPrice from './RiyalPrice';
import {getConfigData} from '../../utils/ConfigStorage';
import {MOYASAR_CALLBACK_URL} from '../../utils/URL';
import {
  useCreateVendorPaymentOrderMutation,
  useGetPaymentVendorListMutation,
  useGetVendorPaymentDetailsMutation,
  useVerifyVendorPaymentMutation,
} from '../../redux/service/VendorPaymentService';
import {
  CreditCardConfig,
  ApplePay,
  ApplePayConfig,
  PaymentConfig,
  PaymentResponse,
  PaymentStatus,
  type PaymentResult,
} from 'react-native-moyasar-sdk';
import { Microscope } from 'lucide-react-native';
import { useOrganMutation } from '../../redux/service/OrganListService';
import ArabicCreditCard from './ArabicCreditCard';

type CartItem = {
  Service_Code: string;
  Service_Name: string;
  T_Bill_Amount: number;
  Organ_Name?: string;
  Service_Type?: 'P' | 'T';
  Amount?: number;
  Result?: string;
  Suppress_Discount?: boolean;
  Prof_image?: string;
  Organ_Code?: string;
  Tests_Count?: number;
  MrpRate?: number;
};

type OnlinePaymentMethod = 'credit_card' | 'apple_pay';
type OnlinePayStep =
  | 'idle'
  | 'validating'
  | 'awaiting_payment'
  | 'verifying';

type PaymentMeta = {
  transactionRef: string;
  paymentStatus: 'paid' | 'failed' | 'pending';
  paidAmount: number;
};

type PaymentVendorContext = {
  vendorName: string;
  companyToken: string;
  merchantOrderId?: string;
  transactionId?: string;
  currencyCode?: string;
  /** From Details API merchantKey — Moyasar publishable key; backend selects env */
  merchantKey?: string;
  /** From Details API merchantId — Apple Pay merchant id */
  merchantId?: string;
};

const {width, height} = Dimensions.get('window');
const BookingTestSummary = ({route}: any) => {
  const bookingDetails = route?.params;

  const [showTestDetails, setShowTestDetails] = useState(false);
  const [showDetails, setShowDetails] = useState(true);

  const {t, i18n} = useTranslation();
  const {settings} = useAppSettings();

  const fallbackDate = new Date();
  const [year, month, day] = (bookingDetails?.selectedDate || '')
    .split('/')
    .map(Number);
  const appointmentDate = new Date(
    Number.isFinite(year) ? year : fallbackDate.getFullYear(),
    (Number.isFinite(month) ? month : fallbackDate.getMonth() + 1) - 1,
    Number.isFinite(day) ? day : fallbackDate.getDate(),
  );

  // Time conversion (e.g., "18:05" → "6:05 PM")
  const [hourStr, minuteStr] = (bookingDetails?.selectedSlot || '00:00').split(
    ':',
  );
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  const timeFormatted = new Date(appointmentDate);
  timeFormatted.setHours(hour, minute);

  const time = timeFormatted.toLocaleTimeString(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const dayNumber = appointmentDate.getDate();
  const monthName = appointmentDate.toLocaleString(i18n.language, {
    month: 'long',
  });

  const suffix = getSuffix(dayNumber);
  const [sampleCollectionchargeAPIReq, {error: sampleError}] =
    useSampleCollectionChargeMutation();
  const [discountCouponListAPIReq, {error: discountCouponError}] =
    useDiscountCouponListMutation();
  const [validateBookingAPIReq, {error: validateBookingError}] =
    useValidateBookingMutation();
  const [orderBookingAPIReq, {error: OrderBookingError}] =
    useOrderBookingMutation();
  const [getPaymentVendorListAPIReq] = useGetPaymentVendorListMutation();
  const [getVendorPaymentDetailsAPIReq] = useGetVendorPaymentDetailsMutation();
  const [createVendorPaymentOrderAPIReq] = useCreateVendorPaymentOrderMutation();
  const [verifyVendorPaymentAPIReq] = useVerifyVendorPaymentMutation();
  const navigation = useNavigation();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [billingData, setBillingData] = useState({
    discount: 0,
    netTotalAmount: 0,
    totalBillAmount: 0,
    patientAmount: 0,
    subTotal: 0,
    totalInsurance: 0,
    vatAmount: 0,
  });
  const [collectionCharge, setCollectionCharge] = useState(0);
  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [couponCode, setCouponCode] = useState(null);
  const [couponList, setCouponList] = useState([]);
  const [userSavedAmount, setUserSavedAmount] = useState(0);
  const [overallSavedAmt, setOverallSavedAmt] = useState(0);
  const [parsedSelectedFirmNo, setParsedSelectedFirmNo] = useState(null);
  const [parsedUser, setParsedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [isOnlinePaying, setIsOnlinePaying] = useState(false);
  const [onlineMethod, setOnlineMethod] =
    useState<OnlinePaymentMethod>('credit_card');
  const [onlinePayStep, setOnlinePayStep] = useState<OnlinePayStep>('idle');
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  /** Bumps when opening the payment modal so iOS remounts native PassKit children (avoids stuck touches after Apple Pay errors). */
  const [paymentModalSession, setPaymentModalSession] = useState(0);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [paymentVendorContext, setPaymentVendorContext] =
    useState<PaymentVendorContext | null>(null);
  const paymentVendorContextRef = useRef<PaymentVendorContext | null>(null);
  const lastRegisteredMoyasarPaymentIdRef = useRef<string | null>(null);

  useEffect(() => {
    paymentVendorContextRef.current = paymentVendorContext;
  }, [paymentVendorContext]);
  /** On iOS: show modal to choose Credit Card vs Apple Pay before opening payment UI */
  const [iosPaymentMethodModalVisible, setIosPaymentMethodModalVisible] =
    useState(false);
  /**
   * Mount Apple Pay only after the payment modal has settled. Presenting PassKit while an
   * `overFullScreen` RN Modal is animating commonly freezes iOS (main-thread / VC hierarchy).
   */
  const [iosApplePayMountReady, setIosApplePayMountReady] = useState(false);
  const [organList, setOrganList] = useState([]);
  const [organAPIReq] = useOrganMutation();
  const isOnlinePaymentInProgress = isOnlinePaying || onlinePayStep !== 'idle';

  const {clearCart, removePrescriptions,clearPrescriptions} = useCart();

console.log(paymentConfig,"paymentVendorContext==>");

  const DEFAULT_CALLBACK_URL = 'https://sdk.moyasar.com/return';

  useEffect(() => {
    const fetchCart = async () => {
      const cart = await getCart();
      setCartItems(cart);
    };
    fetchCart();
    getDiscountCoupons();
    // getLocalData();
  }, []);

  const getAllPrescription = async () => {
    const allPrescription = await getAllSavedImages();
    setPrescriptions(allPrescription);
  };
  useFocusEffect(
    useCallback(() => {
      getLocalData();
      getAllPrescription();
    }, []),
  );

  const getLocalData = async () => {
    const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
    const parsedSelected = SelectedFirmNo ? JSON.parse(SelectedFirmNo) : null;
    setParsedSelectedFirmNo(parsedSelected);
    const selectedUser: any = await AsyncStorage.getItem('selectedUser');
    const user = selectedUser ? JSON.parse(selectedUser) : null;
    setParsedUser(user);
    const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const parsedDetails = storedUserDetails
      ? JSON.parse(storedUserDetails)
      : null;
    setUserDetails(parsedDetails);
  };
  useEffect(() => {
    handleCalculation();
    getSampleCollectioncharge();
  }, [cartItems, couponCode,]);

  const handleCalculation = async () => {
    if (cartItems && cartItems.length > 0) {
      let subtotal = 0;
      let totalVat = 0;
      let totalDiscount = 0;
      let totalInsurance = 0;

      cartItems.forEach(item => {
        console.log(item, 'item111111111111111');
        const vat = parseFloat(item.T_VAT_Amount || '0');
        const base = parseFloat(item.Amount || '0');
        const discount = parseFloat(item.T_Discount_Amount || '0');
        const insurance = parseFloat(item.T_Medical_Aid_Amount || '0');

        subtotal += base;
        totalVat += vat;
        totalDiscount += discount;
        totalInsurance += insurance;
      });

      const netTotal = subtotal - totalDiscount;
      const totalBill = netTotal + totalVat;
      const patientPayable = totalBill - totalInsurance; //applies only on insurance process
      const couponDiscount = couponCode?.Offer_Percentage
        ? (totalBill * couponCode.Offer_Percentage) / 100
        : 0;
      const finalPayable = totalBill - couponDiscount;
      console.log(subtotal,totalVat,totalDiscount,totalInsurance,netTotal,totalBill,patientPayable,couponDiscount,finalPayable, 'billingData');
      setUserSavedAmount(couponDiscount);
      setOverallSavedAmt((totalDiscount || 0) + couponDiscount);
      setBillingData({
        subTotal: subtotal,
        vatAmount: totalVat,
        discount: totalDiscount,
        netTotalAmount: netTotal,
        totalBillAmount: totalBill,
        totalInsurance: totalInsurance,
        patientAmount: finalPayable,
      });
    }
  };

  const getSampleCollectioncharge = async () => {
    setLoading(true)
    const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const parsedDetails = storedUserDetails
      ? JSON.parse(storedUserDetails)
      : null;
    if (cartItems && cartItems.length > 0) {
      const subTotal = cartItems.reduce((sum, item) => {
        const value = parseFloat(item.T_Sub_Total || 0);
        return sum + value;
      }, 0);
      let payload = {
        Mode: 'V',
        Pt_Code: '',
        Bill_Amount: subTotal,
        Ref_Code: '00000000',
        Coverage_Percent: 0,
        UserName: parsedDetails?.UserName,
        BookingType:
          bookingDetails?.selectedVisitType == t('Home Visit') ? 'H' : 'W',
        Service_Code: null,
        Discount_Percentage: parsedUser?.Discount_Percentage,
        Pt_Code: parsedUser?.Pt_Code,
        Gender_Code:parsedUser?.Pt_Gender_Code,
        Nationality: parsedUser?.Pt_Nationality,
      };

      try {
        setLoading(false)
        const result = await sampleCollectionchargeAPIReq(payload).unwrap();

        // Check if Message is an array before accessing
        if (Array.isArray(result?.Message) && result?.Message?.[0]) {
          setCollectionCharge(result?.Message?.[0]?.Collection_Charge || 0);
        } else {
          setCollectionCharge(0);
        }
      } catch (err) {
         setLoading(false)
        console.error('Failed to fetch organ list:', err);
        setCollectionCharge(0);
      }
    }else{
      setLoading(false)
    }
  };

  const getPayableAmount = () => {
    const total =
      parseFloat(billingData?.patientAmount || 0) + parseFloat(collectionCharge || 0);
    return Number(total.toFixed(2));
  };

  const toMinorUnits = (amount: number) => Math.round(amount * 100);
  console.log(cartItems,bookingDetails,parsedUser,billingData,collectionCharge, 'cartItems');

  const buildBookingPayload = (
    cartItems: CartItem[],
    isOnlinePayment: boolean,
    extraFields = {},
  ) => ({
    UserName: userDetails?.UserName,
    Booking_Type:
      bookingDetails?.selectedVisitType === 'Home Visit' ? 'H' : 'W',
    Firm_No: parsedSelectedFirmNo,
    Visit_Time: bookingDetails?.selectedSlot,
    Pt_Code: parsedUser?.Pt_Code,
    Address_Type: bookingDetails?.selectedAddress?.Address_Type_Code || '01',
    Pay_Mode: isOnlinePayment ? 'O' : 'C',
    File_Extension1: prescriptions[0] ? 'jpeg' : '',
    Prescription_File1: prescriptions[0] || '',
    File_Extension2: prescriptions[1] ? 'jpeg' : '',
    Prescription_File2: prescriptions[1] || '',
    Visit_Date: bookingDetails?.selectedDate,
    Zero_Payment: false,
    Gender_Code:parsedUser?.Pt_Gender_Code,
    Nationality: parsedUser?.Pt_Nationality,
    Discount_Percentage: parsedUser?.Discount_Percentage,
    Sample_Collect_Charge: collectionCharge,
    Sc_Patient_Share: collectionCharge,
    Ref_Type: 'S',
    Client_Type: 'S',
    Ref_Code: '00000000',
    Promo_Code: couponCode ? couponCode?.Coupon_Code : '',
    Sponsor_Paid: couponCode ? userSavedAmount : 0,
    Medical_Aid_No: '',
    ...extraFields,
  });
  console.log(buildBookingPayload, 'buildBookingPayload');

  const handleValidateBooking = async (
    isOnlinePayment: boolean,
    options?: {skipPlaceOrder?: boolean; paymentMeta?: PaymentMeta},
  ) => {
    setLoading(true)
    const rawPayload = buildBookingPayload(cartItems, isOnlinePayment, {
      // Additional fields from the API specification
      Service_Reg_Data: JSON.stringify(validateTranformer(cartItems)),
      Doctor_Code: '',
      Coverage: 0,
      Medical_Aid_No: '',
      Sponsor_Paid: '2',
      Pays_VAT: 'Y',
    });
    console.log(rawPayload, 'rawPayload');
    try {
      const result = await validateBookingAPIReq(rawPayload).unwrap();
      console.log(result,"result==>");
      // Check if Message is an array before accessing
      if (Array.isArray(result?.Message) && result?.Message?.[0]?.IsValidated == true) {
        if (options?.skipPlaceOrder) {
          setLoading(false);
          return true;
        }
        await handlePlacingOrder(isOnlinePayment, options?.paymentMeta);
      }
       setLoading(false)
       return true;
    } catch (error: any) {
      console.error('Failed to validate booking:', error);
       setLoading(false)
      if (error?.status === 404) {
        const errorMessage = Array.isArray(error?.Message) 
          ? error?.Message?.[0]?.Message 
          : (typeof error?.Message === 'string' ? error?.Message : error?.data?.Message?.[0]?.Message || 'Failed to validate booking');
        showToast('error', errorMessage);
      } else {
        console.log(error);
      }
      return false;
    }
  };

  const handlePlacingOrder = async (
    isOnlinePayment: boolean,
    paymentMeta?: PaymentMeta,
  ) => {
    const onlinePaidAmount = getPayableAmount();
    const rawPayload = buildBookingPayload(cartItems, isOnlinePayment, {
      Service_Reg_Data: JSON.stringify(orderTransformer(cartItems)),
      Paid_Amount: isOnlinePayment ? (paymentMeta?.paidAmount ?? onlinePaidAmount) : 0,
      Pay_Ref_No : isOnlinePayment ? (paymentMeta?.transactionRef || '') : '',
      transactionId:isOnlinePayment ? (paymentMeta?.transactionRef || '') : '',
      Pays_VAT: 'N',
      Package: '',
      IsValidated: true,
      Bill_Amount: '0',
      Discount_Amount: '0',
      Due_Amount: '0',
      Payment_Gateway: isOnlinePayment ? 'MOYASAR' : '',
    });
console.log(rawPayload,"xxxxxxxxx")


    try {
      const result = await orderBookingAPIReq(rawPayload).unwrap();
      if (result?.Code == 200) {
        clearCart();
        removeImage(prescriptions);
        // Check if Message is an array before accessing
        const successMessage = Array.isArray(result?.Message) 
          ? result?.Message?.[0]?.Description 
          : (typeof result?.Message === 'string' ? result?.Message : 'Booking successful');
        const bookingNo = Array.isArray(result?.Message) 
          ? result?.Message?.[0]?.Booking_No 
          : null;
        showToast('success', successMessage);
        navigation.navigate('AppointmentConfirmation', {
          bookingDetails,
          user: parsedUser,
          booked: {
            day: dayNumber,
            suffix: suffix,
            monthName: monthName,
            time: time,
          },
          bookingId: bookingNo,
          paidAmt: (
            parseFloat(billingData?.patientAmount || 0) +
            parseFloat(collectionCharge || 0)
          ).toFixed(2),
          cartItems,
          titleText: handleTitle(),
          paymentStatus: isOnlinePayment
            ? paymentMeta?.paymentStatus || 'pending'
            : 'pending',
        });
        clearData();
      }
    } catch (error: any) {
      console.error('Failed to Order booking:', error);
      if (error?.status === 404) {
        const errorMessage = Array.isArray(error?.Message) 
          ? error?.Message?.[0]?.Message 
          : (typeof error?.Message === 'string' ? error?.Message : error?.data?.Message?.[0]?.Message || 'Failed to place order');
        showToast('error', errorMessage);
      } else {
        console.log(error);
      }
    }
  };
  const removeImage = async prescriptionsToRemove => {
    await Promise.all(
      prescriptionsToRemove.map(async (img, index) => {
        await deleteDocumentImage(img);
        removePrescriptions(index); // Optional: can switch to passing image reference instead
      }),
    );
    clearPrescriptions()
    setPrescriptions(prev =>
      prev.filter(p => !prescriptionsToRemove.some(r => r.uri === p.uri)),
    );
  };
  const clearData = async () => {
    try {
      // List the specific keys you want to remove
      const keysToRemove = ['cart'];
      // Remove them one by one
      await AsyncStorage.multiRemove(keysToRemove);
    } catch (error) {
      console.log(error.message, '<=== order screen async clear error');
    }
  };
  const getDiscountCoupons = async () => {
    const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
    let payload = {
      UserType: null,
      UserName: null,
      Type: null,
      Promo_Code: null,
      Firm_No: SelectedFirmNo,
      AppType: null,
      Language: 'en-US',
      MobileApp: null,
      ServiceType: null,
    };

    try {
      const result = await discountCouponListAPIReq(payload).unwrap();

      // Check if Message is an array, otherwise set empty array
      if (Array.isArray(result?.Message)) {
        setCouponList(result?.Message);
      } else {
        setCouponList([]);
      }
    } catch (err) {
      console.error('Failed to fetch organ list:', err);
      setCouponList([]);
    }
  };
  useEffect(() => {
    if (sampleError) {
      setCollectionCharge(0);
    }
    if (validateBookingError && 'data' in validateBookingError) {
      const errorData = validateBookingError.data as any;
      const errorMessage = Array.isArray(errorData?.Message) 
        ? errorData?.Message?.[0]?.Message 
        : (typeof errorData?.Message === 'string' 
          ? errorData?.Message 
          : 'Failed to validate booking');
      showToast('error', errorMessage);
    }

    if (OrderBookingError && 'data' in OrderBookingError) {
      const errorData = OrderBookingError.data as any;
      const errorMessage = Array.isArray(errorData?.Message) 
        ? errorData?.Message?.[0]?.Message 
        : (typeof errorData?.Message === 'string' 
          ? errorData?.Message 
          : 'Failed to place order');
      showToast('error', errorMessage);
    }
  }, [sampleError, validateBookingError, OrderBookingError]);

  const handlePaymentFailure = (message?: string) => {
    setOnlinePayStep('idle');
    setIsOnlinePaying(false);
    resetPaymentUiState();
    console.log('handlePaymentFailure',message);
    showToast('error', message || t('Payment failed.... Please try again.'));
  };

  const resetPaymentUiState = () => {
    setIosPaymentMethodModalVisible(false);
    setPaymentModalVisible(false);
    setPaymentConfig(null);
    setPaymentVendorContext(null);
    setOnlinePayStep('idle');
    setIsOnlinePaying(false);
    lastRegisteredMoyasarPaymentIdRef.current = null;
  };

  const shouldRegisterVendorOrderForMoyasarPayment = (payment: PaymentResponse) =>
    !!payment.id &&
    payment.status !== PaymentStatus.failed &&
    payment.status !== PaymentStatus.voided;

  /**
   * Registers vendor Order with receipt = Moyasar payment id, after createPayment succeeds.
   * Idempotent per Moyasar payment id (covers credit card before 3DS + Apple Pay at result).
   */
  const registerVendorOrderAfterMoyasarCreate = async (
    moyasarPaymentId: string,
  ): Promise<boolean> => {
    if (lastRegisteredMoyasarPaymentIdRef.current === moyasarPaymentId) {
      return true;
    }
    const ctx = paymentVendorContextRef.current;
    console.log(paymentVendorContextRef,ctx,"ctx==xxxxxxxxxxxxxxxx>");
    if (!ctx?.vendorName || !ctx?.companyToken || !ctx?.merchantOrderId) {
      showToast(
        'error',
        t('Payment init failed (ORDER): missing vendor context.'),
      );
      return false;
    }

    const patientName = (
      parsedUser?.Pt_Name ||
      `${parsedUser?.Pt_First_Name || ''} ${parsedUser?.Pt_Middle_Name || ''}`.trim() ||
      userDetails?.UserName ||
      'Patient'
    ).trim();

    const orderPayload = {
      token: ctx.companyToken,
      refType: 'C' as const,
      refCode: String(parsedUser?.Pt_Code || '000000'),
      name: patientName,
      total: getPayableAmount().toFixed(2),
      currency: ctx.currencyCode || 'SAR',
      paymentType: 'WIO' as const,
      mobile: String(
        userDetails?.Mobile ||
          userDetails?.Mob_No ||
          userDetails?.MobileNo ||
          parsedUser?.Pt_Mobile ||
          '',
      ),
      email: String(
        userDetails?.Email ||
          userDetails?.EMail ||
          parsedUser?.Pt_Email ||
          '',
      ),
      receipt: moyasarPaymentId,
      merchantOrderId: String(ctx.merchantOrderId),
      source: 'mobile',
      platform: 'mobile',
    };

    try {
      const orderResult = await createVendorPaymentOrderAPIReq({
        vendorName: ctx.vendorName,
        payload: orderPayload,
      }).unwrap();

      if (!orderResult?.status) {
        showToast(
          'error',
          `Payment init failed (ORDER): ${orderResult?.message || 'Order creation failed.'}`,
        );
        return false;
      }
      if (!orderResult?.merchantOrderId) {
        showToast(
          'error',
          t('Payment init failed (ORDER): merchantOrderId missing.'),
        );
        return false;
      }

      lastRegisteredMoyasarPaymentIdRef.current = moyasarPaymentId;
      setPaymentVendorContext(prev => ({
        ...(prev || ctx),
        merchantOrderId:
          orderResult?.merchantOrderId || prev?.merchantOrderId || ctx.merchantOrderId,
        transactionId: orderResult?.transactionId || prev?.transactionId,
        currencyCode: prev?.currencyCode || ctx.currencyCode,
      }));
      return true;
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || t('Order registration failed.');
      showToast('error', message);
      return false;
    }
  };

  // Force light mode while payment modal is open so credit card inputs are visible in dark mode
  useEffect(() => {
    if (paymentModalVisible) {
      Appearance.setColorScheme('light');
      return () => {
        Appearance.setColorScheme(null);
      };
    }
  }, [paymentModalVisible]);

  const getOnlinePaymentConfig = async (
    method: OnlinePaymentMethod,
    vendorContext?: PaymentVendorContext | null,
  ): Promise<PaymentConfig | null> => {
    const configData = await getConfigData();
    const activeVendorContext = vendorContext || paymentVendorContext;
    // Prefer Details API merchantKey so backend controls test vs live
    const publishableKey =
      (activeVendorContext?.merchantKey && activeVendorContext.merchantKey.trim()) ||
      (__DEV__
        ? configData?.moyasar_publishable_key_live
        : configData?.moyasar_publishable_key_live) ||
      '';
    if (!publishableKey) {
      showToast('error', t('Payment configuration is missing.'));
      return null;
    }

    const amount = getPayableAmount();
    if (amount <= 0) {
      showToast('error', t('AmountZeroCannotPayOnlineUsePayCash'));
      return null;
    }

    // Prefer Details API merchantId for Apple Pay
    const merchantId =
      (activeVendorContext?.merchantId && activeVendorContext.merchantId.trim()) ||
      configData?.moyasar_apple_pay_merchant_id ||
      'merchant.com.slimsmobile.patient';

    const applePayConfig =
      method === 'apple_pay' && Platform.OS === 'ios'
        ? new ApplePayConfig({
            merchantId,
            label: 'BioLine - Patients',
            manual: false,
            saveCard: false,
          })
        : undefined;

    return new PaymentConfig({
      publishableApiKey: publishableKey,
      amount: toMinorUnits(amount),
      merchantCountryCode: 'SA',
      currency: activeVendorContext?.currencyCode || 'SAR',
      description: `Booking payment for ${parsedUser?.Pt_Code || 'patient'}`,
      metadata: {
        merchantOrderId: activeVendorContext?.merchantOrderId || '',
        paymentType:"PAY",
        refType:"S",
        refCode:"00000000",
        transactionId: activeVendorContext?.transactionId || '',
        name: parsedUser?.Pt_Name || '',
        platform:"Mobile",
      },
      supportedNetworks: ['mada', 'visa', 'mastercard', 'amex'],
      creditCard: new CreditCardConfig({
        manual: false,
        saveCard: false,
      }),
      applePay: applePayConfig,
      createSaveOnlyToken: false,
      callbackUrl: DEFAULT_CALLBACK_URL,
    });
  };

  const initializePaymentVendorContext = async (): Promise<PaymentVendorContext | null> => {
    try {
      const list = await getPaymentVendorListAPIReq({clientId: 'LMS'}).unwrap();
      console.log(list,"list")
      const vendorName = (list?.vendorName || '').trim();
      console.log(vendorName,"vendorName")
      const listToken = (list?.companyToken || '').trim();
      if (!vendorName || !listToken) {
        showToast('error', t('Payment init failed (LIST): vendorName/companyToken missing.'));
        return null;
      }

      const details = await getVendorPaymentDetailsAPIReq({
        vendorName,
        payload: {
          token: listToken,
          createId: true,
        },
      }).unwrap();
      console.log(details,"details")
      const companyToken = (details?.companyToken || listToken || '').trim();
      if (!companyToken) {
        showToast('error', t('Payment init failed (DETAILS): companyToken missing.'));
        return null;
      }

      const merchantOrderId = String(details?.merchantOrderId || '').trim();
      if (!merchantOrderId) {
        showToast('error', t('Payment init failed (DETAILS): merchantOrderId missing.'));
        return null;
      }

      const currencyCode = String(
        details?.currencyCode || list?.currencyCode || 'SAR',
      ).trim();
      const detailsMerchantKey = String(details?.merchantKey || '').trim();
      const detailsMerchantId = String(details?.merchantId || '').trim();
      const context: PaymentVendorContext = {
        vendorName,
        companyToken,
        merchantOrderId,
        currencyCode: currencyCode || 'SAR',
        ...(detailsMerchantKey ? {merchantKey: detailsMerchantKey} : {}),
        ...(detailsMerchantId ? {merchantId: detailsMerchantId} : {}),
      };
      setPaymentVendorContext(context);
      return context;
    } catch (error: any) {
      const step = error?.step || 'VENDOR';
      const message =
        error?.message || error?.data?.message || t('Unable to initialize payment flow');
      showToast('error', `Payment init failed (${step}): ${message}`);
      return null;
    }
  };

  const handlePaymentResult = async (result: PaymentResult) => {
    try {
      const resultObj = result as any;
      if (
        result instanceof PaymentResponse &&
        shouldRegisterVendorOrderForMoyasarPayment(result)
      ) {
        const registered = await registerVendorOrderAfterMoyasarCreate(result.id);
        if (!registered) {
          handlePaymentFailure(
            t('Payment init failed (ORDER): could not register order.'),
          );
          resetPaymentUiState();
          return;
        }
      }

      console.log('[PaymentModal] result callback', {
        resultObj,
        method: onlineMethod,
        status: resultObj?.status,
        name: resultObj?.name,
        message: resultObj?.message,
      });
      const status = ((resultObj?.status || '') as string).toLowerCase();
      const response = resultObj|| {};
console.log("working handlePaymentResult",resultObj,response)
      // SDK may return error objects (GeneralError/NetworkError) with no payment status.
      if (!status && (resultObj?.message || resultObj?.error)) {
        handlePaymentFailure(
          resultObj?.message || resultObj?.error || t('Payment failed. Please try again.'),
        );
        resetPaymentUiState();
        return;
      }

      if (status === 'cancelled_by_user' || status === 'canceled_by_user') {
        showToast('error', t('Payment canceled by user.'));
        resetPaymentUiState();
        return;
      }

      // if (!paymentId && resultObj?.message === 'cancelled_by_user') {
      //   showToast('error', t('Payment canceled by user.'));
      //   resetPaymentUiState();
      //   return;
      // }
      
      const paymentId =
      (response as any)?.id ||
      (response as any)?.paymentId ||
      resultObj?.id;
      
      if (!paymentId) {
        handlePaymentFailure(t('Unable to read payment reference.'));
        resetPaymentUiState();
        return;
      }
      
      if (!paymentId) {
        console.log('[BookingPay] missing payment id', {resultObj});
        handlePaymentFailure(t('Unable to read payment reference.'));
        resetPaymentUiState();
        return;
      }

      if (status !== 'paid') {
        if (status === 'failed') {
          console.log('status === failed',status);
          handlePaymentFailure(t('Payment failed. Please try again.'));
          resetPaymentUiState();
          return;
        }
        resetPaymentUiState();
        showToast('error', t('Payment canceled by user.'));
        return;
      }

      setOnlinePayStep('verifying');
      showToast('success', t('Verifying payment...'));
      const totalAmount = getPayableAmount();
      const configData = await getConfigData();
      const orderId =
        (response as any)?.orderId ||
        (response as any)?.order_id ||
        (response as any)?.merchantOrderId ||
        (response as any)?.merchant_order_id ||
        (response as any)?.metadata?.orderId ||
        (response as any)?.metadata?.order_id ||
        (response as any)?.metadata?.merchantOrderId ||
        resultObj?.orderId ||
        resultObj?.order_id ||
        paymentVendorContext?.merchantOrderId ||
        '';
      const tokenNumber =
        paymentVendorContext?.companyToken ||
        configData?.moyasar_verify_token_number ||
        '';
      const vendorName = paymentVendorContext?.vendorName || '';
      const tokenSource = paymentVendorContext?.companyToken
        ? 'context.companyToken'
        : 'config.moyasar_verify_token_number';
      console.log('[PaymentVerify] token source', {tokenSource},configData);

      const missingFields: string[] = [];
      if (!vendorName) missingFields.push('vendorName');
      if (!paymentId) missingFields.push('transactionId');
      if (!orderId) missingFields.push('orderId');
      if (!tokenNumber) missingFields.push('tokenNumber');
      if (missingFields.length) {
        handlePaymentFailure(
          `Payment verification payload missing: ${missingFields.join(', ')}`,
        );
        resetPaymentUiState();
        return;
      }

      const verifyResult = await verifyVendorPaymentAPIReq({
        vendorName,
        transactionId: paymentId,
        orderId,
        token: tokenNumber,
      }).unwrap();

      console.log('verifyResult', verifyResult,vendorName,paymentId,orderId,tokenNumber);

      if (!verifyResult?.status) {
        handlePaymentFailure(
          verifyResult?.message || t('Payment verification failed.'),
        );
        resetPaymentUiState();
        return;
      }

      setPaymentModalVisible(false);
      await handlePlacingOrder(true, {
        transactionRef: verifyResult?.paymentId || paymentId,
        paymentStatus: verifyResult?.status ? 'paid' : 'failed',
        paidAmount: totalAmount,
      });
      setOnlinePayStep('idle');
      setIsOnlinePaying(false);
    } catch (error: any) {
      handlePaymentFailure(
        error?.data?.message || error?.message || t('Payment verification failed.'),
      );
      resetPaymentUiState();
    }
  };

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
      setIsOnlinePaying(false);
      showToast('error', t('Paymentyyy did not start. Please try again.'));
      resetPaymentUiState();
      setIosPaymentMethodModalVisible(false);
    }, 12000);

    return () => clearTimeout(timeoutId);
  }, [paymentModalVisible, onlinePayStep, onlineMethod, t]);

  useEffect(() => {
    const shouldDeferApplePayMount =
      Platform.OS === 'ios' &&
      paymentModalVisible &&
      onlineMethod === 'apple_pay' &&
      paymentConfig != null;

    if (!shouldDeferApplePayMount) {
      setIosApplePayMountReady(false);
      return;
    }

    setIosApplePayMountReady(false);
    let rafId: number | null = null;
    const interactionHandle = InteractionManager.runAfterInteractions(() => {
      rafId = requestAnimationFrame(() => setIosApplePayMountReady(true));
    });
    const fallbackId = setTimeout(() => setIosApplePayMountReady(true), 600);

    return () => {
      interactionHandle.cancel();
      clearTimeout(fallbackId);
      if (rafId != null) {
        cancelAnimationFrame(rafId);
      }
      setIosApplePayMountReady(false);
    };
  }, [paymentModalVisible, onlineMethod, paymentModalSession, paymentConfig]);

  useEffect(() => {
    const fetchOrganList = async () => {
      try {
        const result = await organAPIReq({ServiceType: 'T'}).unwrap();
        console.log(result?.Message, 'fetch organ');

        setOrganList(result?.Message);
        setLoading(false);
      } catch (err) {
        console.log('Failed to fetch organ list:', err);
        setLoading(false);
      }
    };
    fetchOrganList();
  }, []);

  /**
   * Start online payment flow. On iOS you can pass the method chosen from the payment method modal.
   * @param selectedMethod - If provided (e.g. from iOS choice modal), use this instead of onlineMethod state.
   */
  const handleOnlinePayment = async (selectedMethod?: OnlinePaymentMethod) => {
    if (onlinePayStep !== 'idle') {
      return;
    }
    const payableAmount = getPayableAmount();
    if (!payableAmount || payableAmount <= 0) {
      showToast('error', t('AmountZeroCannotPayOnlineUsePayCash'));
      return;
    }
    const method = selectedMethod ?? onlineMethod;
    if (selectedMethod != null) {
      setOnlineMethod(selectedMethod);
    }

    setIsOnlinePaying(true);
    setOnlinePayStep('validating');
    showToast('success', t('Validating booking...'));
    const isValidated = await handleValidateBooking(true, {skipPlaceOrder: true});
    if (!isValidated) {
      setOnlinePayStep('idle');
      setIsOnlinePaying(false);
      resetPaymentUiState();
      return;
    }

    // if (method === 'apple_pay' && Platform.OS === 'ios') {
    //   const isEmulator = await DeviceInfo.isEmulator();
    //   if (isEmulator) {
    //     resetPaymentUiState();
    //     showToast(
    //       'error',
    //       t('Apple Pay requires a physical iPhone. Simulator is not supported.'),
    //     );
    //     return;
    //   }
    // }

    showToast('success', t('Initializing payment...'));
    const vendorContext = await initializePaymentVendorContext();
    if (!vendorContext) {
      resetPaymentUiState();
      return;
    }

    const config = await getOnlinePaymentConfig(method, vendorContext);
    if (!config) {
      setOnlinePayStep('idle');
      setIsOnlinePaying(false);
      resetPaymentUiState();
      return;
    }
    console.log(config,"config==xxxxxxxxxxxxxxxx>");

    setOnlinePayStep('awaiting_payment');
    console.log('[PaymentModal] open', {method, platform: Platform.OS});
    showToast('success', t('Opening payment...'));
    setPaymentConfig(config);
    setPaymentModalSession(s => s + 1);
    setPaymentModalVisible(true);
    
  };

  const handleCashPayment = () => {
    handleValidateBooking(false);

    // navigation.navigate('AppointmentConfirmation');
  };

  const renderItem = ({item, index}: {item: CartItem, index: number}) => {
    // Package (P): current design; Test (!== P): reference design with organ image
    const isP = item?.Service_Type === 'P';
    const organ =
      !isP &&
      organList?.find((o: any) => o?.Org_Code === item?.Organ_Code);

    if (isP) {
      // Current code: Package card design with API data
      const amount = item?.Amount ?? 0;
      const showOldPrice =
        item?.MrpRate != null &&
        Number(item.MrpRate) > amount;
      return (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('TestDetailsScreen' as never, {item} as never)
          }
          style={styles.testCard}>
          <View style={styles.testCardContent}>
            <View style={styles.packageLeftBlock}>
              <Image
                source={
                  item?.Prof_image && String(item.Prof_image).trim()
                    ? {uri: String(item.Prof_image).trim()}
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
                    flexShrink: 1,
                  }}>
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
                  gap: hp('0.5%'),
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
                      {item?.Tests_Count ?? 0}
                    </Text>
                  </View>
                </View>

                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <RiyalPrice
                    amount={String(amount.toFixed(2))}
                    textStyle={styles.price}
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
        </TouchableOpacity>
      );
    }

    // Test card (!== P): organ image + home collection + test count (no Result/hour)
    const organForTest = organList?.find((o: any) => o?.Org_Code === item?.Organ_Code);
    const testAmount = item?.Amount ?? 0;
    const testShowOldPrice =
      item?.T_Bill_Amount != null && Number(item.T_Bill_Amount) > testAmount;
    return (
      <TouchableOpacity
        key={`${item?.Service_Name}_${index}`}
        style={styles.testCard}>
        <View style={styles.testCardContent}>
          <View
            style={[
              styles.cardLeftBlock,
              styles.cardLeftBlockCircle,
            ]}>
            <Image
              source={
                organForTest?.Image_Path && String(organForTest.Image_Path).trim()
                  ? {uri: String(organForTest.Image_Path).trim()}
                  : IMAGES.Doctors
              }
              resizeMode='contain'
              style={[styles.cardImage, styles.cardImageCircle]}
            />
          </View>
          <View style={styles.testInfo}>
            <View style={[styles.packageHeader]}>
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
                gap: hp('0.5%'),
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
                  columnGap: wp('2%'),
                }}>
                <RiyalPrice
                  amount={String(testAmount.toFixed(2))}
                  textStyle={styles.testPrice}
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
      </TouchableOpacity>
    );
  };

  const handleCouponSelection = item => {
    setCouponCode(item);
    setCouponModalVisible(false);
  };
const handleTitle = () => {
  const hasTests = cartItems.length > 0;
  const hasPrescriptions = prescriptions.length > 0;

  if (hasTests && hasPrescriptions) {
    return t("Prescription Uploaded and Selected Test(s)");
  } else if (!hasTests && hasPrescriptions) {
    return t("Prescription Uploaded");
  } else if (hasTests && !hasPrescriptions) {
    return t("Selected Test(s)");
  } else {
    return "";
  }
};

    if (isLoading)
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );
  return (
    <SafeAreaView style={styles.container}>
      <Modal
        animationType="slide"
        transparent={true}
        visible={couponModalVisible}
        onRequestClose={() => setCouponModalVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setCouponModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {t('Select Coupon or Discount Points..')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setCouponModalVisible(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={couponList}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({item, index}) => (
                    <TouchableOpacity
                      key={`${item?.Coupon_Desc}_${index}`}
                      style={styles.couponCard}
                      onPress={() => {
                        handleCouponSelection(item);
                      }}>
                      <View style={styles.couponHeader}>
                        <Text style={styles.couponCode}>
                          {item?.Coupon_Code}
                        </Text>
                        <Text style={styles.couponAmount}>
                          {item?.Offer_Percentage}%
                        </Text>
                      </View>
                      <Text style={styles.couponDescription}>
                        {item.Coupon_Desc}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      {/* iOS: Payment method choice modal (Credit Card vs Apple Pay) before opening payment UI */}
      {Platform.OS === 'ios' && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={iosPaymentMethodModalVisible}
          onRequestClose={() => setIosPaymentMethodModalVisible(false)}>
          <TouchableWithoutFeedback onPress={() => setIosPaymentMethodModalVisible(false)}>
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
                        setTimeout(() => handleOnlinePayment('credit_card'), 300);
                      }}>
                      <Text style={styles.bookButtonText}>{t('Credit Card')}</Text>
                    </TouchableOpacity>
                  </LinearGradient>
                  <Text style={styles.iosPaymentChoiceOr}>{t('or')}</Text>
                  <TouchableOpacity
                    style={[styles.iosPaymentChoiceButton, styles.iosPaymentChoiceButtonApplePay]}
                    onPress={() => {
                      setIosPaymentMethodModalVisible(false);
                      setTimeout(() => handleOnlinePayment('apple_pay'), 300);
                    }}>
                    <Text style={styles.iosPaymentChoiceButtonText}>{t('Apple pay')}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}

      <Modal
        key={`moyasar-payment-${paymentModalSession}`}
        animationType="slide"
        transparent={true}
        presentationStyle={Platform.OS === 'ios' ? 'fullScreen' : undefined}
        visible={paymentModalVisible}
        onRequestClose={() => {
          if (onlinePayStep === 'verifying') {
            showToast('error', t('Please wait...'));
            return;
          }
          console.log('[PaymentModal] user close');
          resetPaymentUiState();
        }}>
        <View style={styles.paymentModalOverlay}>
          <View style={styles.paymentGatewayContainer}>
          <View style={[styles.header, {flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row'}]}>
          <Text style={[styles.title, {textAlign: I18nManager.isRTL ? 'left' : 'right'}]}>{'Complete Payment'}</Text>
              <TouchableOpacity
                onPress={() => {
                  console.log('[PaymentModal] header close');
                  resetPaymentUiState();
                  showToast('error', t('Payment canceled by user.'));
                }}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.paymentGatewayDivider} />
            {paymentConfig ? (
              onlineMethod === 'credit_card' ? (
                <ArabicCreditCard
                  paymentConfig={paymentConfig as PaymentConfig}
                  onPaymentResult={handlePaymentResult}
                  onMoyasarPaymentCreated={async payment => {
                    if (!shouldRegisterVendorOrderForMoyasarPayment(payment)) {
                      return true;
                    }
                    return registerVendorOrderAfterMoyasarCreate(payment.id);
                  }}
                />
              ) : Platform.OS === 'ios' && !iosApplePayMountReady ? (
                <View style={styles.applePayDeferredSpinner}>
                  <SpinnerIndicator />
                </View>
              ) : (
                <ApplePay
                  paymentConfig={paymentConfig as PaymentConfig}
                  onPaymentResult={handlePaymentResult}
                />
              )
            ) : (
              <SpinnerIndicator />
            )}
          </View>
        </View>
      </Modal>

      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        {/* <View style={{flexDirection:"row",alignItems:"center"}}> */}
        <TouchableOpacity
          disabled={isOnlinePaymentInProgress}
          onPress={() => navigation.pop(1)}
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            columnGap: 10,
            alignItems: 'center',paddingLeft: Platform.OS === 'ios' ? wp('3%') :0,
            opacity: isOnlinePaymentInProgress ? 0.6 : 1,
          }}>
          {t('<') == '<' ? (
            <ICONS.LeftIcon width={20} height={20} />
          ) : (
            <ICONS.RightIcon width={20} height={20} />
          )}
          <Text
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              // paddingHorizontal: wp('4%'),
              paddingVertical: hp('1%'),
              backgroundColor: 'white',
              fontSize: wp('4.5%'),
              fontWeight: '600',
              marginLeft: wp('2%'),
            }}>
            {t('Booking Summary')}
          </Text>
        </TouchableOpacity>

        {/* </View> */}
        {/* <Header branchName="" screenName={t('Booking Summary')} /> */}
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={{ 
        flex: 1,
        paddingHorizontal: Platform.OS ==='ios'? wp('3%'):0,}}>
        {/* Appointment Details */}
        <View style={styles.appointmentContainer}>
          <Text style={styles.appointmentTitle}>
            {t('scheduled_text', {
              day: dayNumber,
              suffix,
              month: monthName,
              time,
            })}
          </Text>
        </View>

        {/* Test Details Card */}
        <TouchableOpacity
          style={styles.testCard}
          disabled={cartItems.length <= 0 || isOnlinePaymentInProgress}
          onPress={() => setShowTestDetails(!showTestDetails)}>
          <View style={styles.testCardContent}>
            <View style={styles.bloodIconContainer}>
              <Image
                source={IMAGES.BookSummary}
                resizeMode="contain"
                style={{width: wp(6), height: wp(6)}}
              />
            </View>
            <View style={styles.testDetails}>
              <Text style={styles.testTitle}>{handleTitle()}</Text>
              {/* <Text style={styles.testTitle}>{t('Selected Test(s)')}</Text> */}
              {/* <View style={styles.testInfoRow}>
                <Text style={styles.testPrice}>
                  {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
                  {cartItems[0]?.Amount?.toFixed(2) || 0.0}
                </Text>
                <View style={styles.divider} />
                <Text style={styles.testResult}>
                  {t('Result')}: {cartItems[0]?.Result || 'N/A'}
                </Text>
              </View> */}
            </View>
            {cartItems.length > 0 && (
              <Text style={styles.chevron}>{showTestDetails ? '▲' : '▼'}</Text>
            )}
          </View>
        </TouchableOpacity>
        {showTestDetails && (
          <>
            <FlatList
              data={cartItems}
              keyExtractor={item => item.Service_Code}
              renderItem={renderItem}
              ListEmptyComponent={
                <Text style={{textAlign: 'center'}}>
                  {t('No items in cart')}
                </Text>
              }
            />
          </>
        )}

        {/* Patient Information */}
        <View style={styles.sectionContainer}>
          <View style={[
            styles.packageHeader,
          ]}>
          <Text style={[styles.sectionTitle, {color: '#3f4254'}]}>
            {t('Patient')}
          </Text></View>
           <View style={[
            styles.packageHeader,
          ]}>
          <Text style={styles.patientName}>
            {t(parsedUser?.Pt_Title_Desc)}{IS_ARABIC ? '.' : ''}{parsedUser?.Pt_First_Name} {parsedUser?.Pt_Middle_Name}{' '}
            {parsedUser?.Pt_Sur_Name}
          </Text></View>

        </View>

        {/* Collection Details */}

        <View style={styles.sectionContainer}>
           <View style={[
            styles.packageHeader,
          ]}>
          <Text style={[styles.sectionTitle, {color:'#00071a'}]}>
            {bookingDetails?.selectedVisitType == 'Home Visit'
              ? t('Sample will be collected at your home')
              : t('Sample will be collected at lab')}
          </Text></View>
          {bookingDetails?.selectedVisitType == 'Home Visit' && (
             <View style={[
            styles.packageHeader,
          ]}>
            <Text style={[styles.addressText, { textAlign: 'left' }]}>
              {bookingDetails?.selectedAddress?.Full_Address}
            </Text>
            </View>
          )}
        </View>

        {/* Coupon Section */}
        {cartItems.length >= 1 && (
          <View style={styles.sectionContainer}>
             <View style={[
            styles.packageHeader,
          ]}>
            <Text style={styles.sectionTitle}>
              {t('Have any coupon or discount points?')}
            </Text></View>
            <TouchableOpacity
              style={[
                styles.couponInputTouchable,
                isOnlinePaymentInProgress && styles.disabledButton,
              ]}
              disabled={isOnlinePaymentInProgress}
              onPress={() => setCouponModalVisible(true)}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                <Text style={styles.couponInputText}>
                  {couponCode?.Coupon_Code ||
                    t('Apply it here to save your bill')}
                </Text>

                {couponCode && (
                  <TouchableOpacity
                    disabled={isOnlinePaymentInProgress}
                    onPress={() => setCouponCode(null)}>
                    <Text style={{color: 'red', marginLeft: 10}}>
                      {t('Remove')}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Payment Amount */}
        {cartItems.length >= 1 && (
          <TouchableOpacity
            style={[
              styles.paymentCard,
              isOnlinePaymentInProgress && styles.disabledButton,
              {
                marginBottom: showDetails ? hp('0%') : hp('3%'),
                borderRadius: !showDetails ? wp('3%') : 0,
              },
            ]}
            disabled={isOnlinePaymentInProgress}
            onPress={() => setShowDetails(!showDetails)}>
            <Text style={styles.paymentText}>{t('Amount to Pay')}</Text>
            <View style={styles.paymentRow}>
                <RiyalPrice 
                  amount={(
                    parseFloat(billingData?.patientAmount || 0) +
                    parseFloat(collectionCharge || 0)
                  ).toFixed(2)}
                />
              {/* <Text style={styles.paymentAmount}>
                {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
                {(
                  parseFloat(billingData?.patientAmount || 0) +
                  parseFloat(collectionCharge || 0)
                ).toFixed(2)}
              </Text> */}
              <Text style={styles.chevron}>{showDetails ? '▲' : '▼'}</Text>
            </View>
          </TouchableOpacity>
        )}
        {/* Payment Details */}
        {cartItems.length >= 1 && showDetails && (
          <View style={styles.card}>
            <View style={styles.details}>
              {(!!couponCode || billingData?.discount > 0) && (
                <Text style={styles.saved}>
                  {overallSavedAmt?.toFixed(2)} {t('saved on total')}
                </Text>
              )}
              <View style={styles.row}>
                <Text style={styles.value}>{t('Sub Total')}</Text>
                <Text style={styles.value}>
                  {billingData?.subTotal?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>{t('Discount')}</Text>
                <Text style={styles.value}>
                  {formatNegativeValue(billingData?.discount)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>{t('Net Amount')}</Text>
                <Text style={styles.value}>
                  {billingData?.netTotalAmount?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>{t('VAT Amount')}</Text>
                <Text style={styles.value}>
                  {billingData?.vatAmount?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>{t('Total Bill Amount')}</Text>
                <Text style={styles.value}>
                  {billingData?.totalBillAmount?.toFixed(2)}
                </Text>
              </View>
              {couponCode && (
                <View style={styles.row}>
                  <Text style={styles.value}>
                    {couponCode?.Coupon_Code} ({couponCode?.Offer_Percentage}%)
                  </Text>
                  <Text style={styles.value}>
                  {formatNegativeValue(userSavedAmount)}
                  </Text>
                </View>
              )}
              {/* {bookingDetails?.selectedVisitType == t('Home Visit') && (
                <View style={styles.row}>
                  <Text style={styles.value}>
                    {t('Sample Collection Charges')}
                  </Text>
                  <Text style={styles.value}>
                    {collectionCharge?.toFixed(2)}
                  </Text>
                </View>
              )} */}
              <View style={styles.row}>
                <Text style={styles.value}>{t('Patient Amount')}</Text>
                <Text style={styles.value}>
                  {(
                    parseFloat(billingData?.patientAmount || 0) +
                    parseFloat(collectionCharge || 0)
                  ).toFixed(2)}
                </Text>
              </View>
              {/* <View style={styles.row}>
                <Text style={styles.value}>{t('Insurance Amount')}</Text>
                <Text style={styles.value}>
                  {billingData?.totalInsurance?.toFixed(2)}
                </Text>
              </View> */}
              <View style={styles.row}>
                <Text style={styles.amountToPay}>{t('Amount to Pay')}</Text>
                 <RiyalPrice amount={(
                    parseFloat(billingData?.patientAmount || 0) +
                    parseFloat(collectionCharge || 0)
                  ).toFixed(2)}/>
                {/* <Text style={styles.amountFinal}>
                  {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
                  {(
                    parseFloat(billingData?.patientAmount || 0) +
                    parseFloat(collectionCharge || 0)
                  ).toFixed(2)}
                </Text> */}
              </View>
            </View>
          </View>
        )}
        <View style={styles.paymentButtonsContainer}>
     
          <TouchableOpacity
            disabled={isOnlinePaymentInProgress}
            style={[
              styles.cashButton,
              isOnlinePaymentInProgress && styles.disabledButton,
            ]}
            onPress={() => handleCashPayment()}>
            <Text style={styles.cashButtonText}>{t('Pay Cash')}</Text>
          </TouchableOpacity>
          <View style={styles.onlineButtonWrap}>

            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[
                styles.gradientButton,
                (isOnlinePaymentInProgress || getPayableAmount() <= 0) &&
                  styles.disabledButton,
              ]}>
              <TouchableOpacity
                disabled={isOnlinePaymentInProgress || getPayableAmount() <= 0}
                style={styles.bookButton}
                onPress={() => {
                  if (Platform.OS === 'ios') {
                    if (getPayableAmount() <= 0) {
                      showToast('error', t('Amount zero Cannot Be Paid Online. Please use Pay Cash'));
                      return;
                    }
                    setIosPaymentMethodModalVisible(true);
                  } else {
                    handleOnlinePayment();
                  }
                }}>
                <Text style={styles.bookButtonText}>
                  {onlinePayStep === 'idle' ? t('Pay Online') : t('Processing...')}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>

        {/* Footer Note */}
        {/* <Text style={styles.footerNote}>
          {t('*No hidden charges · Free cancellation until 6 hrs before')}
        </Text> */}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
  },
    loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: hp('1%'),
    marginBottom: hp('1%'),
    justifyContent: 'space-between',
    paddingHorizontal: wp('2%'),

  },
  title: {
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  backButton: {
    padding: wp('2%'),
  },
  backIcon: {
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  iconContainer: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: wp('3%'),
  },
  iconCircle: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: wp('4%'),
  },
  appointmentContainer: {
    marginBottom: hp('2%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appointmentTitle: {
    fontSize: wp('5.2%'),
    fontWeight: '600',
    lineHeight: 30,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  superscript: {
    fontSize: wp('3.5%'),
    lineHeight: wp('3.5%'),
    fontWeight: 'bold',
  },
  appointmentTime: {
    fontSize: wp('5.2%'),
    fontWeight: 'bold',
  },
  amText: {
    fontSize: wp('4%'),
  },
  testCard: {
    backgroundColor: 'white',
    borderRadius: wp('3%'),
    borderColor: '#e4e6ef',
    borderWidth: 1,
    padding: wp('2%'),
    marginTop: hp('1%'),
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
    alignSelf: 'center',
    marginTop: '9%',
    borderRadius: 8,
    tintColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImageCircle: {
    //borderRadius: 999,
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
  bloodIcon: {
    fontSize: wp('6%'),
    color: '#e53935',
  },
  testDetails: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testTitle: {
    fontSize: wp('4%'),
    marginBottom: hp('0.5%'),
    fontWeight: 'medium',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#000000',
  },
  testInfoRow: {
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
    height: hp('2%'),
    width: 1,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    marginHorizontal: wp('2%'),
  },
  testResult: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  chevron: {
    fontSize: wp('3%'),
    color: '#666',
  },
  sectionContainer: {
    marginTop: hp('1%'),
    marginBottom: hp('1%'),
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    marginBottom: hp('0.3%'),
    fontSize: wp('4.5%'),
    color: '#00071a',
    fontWeight: '500',
    lineHeight: 27,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  patientName: {
    fontSize: wp('3.5%'),
    color: '#00071A',
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  addressText: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  couponInput: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: wp('2.5%'),
    padding: wp('3.5%'),
    fontSize: wp('3.5%'),
    color: '#4CAF50',
    backgroundColor: '#e8f5e9',
  },
  paymentCard: {
    backgroundColor: '#eff2f5',
    padding: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopRightRadius: wp('3%'),
    borderTopLeftRadius: wp('3%'),
  },
  paymentText: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight: 'medium',
    lineHeight: 24,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentAmount: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    marginRight: wp('2%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight: 24,
  },
  paymentButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('2%'),
  },
  onlineButtonWrap: {
    flex: 1,
    marginLeft: wp('2%'),
  },
  paymentMethodToggleRow: {
    flexDirection: 'row',
    
    marginBottom: hp('0.8%'),
    gap: wp('1.5%'),
  },
  paymentMethodToggle: {
    // flex: 1,
    width: '18%',
    marginRight: wp('1.5%'),
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: wp('5%'),
    paddingVertical: hp('0.8%'),
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  paymentMethodActive: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    backgroundColor: '#ecf1ff',
  },
  paymentMethodText: {
    color: '#475467',
    fontSize: wp('3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  paymentMethodTextActive: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  cashButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderRadius: wp('6%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
    marginRight: wp('2%'),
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
    width: width * 0.5,
    height: width * 0.07,
  },
  onlineButton: {
    // padding: wp('4%'),
    // alignItems: 'center',

    borderRadius: 100,
    width: width * 0.25,
    height: width * 0.07,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineButtonText: {
    fontSize: wp('4%'),
    color: 'white',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
    lineHeight: 18,
  },
  disabledButton: {
    opacity: 0.6,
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
    paddingHorizontal: wp('2%'),
   
  },
  paymentGatewayContainer: {
    backgroundColor: '#ffffff',
    borderRadius: wp('4%'),
    // Needed so the inner payment UI gets clipped to the modal's rounded corners.
    overflow: 'hidden',
    // paddingHorizontal: wp('1%'),
    // paddingVertical: wp('1%'),
  },
  applePayDeferredSpinner: {
    minHeight: hp('12%'),
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp('2%'),
  },
  paymentGatewayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp('1%'),
    backgroundColor: '#ffffff',
    paddingHorizontal: wp('4%'),
    paddingVertical: wp('1%'),
    borderRadius: wp('4%'),

    
  },
  paymentGatewayTitle: {
    fontSize: wp('4.2%'),
    color: '#1f2937',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    

 
  },
  paymentGatewayDivider: {
    height: 1,
    backgroundColor: '#e9e9e9',
   // marginHorizontal: wp('2%'),
  },
  footerNote: {
    textAlign: 'center',
    fontSize: wp('3%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: 'regular',
    lineHeight: 18,
  },
  card: {
    backgroundColor: 'eff2f5',
    padding: wp('4%'),
    marginBottom: hp('2.5%'),
    borderBottomRightRadius: wp('2%'),
    borderBottomLeftRadius: wp('2%'),
    borderColor: '#f0f0f0',
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontWeight: '600',
    fontSize: wp('4%'),
    color: '#1c1c1c',
  },
  amountBold: {
    fontWeight: 'bold',
  },
  saved: {
    color: '#50cd89',
    marginVertical: hp('1%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
    lineHeight: 24,
    fontSize: 14,
  },
  method: {
    borderTopWidth: 1,
    borderColor: '#e0e0e0',
    paddingVertical: hp('2.2%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  methodText: {
    fontSize: wp('4%'),
    color: '#1c1c1c',
  },
  button: {
    marginTop: hp('5%'),
    borderRadius: wp('12%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: wp('4%'),
  },
  details: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 2,
  },
  value: {
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: 'regular',
    fontSize: 14,
    alignSelf: 'flex-end',
  },
  amountToPay: {
    marginTop: 10,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  amountFinal: {
    marginTop: 10,
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  testInfo: {
    flex: 1,
  },
  testName: {
    fontSize: wp('4%'),
    fontWeight: 'medium',
    color: '#00071a',
    marginBottom: hp('0.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  resultTime: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },

  couponInputTouchable: {
    borderWidth: 1,
    borderColor: '#50cd89',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#e8fff3',
    marginVertical: wp('2%')
  },
  couponInputText: {
    color: '#50cd89',
    fontSize: wp('3.5%'),
    fontWeight: 'medium',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: wp('5%'),
    color: '#000000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontWeight: '500',
    lineHeight: 20,
  },
  closeButton: {
    fontSize: wp('5%'),
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '500',
  },

  couponCard: {
    backgroundColor: '#500e89', // fallback solid color
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    paddingHorizontal: 16,
  },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  couponCode: {
    color: '#fff',
    fontWeight: '500',
    fontSize: wp('5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  couponAmount: {
    color: '#fff',
    fontWeight: '500',
    fontSize: wp('5.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  couponDescription: {
    color: '#fff',
    marginTop: 4,
    fontWeight: '400',
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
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

export default BookingTestSummary;
