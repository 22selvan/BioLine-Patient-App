import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';
 
export const Get_Patient_List = api.injectEndpoints({
  endpoints: build => ({
    getPatientList: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
        console.log(credentials);
        
          try {
              const config = await getConfigData();
              const userLang = await getLangData();
              const result = await fetchWithBQ({
                  url: config.ge_pa_li,
                  method: 'POST',
                  body: credentials,
                  headers: {
                    'Accept-Language': userLang || 'en-US',
                  },
                });
                if (result.error) {
                    return { error: result.error };
                }
                console.log('====================================');
                console.log(result,"Get_Patient");
                console.log('====================================');
 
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
 
export const { useGetPatientListMutation } = Get_Patient_List;