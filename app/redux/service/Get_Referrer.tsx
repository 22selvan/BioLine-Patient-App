

import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';
 
export const Get_Referrer = api.injectEndpoints({
  endpoints: build => ({
    getReferrer: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        console.log(credentials);
        
          try {
              const config = await getConfigData();
              const userLang = await getLangData();
              const result = await fetchWithBQ({
                  url: "https://product.sukraa.in/SlimsMobile/Api/Patient_V2/Get_Referrer",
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
 
export const { useGetReferrerMutation } = Get_Referrer;