import {api} from '../../utils/API';
import {getConfigData, getLangData} from '../../utils/ConfigStorage';

export const UserVsDefaultBranch = api.injectEndpoints({
  endpoints: build => ({
    User_Vs_Default_Branch: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const config = await getConfigData();
          console.log('📦 Retrieved from getConfigData:', config.ap_se);
          const userLang = await getLangData();
          const result = await fetchWithBQ({
            url: config.ap_se,
            method: 'POST',
            body: credentials,
            headers: {
              'Accept-Language': userLang || 'en-US',
            },
          });

          if (result.error) {
            return {error: result.error};
          }

          return {data: result.data};
        } catch (error: any) {
          console.error('❌ AppSetting fetch error:', error);
          return {error: {status: 'FETCH_ERROR', error: error.message}};
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {useAppSettingMutation} = AppSettingService;
