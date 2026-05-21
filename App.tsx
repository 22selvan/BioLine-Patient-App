import React from 'react';
import { Provider } from 'react-redux';
import { store } from './app/redux/Store';
import { AppSettingsProvider } from './app/context/AppSettingContext';
import { LanguageProvider } from './app/context/LanguageContext';
import ApplicationNavigation from './app/routes/ApplicationNavigation';
import Toast from 'react-native-toast-message';
import { I18nextProvider } from 'react-i18next';
import i18n from './app/i18n';
import { MemberProvider } from './app/context/MemberContext';
import { CartProvider } from './app/context/CartContext';
import { LocationProvider } from './app/context/LocationContext';
import { StatusBar } from 'react-native';
import { ProfileImageProvider } from './app/context/ProfileImageContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './app/components/Common/ErrorBoundary';
import { FirstInstallTourProvider } from './app/context/FirstInstallTourContext';

const App = () => {
  return (
    <Provider store={store}>
      <ProfileImageProvider>
        <CartProvider>
          <AppSettingsProvider>
            <LocationProvider>
              <LanguageProvider>
                <MemberProvider>
                  <I18nextProvider i18n={i18n}>
                    <StatusBar barStyle="dark-content" />
                    <ErrorBoundary>
                      <FirstInstallTourProvider>
                        <SafeAreaProvider>
                          <ApplicationNavigation />
                        </SafeAreaProvider>
                      </FirstInstallTourProvider>
                    </ErrorBoundary>
                    <Toast />
                  </I18nextProvider>
                </MemberProvider>
              </LanguageProvider>
            </LocationProvider>
          </AppSettingsProvider>
        </CartProvider>
      </ProfileImageProvider>
    </Provider>
  );
};

export default App;
