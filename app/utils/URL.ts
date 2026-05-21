// Dev
// export const BASE_URL = "https://product.sukraa.in/SlimsMobile/Api/Patient_V2/";
// export const CONFIG = "https://product.sukraa.in/slimsmobile/app_config/patient_v2/0.0.1.json";
// export const LANG_BASE_URL = "https://product.sukraa.in/SlimsMobile/lang/";
// export const FETCH_REMOTE_I18N = true;
// export const MOYASAR_CALLBACK_URL = "https://sdk.moyasar.com/return";
// export const PAYMENTVENDOR_BASE_URL = "https://product.sukraa.in/SlimsMobile/api/payment/";
/** Used as Moyasar 3DS return URL so the WebView redirect resolves (avoids sdk.moyasar.com DNS/ERR_NAME_NOT_RESOLVED). 
 *  This must point to a real, existing page (HTTP 200) on your domain so the browser doesn’t show 404 after 3DS.
 */

//UAT
export const BASE_URL = "http://183.82.251.206:8080/Slims_MobileApp_Uat/Api/Patient_V2/";
export const CONFIG = "http://183.82.251.206:8080/Slims_MobileApp_Uat/app_config/patient_v2/0.0.1.json";
export const LANG_BASE_URL = "http://183.82.251.206:8080/Slims_MobileApp_Uat/lang/";
/** Remote fields-v2.json under LANG_BASE_URL. UAT currently 404s these paths; use bundled locales only. Set true after files are deployed. */
export const FETCH_REMOTE_I18N = true;
export const MOYASAR_CALLBACK_URL = "http://183.82.251.206:8080/Slims_MobileApp_Uat/payment/callback";
export const PAYMENTVENDOR_BASE_URL = "http://183.82.251.206:8080/Slims_MobileApp_Uat/api/payment/";