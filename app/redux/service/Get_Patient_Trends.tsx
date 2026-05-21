import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';
 
export const Get_Patient_Trends = api.injectEndpoints({
  endpoints: build => ({
    getTrends: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        console.log(credentials);
        
          try {
              const config = await getConfigData();
              const userLang = await getLangData();
              const result = await fetchWithBQ({
                  url: config.ge_pa_tr,
                  method: 'POST',
                  body: credentials,
                  headers: {
                    'Accept-Language': userLang || 'en-US',
                  },
                });
               
                if (result.error) {
                    return { error: result.error };
                }
 
          return { data: result.data };
        } catch (error: any) {
          console.log("❌ AppSetting fetch error:", error);
          return { error: { status: 'FETCH_ERROR', error: error.message } };
        }
      }
    }),
  }),
  overrideExisting: true,
});
 
export const { useGetTrendsMutation  } = Get_Patient_Trends;