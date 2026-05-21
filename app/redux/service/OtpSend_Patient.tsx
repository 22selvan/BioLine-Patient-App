import {api} from '../../utils/API';
import {getConfigData, getLangData} from '../../utils/ConfigStorage';

export const OtpSend_Patient = api.injectEndpoints({
  endpoints: build => ({
    OtpSendPatient: build.mutation<any, any>({
      async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
      
        try {
          const config = await getConfigData();
          const userLang = await getLangData();
          const result = await fetchWithBQ({
            url: config.ot_se_pa,
            method: 'POST',
            body: credentials,
            headers: {
              'Accept-Language': userLang || 'en-US',
            },
          });

            console.log('====================================');
        console.log(credentials,result,"credentials");
        console.log('====================================');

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

export const {useOtpSendPatientMutation} = OtpSend_Patient;