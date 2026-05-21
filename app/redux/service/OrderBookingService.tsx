import {getConfigData, getLangData} from '../../utils/ConfigStorage';
import {api} from '../../utils/API';

export const OrderBookingService = api.injectEndpoints({
  endpoints: build => ({
    OrderBooking: build.mutation<any, any>({
      async queryFn(
        credentials: any,
        _queryApi: any,
        _extraOptions: any,
        fetchWithBQ: (arg: {
          url: string;
          method: string;
          headers?: any;
          body?: any;
        }) => any,
      ) {
        try {
          const config = await getConfigData();
          const userLang = await getLangData();

          const formData = new FormData();
          for (const key in credentials) {
            formData.append(key, credentials[key]);
          }
          const result = await fetchWithBQ({
            url: config.or_bo,
            method: 'POST',
            headers: {
              'Accept-Language': userLang || 'en-US',
              'Content-Type': 'multipart/form-data',
            },
            body: formData,
          });

          if (result.error) {
            return {error: result.error};
          }

          return {data: result.data};
        } catch (error: any) {
          return {error: {status: 'FETCH_ERROR', error: error.message}};
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {useOrderBookingMutation} = OrderBookingService;
