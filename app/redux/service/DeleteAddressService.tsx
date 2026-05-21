
import { api } from '../../utils/API';
import { getConfigData, getLangData } from '../../utils/ConfigStorage';

export const DeleteAddressService = api.injectEndpoints({
    endpoints: build => ({
        DeleteAddress: build.mutation<any, any>({
            async queryFn(credentials, _queryApi, _extraOptions, fetchWithBQ: (arg: {
                url: string;
                method: string;
                headers?: any;
                body?: any;
              }) => any,) {
                try {
                    const config = await getConfigData();
                    const userLang = await getLangData();
                    const result = await fetchWithBQ({
                        url: config.de_us_ad,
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

export const { useDeleteAddressMutation } = DeleteAddressService;
