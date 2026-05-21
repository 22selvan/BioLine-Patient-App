import {getConfigData, getLangData} from '../../utils/ConfigStorage';
import {api} from '../../utils/API';

export type VerifyMoyasarPaymentPayload = {
  payment_id: string;
  expected_amount: number;
  currency: 'SAR';
  booking_context: {
    pt_code: string;
    firm_no: string;
    visit_date: string;
    visit_time: string;
    amount_breakdown: {
      patient_amount: number;
      collection_charge: number;
      total_amount: number;
    };
  };
};

export type VerifyMoyasarPaymentResponse = {
  verified: boolean;
  status: 'paid' | 'failed' | 'pending';
  transaction_ref: string;
  message: string;
};

export const MoyasarPaymentService = api.injectEndpoints({
  endpoints: build => ({
    verifyMoyasarPayment: build.mutation<
      VerifyMoyasarPaymentResponse,
      VerifyMoyasarPaymentPayload
    >({
      async queryFn(
        payload,
        _queryApi,
        _extraOptions,
        fetchWithBQ: (arg: {
          url: string;
          method: string;
          headers?: Record<string, string>;
          body?: unknown;
        }) => any,
      ) {
        try {
          const config = await getConfigData();
          const userLang = await getLangData();
          const url = config?.moyasar_payment_verify;
      console.log(url, '==url');
          if (!url) {
            return {
              error: {
                status: 400,
                data: {
                  message:
                    'moyasar_payment_verify is missing in runtime configData',
                },
              },
            };
          }

          const result = await fetchWithBQ({
            url,
            method: 'POST',
            headers: {
              'Accept-Language': userLang || 'en-US',
              'Content-Type': 'application/json',
            },
            body: payload,
          });

          if (result.error) {
            return {error: result.error};
          }

          return {data: result.data as VerifyMoyasarPaymentResponse};
        } catch (error: any) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error.message,
            },
          };
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {useVerifyMoyasarPaymentMutation} = MoyasarPaymentService;
