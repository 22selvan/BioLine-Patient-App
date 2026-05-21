import {Platform} from 'react-native';
import {
  ApplePayConfig,
  CreditCardConfig,
  PaymentConfig,
} from 'react-native-moyasar-sdk';
import {getConfigData} from '../../utils/ConfigStorage';
import {MOYASAR_CALLBACK_URL} from '../../utils/URL';

type TriggerFn = (payload: any) => {unwrap: () => Promise<any>};

export type PaymentVendorContext = {
  vendorName: string;
  companyToken: string;
  merchantOrderId: string;
  transactionId?: string;
  currencyCode: string;
  /**
   * From vendor Details API (merchantKey) — Moyasar publishable key (pk_test_… / pk_live_…).
   * Backend chooses test vs production; when set, overrides __DEV__ / config fallbacks.
   */
  merchantKey?: string;
  /**
   * From vendor Details API (merchantId) — Apple Pay merchant identifier.
   * When set, overrides config moyasar_apple_pay_merchant_id / hardcoded fallback.
   */
  merchantId?: string;
};

export type PaymentInitInput = {
  payableAmount: number;
  patientRef: string;
  userInfo: {
    name: string;
    mobile: string;
    email: string;
  };
  bookingMeta?: Record<string, string>;
};

export type PaymentVerifyInput = {
  vendorName: string;
  transactionId: string;
  orderId: string;
  token: string;
};

type PaymentApiClients = {
  getPaymentVendorList: TriggerFn;
  getVendorPaymentDetails: TriggerFn;
  createVendorPaymentOrder: TriggerFn;
  verifyVendorPayment: TriggerFn;
};

const toMinorUnits = (amount: number) => Math.round((Number(amount) || 0) * 100);

const parseStepError = (step: 'LIST' | 'DETAILS' | 'ORDER' | 'VERIFY', error: any) => {
  const message =
    error?.message ||
    error?.data?.message ||
    error?.data?.Message?.[0]?.Message ||
    'Payment API request failed';
  return {step, message, raw: error};
};

export const initializeVendorContext = async (
  input: PaymentInitInput,
  clients: PaymentApiClients,
): Promise<PaymentVendorContext> => {
  try {
    const list = await clients.getPaymentVendorList({clientId: 'LMS'}).unwrap();
    const vendorName = (list?.vendorName || '').trim();
    const listToken = (list?.companyToken || '').trim();
    if (!vendorName || !listToken) {
      throw parseStepError('LIST', {message: 'vendorName/companyToken missing'});
    }

    const details = await clients
      .getVendorPaymentDetails({
        vendorName,
        payload: {token: listToken, createId: true},
      })
      .unwrap();
    const companyToken = (details?.companyToken || listToken || '').trim();
    const merchantOrderId = String(details?.merchantOrderId || '').trim();
    const currencyCode = String(details?.currencyCode || list?.currencyCode || 'SAR').trim();
    if (!companyToken) {
      throw parseStepError('DETAILS', {message: 'companyToken missing'});
    }
    if (!merchantOrderId) {
      throw parseStepError('DETAILS', {message: 'merchantOrderId missing'});
    }

    const detailsMerchantKey = String(details?.merchantKey || '').trim();
    const detailsMerchantId = String(details?.merchantId || '').trim();

    return {
      vendorName,
      companyToken,
      merchantOrderId,
      currencyCode: currencyCode || 'SAR',
      ...(detailsMerchantKey ? {merchantKey: detailsMerchantKey} : {}),
      ...(detailsMerchantId ? {merchantId: detailsMerchantId} : {}),
    };
  } catch (error: any) {
    if (error?.step) {
      throw error;
    }
    throw parseStepError('DETAILS', error);
  }
};

/**
 * Call vendor Order API after Moyasar `createPayment` returns; `receipt` must be the Moyasar payment id.
 */
export const registerVendorOrderWithMoyasarReceipt = async (
  input: PaymentInitInput,
  moyasarPaymentId: string,
  baseContext: PaymentVendorContext,
  clients: PaymentApiClients,
): Promise<PaymentVendorContext> => {
  const orderPayload = {
    token: baseContext.companyToken,
    refType: 'C' as const,
    refCode: input.patientRef || '000000',
    name: input.userInfo.name || 'Patient',
    total: Number(input.payableAmount || 0).toFixed(2),
    currency: baseContext.currencyCode || 'SAR',
    paymentType: 'WIO' as const,
    mobile: input.userInfo.mobile || '',
    email: input.userInfo.email || '',
    receipt: moyasarPaymentId,
    merchantOrderId: baseContext.merchantOrderId,
    source: 'mobile',
    platform: 'mobile',
  };

  const orderResult = await clients
    .createVendorPaymentOrder({
      vendorName: baseContext.vendorName,
      payload: orderPayload,
    })
    .unwrap();

  if (!orderResult?.status) {
    throw parseStepError('ORDER', {
      message: orderResult?.message || 'Order creation failed',
    });
  }
  const finalMerchantOrderId = String(
    orderResult?.merchantOrderId || baseContext.merchantOrderId || '',
  ).trim();
  if (!finalMerchantOrderId) {
    throw parseStepError('ORDER', {message: 'merchantOrderId missing'});
  }

  return {
    ...baseContext,
    merchantOrderId: finalMerchantOrderId,
    transactionId: orderResult?.transactionId || undefined,
  };
};

export const buildPaymentConfig = async (
  method: 'credit_card' | 'apple_pay',
  input: PaymentInitInput,
  vendorContext: PaymentVendorContext,
): Promise<PaymentConfig> => {
  const configData = await getConfigData();
  // Align with BookingTestSummary.getOnlinePaymentConfig: prefer vendor merchantKey,
  // then __DEV__ test key, then config live key.
  const publishableApiKey =
    (vendorContext.merchantKey && vendorContext.merchantKey.trim()) ||
    (__DEV__
      ? configData?.moyasar_publishable_key_live
      : configData?.moyasar_publishable_key_live) ||
    '';

  if (!publishableApiKey) {
    throw {step: 'CONFIG', message: 'Payment configuration is missing.'};
  }
  if (!Number(input.payableAmount) || Number(input.payableAmount) <= 0) {
    throw {
      step: 'CONFIG',
      message:
        'Amount is zero so you cannot pay online. Please use Pay Cash.',
    };
  }

  // Align with BookingTestSummary: prefer vendor merchantId, then config, then default.
  const merchantId =
    (vendorContext.merchantId && vendorContext.merchantId.trim()) ||
    configData?.moyasar_apple_pay_merchant_id ||
    'merchant.com.slimsmobile.patient';
  const applePay =
    method === 'apple_pay' && Platform.OS === 'ios'
      ? new ApplePayConfig({
          merchantId,
          label: 'BioLine - Patients',
          manual: false,
          saveCard: false,
        })
      : undefined;

  return new PaymentConfig({
    publishableApiKey,
    amount: toMinorUnits(input.payableAmount),
    merchantCountryCode: 'SA',
    currency: vendorContext.currencyCode || 'SAR',
    description: `Booking payment for ${input.patientRef || 'patient'}`,
    metadata: {
      merchantOrderId: vendorContext.merchantOrderId,
      transactionId: vendorContext.transactionId || '',
      paymentType: 'PAY',
      refType: 'S',
      refCode: '00000000',
      name: input.userInfo.name || '',
      platform: 'Mobile',
      ...(input.bookingMeta || {}),
    },
    supportedNetworks: ['mada', 'visa', 'mastercard', 'amex'],
    creditCard: new CreditCardConfig({
      manual: false,
      saveCard: false,
    }),
    applePay,
    createSaveOnlyToken: false,
    callbackUrl: MOYASAR_CALLBACK_URL,
  });
};

export const verifyPayment = async (
  input: PaymentVerifyInput,
  clients: PaymentApiClients,
) => {
  try {
    return await clients
      .verifyVendorPayment({
        vendorName: input.vendorName,
        transactionId: input.transactionId,
        orderId: input.orderId,
        token: input.token,
      })
      .unwrap();
  } catch (error: any) {
    throw parseStepError('VERIFY', error);
  }
};
