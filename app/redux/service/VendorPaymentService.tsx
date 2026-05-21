import {api} from '../../utils/API';
import { BASE_URL, PAYMENTVENDOR_BASE_URL } from '../../utils/URL';

const PAYMENT_VENDOR_BASE_URL =PAYMENTVENDOR_BASE_URL

console.log(PAYMENT_VENDOR_BASE_URL,"PAYMENT_VENDOR_BASE_URL")

export type VendorListResponse = {
  vendorName: string;
  merchantId: string | null;
  companyToken: string;
  currencyCode: string;
  merchantKey: string | null;
  redirectUrl: string | null;
  responseUrl_Success: string | null;
  responseUrl_Failure: string | null;
  responseUrl_Cancel: string | null;
  merchantOrderId: string | null;
};

export type VendorDetailsPayload = {
  token: string;
  createId: boolean;
};

export type VendorDetailsResponse = {
  vendorName: string | null;
  merchantId: string;
  companyToken: string;
  currencyCode: string;
  merchantKey: string;
  redirectUrl: string;
  responseUrl_Success: string;
  responseUrl_Failure: string;
  responseUrl_Cancel: string;
  merchantOrderId: string;
};

export type VendorOrderPayload = {
  token: string;
  refType: string;
  refCode: string;
  name: string;
  total: string;
  currency: string;
  paymentType: 'WIO';
  mobile: string;
  email: string;
  receipt: string;
  merchantOrderId: string;
  source: string;
  platform: string;
};

export type VendorOrderResponse = {
  status: boolean;
  message: string;
  merchantOrderId: string;
  transactionId: string;
};
export type VendorVerifyPayload = {
  vendorName: string;
  transactionId: string;
  orderId: string;
  token: string;
};

export type VendorVerifyResponse = {
  status: boolean;
  verified?: boolean;
  paymentId?: string;
  transaction_ref?: string;
  message?: string;
};

export type PaymentApiStep = 'LIST' | 'DETAILS' | 'ORDER' | 'VERIFY';
export type PaymentApiError = {
  step: PaymentApiStep;
  status?: number | string;
  message: string;
  raw?: any;
};

type FetchWithBQArg = {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: unknown;
  responseHandler?: 'json' | 'text' | ((response: Response) => Promise<any>);
};

const getStatusCode = (error: any): number | string | undefined =>
  error?.status ?? error?.originalStatus;

const isAuthStatus = (status?: number | string) =>
  status === 401 || status === 403 || status === '401' || status === '403';

const readMessageCandidate = (candidate: any): string | undefined => {
  if (!candidate) return undefined;
  if (typeof candidate === 'string') return candidate;
  if (Array.isArray(candidate)) {
    for (const item of candidate) {
      const nested = readMessageCandidate(item);
      if (nested) return nested;
    }
    return undefined;
  }
  if (typeof candidate === 'object') {
    if (typeof candidate?.Message === 'string') {
      return candidate.Message;
    }
    if (typeof candidate?.message === 'string') {
      return candidate.message;
    }
    return undefined;
  }
  return undefined;
};

const extractPaymentApiMessage = (error: any): string => {
  const data = error?.data ?? error;
  const candidates = [
    data?.message,
    data?.Message,
    data?.error,
    data?.Message?.[0]?.Message,
    error?.error,
  ];

  for (const candidate of candidates) {
    const message = readMessageCandidate(candidate);
    if (message) {
      return message;
    }
  }

  return 'Payment API request failed';
};

const normalizePaymentApiError = (
  step: PaymentApiStep,
  error: any,
): PaymentApiError => ({
  step,
  status: getStatusCode(error),
  message: extractPaymentApiMessage(error),
  raw: error?.data ?? error,
});

const callPaymentApi = async (
  fetchWithBQ: (arg: FetchWithBQArg) => any,
  request: FetchWithBQArg,
  step: PaymentApiStep,
) => {
  const result = await fetchWithBQ(request);

  console.log(result,"result")

  if (result?.error) {
    return {error: normalizePaymentApiError(step, result.error)};
  }

  return {data: result.data};
};

const parseJsonOrText = async (response: Response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (_error) {
    return {message: text};
  }
};

export const VendorPaymentService = api.injectEndpoints({
  endpoints: build => ({
    getPaymentVendorList: build.mutation<
    VendorListResponse,
    {clientId?: string} | void
    >({
      async queryFn(
        payload,
        _queryApi,
        _extraOptions,
        fetchWithBQ: (arg: FetchWithBQArg) => any,
      ) {
        try {
          console.log(PAYMENT_VENDOR_BASE_URL,"PAYMENT_VENDOR_BASE_URL")
          //const clientId = payload?.clientId || PAYMENT_LIST_CLIENT_ID;
          return await callPaymentApi(
            fetchWithBQ,
            {
            url: `${PAYMENT_VENDOR_BASE_URL}/List`,
            method: 'POST',
            body: {clientId:"LMS"},
            },
            'LIST',
          );
        } catch (error: any) {
          return {
            error: normalizePaymentApiError('LIST', {
              status: 'FETCH_ERROR',
              data: {message: error?.message},
            }),
          };
        }
      },
    }),
    getVendorPaymentDetails: build.mutation<
      VendorDetailsResponse,
      {vendorName: string; payload: VendorDetailsPayload}
    >({
      async queryFn(
        params,
        _queryApi,
        _extraOptions,
        fetchWithBQ: (arg: FetchWithBQArg) => any,
      ) {
        try {
          console.log("working",params)
          return await callPaymentApi(
            fetchWithBQ,
            {
              url: `${PAYMENT_VENDOR_BASE_URL}/${params.vendorName}/Details`,
              method: 'POST',
              body: params.payload,
            },
            'DETAILS',
          );
        } catch (error: any) {
          return {
            error: normalizePaymentApiError('DETAILS', {
              status: 'FETCH_ERROR',
              data: {message: error?.message},
            }),
          };
        }
      },
    }),
    createVendorPaymentOrder: build.mutation<
      VendorOrderResponse,
      {vendorName: string; payload: VendorOrderPayload}
    >({
      async queryFn(
        params,
        _queryApi,
        _extraOptions,
        fetchWithBQ: (arg: FetchWithBQArg) => any,
      ) {
        
        try {
          console.log("working createVendorPaymentOrder",params)
          return await callPaymentApi(
            fetchWithBQ,
            {
            url: `${PAYMENT_VENDOR_BASE_URL}/${params.vendorName}/Order`,
            method: 'POST',
            body: params.payload,
            },
            'ORDER',
          );
        } catch (error: any) {
      
          return {
            error: normalizePaymentApiError('ORDER', {
              status: 'FETCH_ERRORsss',
              data: {message: error?.message},
            }),
          };
        }
      },
    }),
    verifyVendorPayment: build.mutation<VendorVerifyResponse, VendorVerifyPayload>({
      async queryFn(
        payload,
        _queryApi,
        _extraOptions,
        fetchWithBQ: (arg: FetchWithBQArg) => any,
      ) {
        try {
          const {vendorName, ...verifyPayload} = payload;

          console.log("working xxxxxxxx",payload)
          return await callPaymentApi(
            fetchWithBQ,
            {
              url: `${PAYMENT_VENDOR_BASE_URL}/${vendorName}/verify`,
              method: 'POST',
              body: verifyPayload,
              responseHandler: parseJsonOrText,
            },
            'VERIFY',
          );
        } catch (error: any) {
          return {
            error: normalizePaymentApiError('VERIFY', {
              status: 'FETCH_ERROR',
              data: {message: error?.message},
            }),
          };
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetPaymentVendorListMutation,
  useGetVendorPaymentDetailsMutation,
  useCreateVendorPaymentOrderMutation,
  useVerifyVendorPaymentMutation,
} = VendorPaymentService;
