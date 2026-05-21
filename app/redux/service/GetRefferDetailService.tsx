
import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';

export const GetRefferDetailService = api.injectEndpoints({
    endpoints: build => ({
        GetRefferDetail: build.mutation<any, any>({
            async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
                try {
                    const config = await getConfigData();
                    const userLang = await getLangData();
                    const result = await fetchWithBQ({
                        url: config.ge_rf_dt,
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
                    return { error: { status: 'FETCH_ERROR', error: error.message } };
                }
            }
        }),
    }),
    overrideExisting: true,
});

export const { useGetRefferDetailMutation } = GetRefferDetailService;
