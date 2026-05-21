import React, {useCallback, useRef, useState} from 'react';
import {
  BackHandler,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {WebView} from 'react-native-webview';
import {FONT_FAMILY, COLOR} from '../utils/Constants';

type PaymentResultStatus = 'success' | 'failure' | 'cancel';

type RouteParams = {
  url: string;
  successUrl?: string;
  failureUrl?: string;
  cancelUrl?: string;
  originRouteKey?: string;
};

const PaymentWebViewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {
    url,
    successUrl,
    failureUrl,
    cancelUrl,
    originRouteKey,
  } = (route.params as RouteParams) || {};

  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isResolved, setResolved] = useState(false);

  const sendResult = useCallback(
    (status: PaymentResultStatus, finalUrl: string) => {
      if (isResolved) {
        return;
      }
      setResolved(true);
      if (originRouteKey) {
        navigation.dispatch({
          ...CommonActions.setParams({paymentResult: {status, finalUrl}}),
          source: originRouteKey,
        });
      }
      navigation.goBack();
    },
    [isResolved, navigation, originRouteKey],
  );

  const handleBackAction = useCallback(() => {
    if (canGoBack) {
      webViewRef.current?.goBack();
      return true;
    }
    sendResult('cancel', '');
    return true;
  }, [canGoBack, sendResult]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        handleBackAction,
      );
      return () => subscription.remove();
    }, [handleBackAction]),
  );

  const evaluateUrl = (currentUrl?: string) => {
    if (!currentUrl || isResolved) {
      return;
    }
    const normalized = currentUrl.toLowerCase();
    const successRule = (successUrl || '').toLowerCase();
    const failureRule = (failureUrl || '').toLowerCase();
    const cancelRule = (cancelUrl || '').toLowerCase();

    if (
      (successRule && normalized.includes(successRule)) ||
      normalized.includes('success') ||
      normalized.includes('paid')
    ) {
      sendResult('success', currentUrl);
      return;
    }
    if (
      (failureRule && normalized.includes(failureRule)) ||
      normalized.includes('failure') ||
      normalized.includes('failed') ||
      normalized.includes('error')
    ) {
      sendResult('failure', currentUrl);
      return;
    }
    if (
      (cancelRule && normalized.includes(cancelRule)) ||
      normalized.includes('cancel')
    ) {
      sendResult('cancel', currentUrl);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <SafeAreaView style={styles.header}>
        <TouchableOpacity onPress={handleBackAction}>
          <Text style={styles.backText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Payment</Text>
        <View style={styles.spacer} />
      </SafeAreaView>
      <WebView
        ref={webViewRef}
        source={{uri: url}}
        startInLoadingState
        onNavigationStateChange={state => {
          setCanGoBack(state.canGoBack);
          evaluateUrl(state.url);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backText: {color: COLOR.PRIMARY_BUTTON_COLOR, fontSize: 15, fontWeight: '600', fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold},
  title: {fontSize: 16, fontWeight: '600', color: '#111827'},
  spacer: {width: 52},
});

export default PaymentWebViewScreen;
