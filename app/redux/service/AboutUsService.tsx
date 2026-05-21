

import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';

export const AboutUsService = api.injectEndpoints({
    endpoints: build => ({
        AboutUs: build.mutation<any, any>({
            async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ) {
                try {
                    const config = await getConfigData();
                    const userLang = await getLangData();
                    const result = await fetchWithBQ({
                        url: config.ab_us,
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

export const { useAboutUsMutation } = AboutUsService;
