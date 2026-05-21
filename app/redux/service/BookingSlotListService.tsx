import { getConfigData, getLangData } from '../../utils/ConfigStorage';
import { api } from '../../utils/API';

export const BookingSlotListService = api.injectEndpoints({
  endpoints: build => ({
    BookingSlotList: build.mutation<any, any>({
      async queryFn(
        credentials: any,
        _queryApi: any,
        _extraOptions: any,
        fetchWithBQ: (arg: { url: string; method: string; headers?: any; body?: any }) => any
      ) {
        try {
          console.log(credentials,"credentials===>BookingSlotList");
          const config = await getConfigData();
          const userLang = await getLangData();
          const result = await fetchWithBQ({
            url: config.ge_bo_sl_da,
            method: 'POST',
            headers: {
              'Accept-Language': userLang || 'en-US',
              'Content-Type': 'application/json',
            },
            body: credentials,
          });

          if (result.error) {
            return { error: result.error };
          }

          return { data: result.data };
        } catch (error: any) {
          return { error: { status: 'FETCH_ERROR', error: error.message } };
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const { useBookingSlotListMutation } = BookingSlotListService;
