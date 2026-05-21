import {api} from '../../utils/API';
import {getConfigData, getLangData} from '../../utils/ConfigStorage';

export const Post_Booking_Payment = api.injectEndpoints({
  endpoints: build => ({
    PostBookingPayment: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const config = await getConfigData();
          const userLang = await getLangData();
          const result = await fetchWithBQ({
            url: (config as any).pa_vs_bo,
            method: 'POST',
            body: credentials,
            headers: {
              'Accept-Language': userLang || 'en-US',
              'Content-Type': 'application/json',
            },
          });

          if (result.error) {
            return {error: result.error};
          }

          return {data: result.data};
        } catch (error: any) {
          console.log('❌ PostBookingPayment fetch error:', error);
          return {error: {status: 'FETCH_ERROR', error: error.message}};
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {usePostBookingPaymentMutation} = Post_Booking_Payment;

