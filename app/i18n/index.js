// src/i18n.js

// import i18n from 'i18next';
// import { initReactI18next } from 'react-i18next';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { I18nManager, Platform, DevSettings } from 'react-native';
// import RNRestart from 'react-native-restart'; // Import restart

// //local files
// import en from './locales/en/translation.json';
// import ar from './locales/ar/translation.json';

// const LANG_KEY = 'APP_LANGUAGE';

// i18n
//   .use({
//     type: 'languageDetector',
//     async: true,
//     detect: async (cb) => {
//       const lang = await AsyncStorage.getItem(LANG_KEY);
//       cb(lang || 'en');
//     },
//     init: () => {},
//     cacheUserLanguage: async (lang) => {
//       await AsyncStorage.setItem(LANG_KEY, lang);
//     },
//   })
//   .use(initReactI18next)
//   .init({
//     fallbackLng: 'en',
//     compatibilityJSON: 'v3',
//     resources: {
//       en: { translation: en },
//       ar: { translation: ar },
//     },
//     interpolation: {
//       escapeValue: false,
//     },
//     react: {
//       useSuspense: false,
//     },
//   });

// i18n.on('languageChanged', async (lng) => {
//   const isRTL = lng === 'ar';

//   if (I18nManager.isRTL !== isRTL) {
//     await I18nManager.forceRTL(isRTL);

//     // Reload app to apply direction change
//     if (__DEV__) {
//       DevSettings.reload(); // In dev mode (hot reload)
//     } else {
//       RNRestart.restart();  // In production (restart app properly)
//     }
//   }
// });

// export default i18n;


// server file code need to uncomment it when giving a APK 

// import i18n from 'i18next';
// import { initReactI18next } from 'react-i18next';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { I18nManager, Platform, DevSettings } from 'react-native';
// import RNRestart from 'react-native-restart'; // Import restart
// import axios from 'axios'; // To fetch language files from the server
// import { LANG_BASE_URL } from '../utils/URL';

// // Server files
// const LANG_API_URL = {
//   en: 'https://myProduct.in/lang/en-US/fields-v2.json',
//   ar: 'https://myProduct.in/lang/ar-SA/fields-v2.json'
// };

// const LANG_KEY = 'APP_LANGUAGE';

// const fetchLanguageFile = async (lang) => {
//   try {
//     const response = await axios.get(`${LANG_BASE_URL}/${lang}/fields-v2.json`);
//     return response.data;
//   } catch (error) {
//     console.error(`Failed to load language file for ${lang}:`, error);
//     return {}; // Fallback to empty object in case of error
//   }
// };

// i18n
//   .use({
//     type: 'languageDetector',
//     async: true,
//     detect: async (cb) => {
//       const lang = await AsyncStorage.getItem(LANG_KEY);
//       cb(lang || 'en-US');
//     },
//     init: () => {},
//     cacheUserLanguage: async (lang) => {
//       await AsyncStorage.setItem(LANG_KEY, lang);
//     },
//   })
//   .use(initReactI18next)
//   .init({
//     fallbackLng: 'en-US',
//     compatibilityJSON: 'v3',
//     resources: {}, // Empty initial resources
//     interpolation: {
//       escapeValue: false,
//     },
//     react: {
//       useSuspense: false,
//     },
//   });

// // Fetch and load language files dynamically
// const loadLanguage = async (lang) => {
//   const languageData = await fetchLanguageFile(lang);
//   i18n.addResourceBundle(lang, 'translation', languageData, true, true);
// };

// // Handle language change
// i18n.on('languageChanged', async (lng) => {
//   const isRTL = lng === 'ar-SA';

//   if (I18nManager.isRTL !== isRTL) {
//     await I18nManager.forceRTL(isRTL);

//     // Reload app to apply direction change
//     if (__DEV__) {
//       DevSettings.reload(); // In dev mode (hot reload)
//     } else {
//       RNRestart.restart();  // In production (restart app properly)
//     }
//   }
// });

// // Initially load the language
// const initLanguage = async () => {
//   const savedLang = await AsyncStorage.getItem(LANG_KEY);
//   const language = savedLang || 'en-US'; // Default to 'en' if no saved language
//   await loadLanguage(language);
//   i18n.changeLanguage(language); // Set language in i18n
// };

// initLanguage();

// export default i18n;



import i18n, { dir } from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import RNRestart from 'react-native-restart';
import axios from 'axios';
import { LANG_BASE_URL, FETCH_REMOTE_I18N } from '../utils/URL';

// Import local fallback translations
import enLocal from './locales/en.json';
import arLocal from './locales/ar.json';

const LANG_KEY = 'APP_LANGUAGE';
const NETWORK_TIMEOUT = 10000; // 10 seconds timeout for network requests

// Local fallback translations
const localTranslations = {
  en: enLocal,
  ar: arLocal
};

// Remote translation JSON (optional). If missing on server, bundled locals in `resources` are used.
const LANG_BASE_NORMALIZED = String(LANG_BASE_URL || '').replace(/\/+$/, '');
const LANG_API_URL = {
  en: `${LANG_BASE_NORMALIZED}/en-US/fields_v2.json`,
  ar: `${LANG_BASE_NORMALIZED}/ar-SA/fields_v2.json`,
};

// Helper function to flatten nested objects (if needed)
const flattenObject = (obj, prefix = '') => {
  const flattened = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
        Object.assign(flattened, flattenObject(obj[key], newKey));
      } else {
        flattened[newKey] = obj[key];
      }
    }
  }
  return flattened;
};

const fetchLanguageFile = async (lang) => {
  try {
    if (!FETCH_REMOTE_I18N) {
      return {};
    }

    const url = LANG_API_URL[lang];
    console.log('url', url);
    if (!url) {
      if (__DEV__) {
        console.warn(`[i18n] No remote URL mapped for language "${lang}"`);
      }
      return {};
    }

    const response = await axios.get(url, {
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
      timeout: NETWORK_TIMEOUT,
      validateStatus: (status) => status >= 200 && status < 500,
    });

    if (response.status !== 200) {
      if (__DEV__) {
        console.warn(
          `[i18n] Remote strings unavailable for "${lang}" (HTTP ${response.status}). Using bundled translations. ${url}`
        );
      }
      return {};
    }

    if (
      response.data == null ||
      (typeof response.data !== 'object' && !Array.isArray(response.data))
    ) {
      if (__DEV__) {
        console.warn(
          `[i18n] Remote "${lang}" response was not JSON. Using bundled translations. ${url}`
        );
      }
      return {};
    }

    if (__DEV__) {
      console.log('[i18n] Remote keys sample:', response.data ? Object.keys(response.data).slice(0, 5) : []);
    }
    
    // Handle different response structures
    let languageData = response.data;
    
    // If response.data is an object and has nested structure
    if (response.data && typeof response.data === 'object') {
      // Check if data is nested in a 'data' property
      if (response.data.data && typeof response.data.data === 'object' && !Array.isArray(response.data.data)) {
        console.log('Found nested data.data structure');
        languageData = response.data.data;
      }
      // Check if data is nested in a 'fields' property (common in some APIs)
      else if (response.data.fields && typeof response.data.fields === 'object' && !Array.isArray(response.data.fields)) {
        console.log('Found nested data.fields structure');
        languageData = response.data.fields;
      }
      // Check if data is nested in a 'result' property
      else if (response.data.result && typeof response.data.result === 'object' && !Array.isArray(response.data.result)) {
        console.log('Found nested data.result structure');
        languageData = response.data.result;
      }
      // Check if data is nested in a 'content' property
      else if (response.data.content && typeof response.data.content === 'object' && !Array.isArray(response.data.content)) {
        console.log('Found nested data.content structure');
        languageData = response.data.content;
      }
      // Check if response.data is an array (sometimes APIs return array of objects)
      else if (Array.isArray(response.data) && response.data.length > 0 && typeof response.data[0] === 'object') {
        console.log('Found array structure, converting to object');
        // Convert array to object by merging all objects
        languageData = Object.assign({}, ...response.data);
      }
      // If response.data is already the translation object, use it directly
      else {
        languageData = response.data;
      }
    } else if (Array.isArray(response.data)) {
      console.log('Response data is an array, converting to object');
      // Convert array of objects to single object
      if (response.data.length > 0 && typeof response.data[0] === 'object') {
        languageData = Object.assign({}, ...response.data);
      } else {
        languageData = {};
      }
    }
    
    // If languageData still seems to be nested (has objects as values), we might need to flatten
    // But first, let's check if it's already a flat translation object
    const hasNestedObjects = languageData && typeof languageData === 'object' && 
      Object.values(languageData).some(val => val && typeof val === 'object' && !Array.isArray(val));
    
    if (hasNestedObjects) {
      console.log('Language data contains nested objects. Checking if flattening is needed...');
      // Only flatten if it seems like a nested structure (e.g., { section1: { key1: 'value1' } })
      // For now, keep it as is since i18next supports nested keys like 'section.key'
    }
    
    console.log('Final languageData:', languageData);
    console.log('Final languageData keys count:', languageData ? Object.keys(languageData).length : 0);
    console.log('Sample keys (first 10):', languageData ? Object.keys(languageData).slice(0, 10) : []);
    
    return languageData || {};
  } catch (error) {
    const status = error.response?.status;
    const detail = status != null ? `HTTP ${status}` : error.message || 'Network error';
    if (__DEV__) {
      console.warn(
        `[i18n] Remote fetch failed for "${lang}" (${detail}). Using bundled translations.`
      );
    }
    return {};
  }
};

i18n
  .use({
    type: 'languageDetector',
    async: true,
    detect: async (cb) => {
      try {
        const lang = await AsyncStorage.getItem(LANG_KEY);
        console.log('🔍 Language detector found:', lang || 'en (default)');
        cb(lang || 'en'); // Default to 'en'
      } catch (error) {
        console.error('❌ Language detector error:', error);
        cb('en'); // Fallback to 'en' on error
      }
    },
    init: () => {},
    cacheUserLanguage: async (lang) => {
      try {
        await AsyncStorage.setItem(LANG_KEY, lang);
        console.log('✓ Language cached:', lang);
      } catch (error) {
        console.error('❌ Failed to cache language:', error);
      }
    },
  })
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    resources: {
      en: { translation: enLocal },
      ar: { translation: arLocal }
    }, // Load local translations as fallback
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
    // Don't set lng here - let languageDetector and initLanguage handle it
  });

// Cache for language data with timestamp
const languageCache = {
  data: {},
  timestamp: {}
};

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Fetch and load language files dynamically with caching and local fallback
export const loadLanguage = async (lang) => {
  try {
    const now = Date.now();
    const cacheKey = `LANG_CACHE_${lang}`;
    const cacheTimestampKey = `LANG_CACHE_TIMESTAMP_${lang}`;
    
    // STEP 1: Ensure local fallback is always available
    const localData = localTranslations[lang];
    if (localData && Object.keys(localData).length > 0) {
      console.log(`✓ Local fallback loaded for ${lang} (${Object.keys(localData).length} keys)`);
      // Local translations are already loaded in i18n.init(), but we ensure they're set
      if (!i18n.hasResourceBundle(lang, 'translation')) {
        i18n.addResourceBundle(lang, 'translation', localData, true, true);
      }
    } else {
      console.warn(`⚠️ No local fallback available for ${lang}`);
    }
    
    // STEP 2: Check if we have a valid server cache
  if (i18n.hasResourceBundle(lang, 'translation')) {
    const existingBundle = i18n.getResourceBundle(lang, 'translation');
      const bundleKeyCount = existingBundle ? Object.keys(existingBundle).length : 0;
      
      const cachedTimestamp = languageCache.timestamp[lang] || 0;
      const isCacheValid = (now - cachedTimestamp) < CACHE_DURATION && bundleKeyCount > 0;
      
      if (isCacheValid && cachedTimestamp > 0) { // cachedTimestamp > 0 means server data was loaded
        console.log(`✓ Server cache valid for ${lang} (${bundleKeyCount} keys)`);
        return; // Use cached server version
      }
    }
    
    // STEP 3: Try AsyncStorage cache (might have server data from previous session)
    try {
      const cachedData = await AsyncStorage.getItem(cacheKey);
      const cachedTimestamp = await AsyncStorage.getItem(cacheTimestampKey);
      
      if (cachedData && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp, 10);
        const isCacheValid = (now - timestamp) < CACHE_DURATION;
        
        if (isCacheValid) {
          const languageData = JSON.parse(cachedData);
          
          if (languageData && Object.keys(languageData).length > 0) {
            console.log(`✓ Server data loaded from AsyncStorage (${Object.keys(languageData).length} keys)`);
            i18n.addResourceBundle(lang, 'translation', languageData, true, true);
            languageCache.data[lang] = languageData;
            languageCache.timestamp[lang] = timestamp;
            
            // Try to update from server in background (don't wait)
            fetchLanguageFile(lang).then(async (newData) => {
              if (newData && Object.keys(newData).length > 0) {
                i18n.addResourceBundle(lang, 'translation', newData, true, true);
                await AsyncStorage.setItem(cacheKey, JSON.stringify(newData));
                await AsyncStorage.setItem(cacheTimestampKey, Date.now().toString());
                console.log(`✓ Background update completed for ${lang}`);
              }
            }).catch(err => console.log('⚠️ Background fetch failed (using cache):', err.message));
            
    return;
  }
        }
      }
    } catch (cacheError) {
      console.log('⚠️ AsyncStorage cache failed:', cacheError.message);
    }
    
    // STEP 4: Try to fetch from server (but don't fail if network is down)
    console.log(`🌐 Fetching ${lang} from server...`);
    try {
      const languageData = await fetchLanguageFile(lang);
      
      if (languageData && typeof languageData === 'object' && Object.keys(languageData).length > 0) {
        console.log(`✓ Server data loaded (${Object.keys(languageData).length} keys)`);
        
        // Merge server data with local (server data takes precedence)
  i18n.addResourceBundle(lang, 'translation', languageData, true, true);
  
        // Cache the server data
        languageCache.data[lang] = languageData;
        languageCache.timestamp[lang] = now;
        
        // Save to AsyncStorage
        try {
          await AsyncStorage.setItem(cacheKey, JSON.stringify(languageData));
          await AsyncStorage.setItem(cacheTimestampKey, now.toString());
          console.log(`✓ Server data cached to AsyncStorage`);
        } catch (cacheError) {
          console.log('⚠️ Failed to cache to AsyncStorage:', cacheError.message);
        }
      } else {
        console.log(`⚠️ Server returned no data, using local fallback`);
      }
    } catch (fetchError) {
      console.log(`⚠️ Server fetch failed (using local fallback):`, fetchError.message || 'Network Error');
      // This is OK - we have local fallback already loaded
    }
    
    // STEP 5: Verify final bundle
    const finalBundle = i18n.getResourceBundle(lang, 'translation');
    const keyCount = finalBundle ? Object.keys(finalBundle).length : 0;
    
    if (keyCount > 0) {
      console.log(`✓ Language ${lang} ready with ${keyCount} keys`);
    } else {
      console.error(`❌ ERROR: Language bundle for ${lang} is empty!`);
    }
    
  } catch (error) {
    console.error(`❌ Error in loadLanguage for ${lang}:`, error);
    
    // Last resort: ensure local fallback is loaded
    const localData = localTranslations[lang];
    if (localData && !i18n.hasResourceBundle(lang, 'translation')) {
      console.log(`✓ Loading local fallback after error`);
      i18n.addResourceBundle(lang, 'translation', localData, true, true);
    } else if (i18n.hasResourceBundle(lang, 'translation')) {
      console.log(`✓ Using existing bundle after error`);
    }
    
    // Don't throw - we have local fallback
  }
};

// Handle language change
i18n.on('languageChanged', async (lng) => {
  const isRTL = lng === 'ar';

  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(true); // Ensure RTL is allowed
     I18nManager.forceRTL(isRTL);

     RNRestart.restart(); // Always restart to apply direction change
     
    }
});

// Initial language setup - This runs when the app starts
const initLanguage = async () => {
  try {
    // CRITICAL: Load saved language from AsyncStorage FIRST before any initialization
    const savedLang = await AsyncStorage.getItem(LANG_KEY);
    const language = savedLang || 'en';
    
    console.log('📱 Initializing app language from AsyncStorage:', savedLang ? `${savedLang} (saved)` : 'en (default)');
    
    // Load language (will use local fallback if network fails)
    await loadLanguage(language);
    
    // Change language in i18n
    await i18n.changeLanguage(language);
    
    console.log('✓ App initialized with language:', language);
    console.log('✓ Current i18n language:', i18n.language);
    console.log('✓ AsyncStorage APP_LANGUAGE:', savedLang);
  } catch (error) {
    console.error('❌ Error initializing language:', error);
    // Fallback to English with local translations (already loaded in init)
    try {
      await i18n.changeLanguage('en');
      console.log('✓ Fallback to English local translations');
    } catch (fallbackError) {
      console.error('❌ Failed to fallback to English:', fallbackError);
    }
  }
};

// Wait for i18n to be ready before initializing language
if (i18n.isInitialized) {
  initLanguage();
} else {
  i18n.on('initialized', () => {
    console.log('✓ i18n initialized, loading language...');
    initLanguage();
  });
}

export default i18n;
