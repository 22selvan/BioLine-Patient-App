import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';

export const AppSettingService = api.injectEndpoints({
  endpoints: (build) => ({
    AppSetting: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const config = await getConfigData();
          const userLang = await getLangData();
          const url = config?.ap_se;

          console.log(url,"url")

          if (!url) {
            console.log('⚠️ config.ap_se missing, falling back to /App_Settings');
          }

          const result = await fetchWithBQ({
            url: url || 'App_Settings',
            method: 'POST',
            body: credentials,
            headers: {
              'Accept-Language': userLang || 'en-US',
            },
          });
          console.log(result.data,"result.data")
          if (result.error) {
            return { error: result.error };
          }

          return { data: result.data };
        } catch (error: any) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error.message || 'Unexpected error',
            },
          };
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const { useAppSettingMutation } = AppSettingService;
