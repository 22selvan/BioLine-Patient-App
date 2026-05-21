import { getConfigData, getLangData } from '../../utils/ConfigStorage';
import { api } from '../../utils/API';

export const ServiceDetailsService = api.injectEndpoints({
  endpoints: build => ({
    ServiceDetails: build.mutation<any, any>({
      async queryFn(
        credentials: any,
        _queryApi: any,
        _extraOptions: any,
        fetchWithBQ: (arg: { url: string; method: string; headers?: any; body?: any }) => any
      ) {
        try {
          const config = await getConfigData();
          console.log(credentials,config.te_in_se,"credentials==>");
          const userLang = await getLangData();
          const result = await fetchWithBQ({
            //url: config.ge_sd,
            method: 'POST',
            url:config.te_in_se,
            headers: {
              'Accept-Language': userLang || 'en-US',
              'Content-Type': 'application/json',
            },
            // body: {credentials},
             body: {service_Code:credentials.Service_Code},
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

export const { useServiceDetailsMutation } = ServiceDetailsService;
