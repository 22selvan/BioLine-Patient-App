import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';
 
export const Special_Package = api.injectEndpoints({
  endpoints: build => ({
    specialPackage: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        console.log(credentials,"credentials")
          try {
              const config = await getConfigData();
              console.log(config,"config")
              const userLang = await getLangData();
              const result = await fetchWithBQ({
                  url: config.sp_pa,
                  method: 'POST',
                  body: credentials,
                  headers: {
                    'Accept-Language': userLang || 'en-US',
                  },
                });

                if (result.error) {
                    return { error: result.error };
                }

                console.log(result.data,"result.data")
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
 
export const { useSpecialPackageMutation } = Special_Package;