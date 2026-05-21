import React, { createContext, useEffect, useState, useContext, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { loadLanguage } from '../i18n';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState('en');
  const { i18n } = useTranslation();
  const isInitialized = useRef(false);
  const isChangingLanguage = useRef(false);

  useEffect(() => {
    const initializeLanguage = async () => {
      // Prevent multiple initializations
      if (isInitialized.current) {
        console.log('LanguageContext: Already initialized, skipping...');
        return;
      }

      try {
        // Wait a bit for i18n to fully initialize from index.js
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const lang = await AsyncStorage.getItem('APP_LANGUAGE');
        console.log('LanguageContext: Initializing from AsyncStorage:', lang);
        
        if (lang) {
          // Check if i18n already has this language set
          if (i18n.language !== lang) {
            console.log('LanguageContext: Syncing i18n to saved language:', lang);
            // Ensure language resource is loaded before changing
            await loadLanguage(lang);
            await i18n.changeLanguage(lang);
          } else {
            console.log('LanguageContext: i18n already set to correct language:', lang);
          }
          setLanguageState(lang);
          console.log('LanguageContext: Language initialized successfully to:', lang);
        } else {
          // No saved language, check what i18n is using
          const currentLang = i18n.language || 'en';
          setLanguageState(currentLang);
          console.log('LanguageContext: No saved language, using i18n current:', currentLang);
        }
        
        isInitialized.current = true;
      } catch (error) {
        console.log('LanguageContext: Failed to load language from AsyncStorage', error);
        // Fallback to i18n's current language
        setLanguageState(i18n.language || 'en');
        isInitialized.current = true;
      }
    };

    initializeLanguage();
  }, [i18n]);

  const setLanguage = async (lang: string) => {
    // Prevent multiple simultaneous language changes
    if (isChangingLanguage.current) {
      console.log('Language change already in progress, waiting...');
      return;
    }

    try {
      isChangingLanguage.current = true;
      console.log('Starting language change to:', lang);
      
      // FIRST: Save to AsyncStorage immediately to ensure persistence
      await AsyncStorage.setItem('APP_LANGUAGE', lang);
      console.log('Language saved to AsyncStorage:', lang);
      
      // SECOND: Update state immediately to reflect in UI
      setLanguageState(lang);
      console.log('Language state updated to:', lang);
      
      // THIRD: Load the language resource bundle
      await loadLanguage(lang);
      console.log('Language resources loaded for:', lang);
      
      // FOURTH: Change language in i18n (now the resource bundle is loaded)
      await i18n.changeLanguage(lang);
      console.log('i18n language changed to:', lang);
      
      // Verify it was saved
      const savedLang = await AsyncStorage.getItem('APP_LANGUAGE');
      console.log('Verified saved language:', savedLang);
      
    } catch (error) {
      console.error('Failed to change language:', error);
      
      // On error, try to revert to saved language
      try {
        const savedLang = await AsyncStorage.getItem('APP_LANGUAGE');
        if (savedLang) {
          setLanguageState(savedLang);
          await i18n.changeLanguage(savedLang);
          console.log('Reverted to saved language:', savedLang);
        }
      } catch (revertError) {
        console.error('Failed to revert language:', revertError);
      }
    } finally {
      isChangingLanguage.current = false;
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
