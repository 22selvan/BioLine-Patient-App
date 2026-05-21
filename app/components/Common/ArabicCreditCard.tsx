import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Image,
  InteractionManager,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import {useTranslation} from 'react-i18next';
import {Amex} from 'react-native-moyasar-sdk/src/assets/amex';
import {Mada} from 'react-native-moyasar-sdk/src/assets/mada';
import {Mastercard} from 'react-native-moyasar-sdk/src/assets/mastercard';
import {Visa} from 'react-native-moyasar-sdk/src/assets/visa';
import {
  createPayment,
  CreditCardRequestSource,
  CreditCardResponseSource,
  type MoyasarError,
  PaymentRequest,
  PaymentResponse,
  type PaymentConfig,
  type PaymentResult,
  PaymentStatus,
} from 'react-native-moyasar-sdk';
import { IMAGES } from '../../utils/SharedImages';
import {COLOR} from '../../utils/Constants';

type ArabicCreditCardProps = {
  paymentConfig: PaymentConfig;
  onPaymentResult: (result: PaymentResult) => void;
  /** After Moyasar createPayment succeeds; register vendor order with receipt = payment.id before 3DS or final callback. */
  onMoyasarPaymentCreated?: (payment: PaymentResponse) => Promise<boolean>;
};

const DEFAULT_CALLBACK_URL = 'https://sdk.moyasar.com/return';
const LRM = '\u200E'; // Left-to-Right Mark (forces correct digit/group rendering in RTL UI)

function getHost(url: string): string {
  // Very small host extractor to avoid relying on `URL` in RN environments.
  // Supports http(s)://host/... and host-only values.
  const trimmed = (url ?? '').trim();
  if (!trimmed) {
    return '';
  }

  const withScheme =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;

  const match = withScheme.match(/^https?:\/\/([^\/?#:]+)(?::\d+)?/i);
  return (match?.[1] ?? '').toLowerCase();
}

function getQueryParams(url: string): Record<string, string> {
  // Support both query params (?a=b) and fragment params (#a=b) since 3DS providers vary.
  const queryStart = url.indexOf('?');
  const hashStart = url.indexOf('#');

  const start =
    queryStart !== -1 ? queryStart + 1 : hashStart !== -1 ? hashStart + 1 : -1;
  if (start === -1) {
    return {};
  }
  const end = -1;
  const query = url.slice(start, end === -1 ? url.length : end);

  const out: Record<string, string> = {};
  for (const part of query.split('&')) {
    if (!part) {
      continue;
    }
    const [k, v = ''] = part.split('=');
    const key = decodeURIComponent(k || '').trim();
    if (!key) {
      continue;
    }
    out[key] = decodeURIComponent(v || '');
  }
  return out;
}

function normalizeDigits(input: string) {
  // Convert Arabic-Indic digits to Latin digits.
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabicIndic = '۰۱۲۳۴۵۶۷۸۹';
  return input.replace(/[٠-٩۰-۹]/g, ch => {
    const idxA = arabicIndic.indexOf(ch);
    if (idxA >= 0) {
      return String(idxA);
    }
    const idxE = easternArabicIndic.indexOf(ch);
    if (idxE >= 0) {
      return String(idxE);
    }
    return ch;
  });
}

function onlyDigits(input: string) {
  return normalizeDigits(input).replace(/[^\d]/g, '');
}

function formatCardNumber(raw: string) {
  const digits = onlyDigits(raw).slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(raw: string) {
  const digits = onlyDigits(raw).slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function sanitizeCardholderName(input: string) {
  // Keep cardholder names stable in RTL/LTR and drop accidental numeric keystrokes.
  const withoutMarks = (input ?? '').replace(/\u200E/g, '');
  const normalizedSpacing = withoutMarks.replace(/\s+/g, ' ');
  return normalizedSpacing
}

function isValidPersonNameLike(value: string) {
  // Allows multi-part names like "selvan v" or "Ahmed Al Saud".
  // Rules:
  // - letters (Latin/Arabic) plus space, apostrophe, hyphen only
  // - no leading/trailing spaces; no double spaces
  // - at least 2 letters total
  // - each part must contain at least 1 letter; single-letter parts allowed (e.g. trailing initial)
  const v = (value ?? '').trim();
  if (!v) {
    return false;
  }

  // Reject double spaces (or any consecutive whitespace)
  if (/\s{2,}/.test(v)) {
    return false;
  }

  // Allowed chars: Latin letters, Arabic letters, space, apostrophe, hyphen
  // Arabic blocks: \u0600-\u06FF, \u0750-\u077F, \u08A0-\u08FF, \uFB50-\uFDFF, \uFE70-\uFEFF
  const allowedChars = /^[A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF][A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF' -]*$/;
  if (!allowedChars.test(v)) {
    return false;
  }

  const lettersOnly = v.replace(/[^A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, '');
  if (lettersOnly.length < 2) {
    return false;
  }

  // Every space-separated part must include at least one letter
  const parts = v.split(' ');
  if (parts.some(p => !/[A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(p))) {
    return false;
  }

  return true;
}

function isValidFullNameLike(value: string) {
  const v = (value ?? '').trim();
  if (!isValidPersonNameLike(v)) {
    return false;
  }
  const parts = v.split(' ');
  return parts.length >= 2;
}

type CardNetwork = 'mada' | 'visa' | 'mastercard' | 'amex' | 'unknown';

function detectNetwork(cardNumberRaw: string): CardNetwork {
  const digits = onlyDigits(cardNumberRaw);
  if (!digits) {
    return 'unknown';
  }

  if (digits.startsWith('34') || digits.startsWith('37')) {
    return 'amex';
  }
  if (digits.startsWith('4')) {
    return 'visa';
  }
  const first2 = Number(digits.slice(0, 2));
  const first4 = Number(digits.slice(0, 4));
  if ((first2 >= 51 && first2 <= 55) || (first4 >= 2221 && first4 <= 2720)) {
    return 'mastercard';
  }

  // Mada (common BINs)
  const madaBins = [
    '588845',
    '440647',
    '440795',
    '446404',
    '457865',
    '968201',
    '588982',
    '589005',
    '589206',
    '604906',
    '605141',
    '636120',
    '968205',
    '410621',
    '409201',
    '458456',
    '462220',
  ];
  if (digits.length >= 6 && madaBins.includes(digits.slice(0, 6))) {
    return 'mada';
  }

  return 'unknown';
}

function shouldRegisterVendorOrderForMoyasar(payment: PaymentResponse) {
  return (
    !!payment.id &&
    payment.status !== PaymentStatus.failed &&
    payment.status !== PaymentStatus.voided
  );
}

export default function ArabicCreditCard({
  paymentConfig,
  onPaymentResult,
  onMoyasarPaymentCreated,
}: ArabicCreditCardProps) {
  const {t} = useTranslation();
  const callbackUrl = paymentConfig.callbackUrl ?? DEFAULT_CALLBACK_URL;
  const callbackBase = useMemo(
    () => callbackUrl.split(/[?#]/)[0],
    [callbackUrl],
  );
  const callbackHost = useMemo(
    () => getHost(callbackUrl),
    [callbackUrl],
  );

  const [name, setName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const detectedNetwork = useMemo(() => detectNetwork(cardNumber), [cardNumber]);
  const hasCardNumber = onlyDigits(cardNumber).length > 0;

  const [errors, setErrors] = useState<{
    name?: string;
    cardNumber?: string;
    expiry?: string;
    cvc?: string;
    general?: string;
  }>({});

  const [touched, setTouched] = useState<{
    name?: boolean;
    cardNumber?: boolean;
    expiry?: boolean;
    cvc?: boolean;
  }>({});

  const [isSubmitting, setSubmitting] = useState(false);
  const [is3dsVisible, set3dsVisible] = useState(false);
  const [transactionUrl, setTransactionUrl] = useState<string | null>(null);
  const [currentPayment, setCurrentPayment] = useState<PaymentResponse | null>(
    null,
  );

  const webRef = useRef<WebView>(null);
  /** Prevents double `onPaymentResult` when the bank page fires multiple matching navigations. */
  const threeDsFinalizeRef = useRef(false);
  const deferred3dsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deferred3dsInteractionRef = useRef<{cancel: () => void} | null>(null);

  useEffect(() => {
    return () => {
      deferred3dsInteractionRef.current?.cancel();
      deferred3dsInteractionRef.current = null;
      if (deferred3dsTimerRef.current != null) {
        clearTimeout(deferred3dsTimerRef.current);
        deferred3dsTimerRef.current = null;
      }
    };
  }, []);

  /**
   * iOS: closing the 3DS `Modal` and the parent payment `Modal` in the same frame (nested modals +
   * WebView) often freezes the UI. Hide 3DS first, stop the WebView, then notify the parent after a
   * short delay so native teardown can finish.
   */
  const schedulePaymentResultAfter3dsClose = useCallback(
    (result: PaymentResult) => {
      deferred3dsInteractionRef.current?.cancel();
      if (deferred3dsTimerRef.current != null) {
        clearTimeout(deferred3dsTimerRef.current);
        deferred3dsTimerRef.current = null;
      }

      try {
        webRef.current?.stopLoading();
      } catch {
        // ignore
      }

      set3dsVisible(false);
      setTransactionUrl(null);

      const delayAfterInteractionsMs = Platform.OS === 'ios' ? 420 : 150;

      deferred3dsInteractionRef.current = InteractionManager.runAfterInteractions(() => {
        deferred3dsInteractionRef.current = null;
        deferred3dsTimerRef.current = setTimeout(() => {
          deferred3dsTimerRef.current = null;
          onPaymentResult(result);
        }, delayAfterInteractionsMs);
      });
    },
    [onPaymentResult],
  );

  const ui = useMemo(
    () => ({
      card: {
        paddingHorizontal: 25,
        paddingVertical: 10,
        backgroundColor: '#ffffff',
      },
      input: {
        borderColor: '#DCDCDC',
        borderWidth: 1.25,
        borderRadius: 7,
        paddingVertical: 10,
        paddingHorizontal: 10,
        fontSize: 18,
        color: 'black',
        textAlign: 'right' as const,
      },
      placeholderColor: '#9CA3AF',
      error: {
        marginTop: 6,
        marginBottom: 10,
        color: '#DC2626',
        fontSize: 12,
        textAlign: 'left' as const,
      },
      button: {
        backgroundColor: '#768DFF',
        borderRadius: 9,
        height: 50,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        marginTop: 10,
      },
      buttonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600' as const,
      },
    }),
    [],
  );

  const validateField = (field: 'name' | 'cardNumber' | 'expiry' | 'cvc') => {
    let message: string | undefined;
    if (field === 'name') {
      if (!name.trim()) {
        message = 'Name On Card Is Required';
      } else if (!isValidFullNameLike(name)) {
        message = 'First Name And Surname Are Required';
      }
    } else if (field === 'cardNumber') {
      const num = onlyDigits(cardNumber);
      if (num.length < 12) {
        message = 'Card Number Is Invalid';
      }
    } else if (field === 'expiry') {
      const exp = onlyDigits(expiry);
      if (exp.length !== 4) {
        message = 'Expiry Is Invalid';
      } else {
        const mm = Number(exp.slice(0, 2));
        const yy = Number(exp.slice(2, 4));
        if (!(mm >= 1 && mm <= 12) || Number.isNaN(yy)) {
          message = 'Expiry Is Invalid';
        }
      }
    } else if (field === 'cvc') {
      const cvcDigits = onlyDigits(cvc);
      if (cvcDigits.length < 3) {
        message = 'CVC Is Invalid';
      }
    }

    setErrors(prev => ({...prev, [field]: message}));
    return !message;
  };

  const validate = () => {
    const next: typeof errors = {};
    const num = onlyDigits(cardNumber);
    const exp = onlyDigits(expiry);

    if (!name.trim()) {
      next.name = 'Name On Card Is Required';
    } else if (!isValidFullNameLike(name)) {
      next.name = 'First Name And Surname Are Required';
    }
    if (num.length < 12) {
      next.cardNumber = 'Card Number Is Invalid';
    }
    if (exp.length !== 4) {
      next.expiry = 'Expiry Is Invalid';
    } else {
      const mm = Number(exp.slice(0, 2));
      const yy = Number(exp.slice(2, 4));
      if (!(mm >= 1 && mm <= 12) || Number.isNaN(yy)) {
        next.expiry = 'Expiry Is Invalid';
      }
    }
    const cvcDigits = onlyDigits(cvc);
    if (cvcDigits.length < 3) {
      next.cvc = 'CVC Is Invalid';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (isSubmitting) {
      return;
    }
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    setErrors({});

    const num = onlyDigits(cardNumber);
    const exp = onlyDigits(expiry);
    const mm = exp.slice(0, 2);
    const yy = exp.slice(2, 4);

    const ccSource = new CreditCardRequestSource({
      name: name.trim(),
      number: num,
      cvc: onlyDigits(cvc),
      month: mm,
      year: yy,
      tokenizeCard: false,
      manualPayment: false,
    });

    const req = new PaymentRequest({
      givenId: paymentConfig.givenId,
      baseUrl: paymentConfig.baseUrl,
      amount: paymentConfig.amount,
      currency: paymentConfig.currency,
      description: paymentConfig.description,
      metadata: paymentConfig.metadata ?? undefined,
      source: ccSource,
      callbackUrl,
      applyCoupon: paymentConfig.applyCoupon ?? true,
      splits: paymentConfig.splits ?? undefined,
    });

    const res = await createPayment(req, paymentConfig.publishableApiKey);
    console.log("working res",res)

    if (res instanceof PaymentResponse) {
      setCurrentPayment(res);

      if (
        onMoyasarPaymentCreated &&
        shouldRegisterVendorOrderForMoyasar(res)
      ) {
        try {
          const ok = await onMoyasarPaymentCreated(res);
          if (!ok) {
            setSubmitting(false);
            return;
          }
        } catch {
          setErrors({
            general: 'Unable To Register Payment Order. Please Try Again.',
          });
          setSubmitting(false);
          return;
        }
      }

      if (res.status !== PaymentStatus.initiated) {
        onPaymentResult(res);
        setSubmitting(false);
        return;
      }

      if (res.source instanceof CreditCardResponseSource) {
        threeDsFinalizeRef.current = false;
        setTransactionUrl(res.source.transactionUrl);
        set3dsVisible(true);
        setSubmitting(false);
        return;
      }

      setErrors({general: 'An Unexpected Error Occurred While Paying'});
      onPaymentResult(res);
      setSubmitting(false);
      return;
    }

    const err = res as MoyasarError;
    setErrors({general: err.message ?? 'An Unexpected Error Occurred While Paying'});
    onPaymentResult(err);
    setSubmitting(false);
  };

  const handle3dsUrl = (url?: string) => {
    if (!url || !currentPayment) {
      return;
    }

    const navigatedHost = getHost(url);
    const normalizedUrl = url.toLowerCase();
    const normalizedCallbackBase = (callbackBase || '').toLowerCase();

    const isCallback =
      (!!normalizedCallbackBase && normalizedUrl.startsWith(normalizedCallbackBase)) ||
      (!!navigatedHost && navigatedHost === callbackHost);

    if (!isCallback) {
      return;
    }

    const params = getQueryParams(url);
    const status = params.status ?? '';
    const message = params.message ?? '';
    const id = params.id ?? '';

    if (!status && !id) {
      // Sometimes intermediate redirects can match host; wait for the final redirect with params.
      return;
    }

    if (threeDsFinalizeRef.current) {
      return;
    }
    threeDsFinalizeRef.current = true;

    currentPayment.status = status as any;
    if (currentPayment.source instanceof CreditCardResponseSource) {
      currentPayment.source.message = message;
    }

    schedulePaymentResultAfter3dsClose(currentPayment);
  };

  return (
    <View style={ui.card}>
      {/* <View style={styles.topRow}>
        <Text style={styles.methodLabel}>{t('Credit Card')}</Text>
      </View> */}

      <Text style={styles.label}></Text>
      <TextInput
        style={[ui.input, styles.nameInputLeft]}
        value={name}
        onChangeText={text => setName(sanitizeCardholderName(text))}
        onFocus={() => setErrors(prev => ({...prev, name: undefined}))}
        onBlur={() => {
          setName(prev => prev.trim());
          setTouched(prev => ({...prev, name: true}));
          validateField('name');
        }}
        placeholder="Name On Card"
        placeholderTextColor={ui.placeholderColor}
        autoCorrect={false}
        editable={!isSubmitting}
      />
      {!!errors.name && <Text style={ui.error}>{errors.name}</Text>}

      <Text style={styles.label}></Text>
      <View style={styles.inputWithLogos}>
        <TextInput
          style={[ui.input, styles.ltrNumbers, styles.cardNumberInput]}
          value={cardNumber ? `${LRM}${formatCardNumber(cardNumber)}` : ''}
          onChangeText={value => {
            setCardNumber(onlyDigits(value).slice(0, 16));
          }}
          onFocus={() => setErrors(prev => ({...prev, cardNumber: undefined}))}
          onBlur={() => {
            setTouched(prev => ({...prev, cardNumber: true}));
            validateField('cardNumber');
          }}
          placeholder={`${LRM}Card Number`}
          placeholderTextColor={ui.placeholderColor}
          keyboardType="numeric"
          editable={!isSubmitting}
          textContentType="creditCardNumber"
          maxLength={20} // LRM + 16 digits + 3 spaces
        />
        <View style={styles.cardLogos}>
          <Mada
            style={[
              styles.cardLogo,
              {display: !hasCardNumber || detectedNetwork === 'mada' ? 'flex' : 'none'},
            ]}
          />
          <Visa
            style={[
              styles.cardLogo,
              {display: !hasCardNumber || detectedNetwork === 'visa' ? 'flex' : 'none'},
            ]}
          />
          <Mastercard
            style={[
              styles.cardLogo,
              {display: !hasCardNumber || detectedNetwork === 'mastercard' ? 'flex' : 'none'},
            ]}
          />
          <Amex
            style={[
              styles.cardLogo,
              {display: !hasCardNumber || detectedNetwork === 'amex' ? 'flex' : 'none'},
            ]}
          />
        </View>
      </View>
      {!!errors.cardNumber && <Text style={ui.error}>{errors.cardNumber}</Text>}
{/* 
      <View style={styles.row}>
        <View style={styles.col}> */}
          <Text style={styles.label}></Text>
          <TextInput
            style={[ui.input, styles.ltrNumbers]}
            value={expiry ? `${LRM}${formatExpiry(expiry)}` : ''}
            onChangeText={setExpiry}
            onFocus={() => setErrors(prev => ({...prev, expiry: undefined}))}
            onBlur={() => {
              setTouched(prev => ({...prev, expiry: true}));
              validateField('expiry');
            }}
            placeholder="Expiry(MM/YY)"
            placeholderTextColor={ui.placeholderColor}
            keyboardType="numeric"
            editable={!isSubmitting}
          />
          {!!errors.expiry && <Text style={ui.error}>{errors.expiry}</Text>}
        {/* </View> */}

        {/* <View style={styles.col}> */}
          <Text style={styles.label}></Text>
          <TextInput
            style={[ui.input, styles.ltrNumbers]}
            value={normalizeDigits(cvc)}
            onChangeText={value => {
              setCvc(onlyDigits(value).slice(0, 3));
            }}
            onFocus={() => setErrors(prev => ({...prev, cvc: undefined}))}
            onBlur={() => {
              setTouched(prev => ({...prev, cvc: true}));
              validateField('cvc');
            }}
            placeholder="CVC"
            placeholderTextColor={ui.placeholderColor}
            keyboardType="numeric"
            editable={!isSubmitting}
            secureTextEntry
            maxLength={3}
          />
          {!!errors.cvc && <Text style={ui.error}>{errors.cvc}</Text>}
        {/* </View> */}
       {/* </View> */}

      {!!errors.general && <Text style={ui.error}>{errors.general}</Text>}

      <TouchableOpacity
        style={[ui.button, isSubmitting && {opacity: 0.7}]}
        onPress={submit}
        disabled={isSubmitting}>
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={ui.buttonText}>
            Pay {paymentConfig.currency === 'SAR' ?  <Image
        source={IMAGES.SaudiRiyal}
        style={[
          {
            height: 16,
            width: 16,
            tintColor: '#ffffff',
          },
        ]}
        resizeMode="contain"
      /> : paymentConfig.currency}{' '}
            {paymentConfig.currency === 'SAR'
              ? (paymentConfig.amount / 100).toFixed(2)
              : String(paymentConfig.amount)}
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.poweredByWrap}>
        <Text style={styles.poweredByText}>Powered by</Text>
        <Image
          source={IMAGES.paymentGateway}
          resizeMode="contain"
          style={styles.poweredByLogo}
        />
        <Text style={styles.poweredByBrand}>MOYASAR</Text>
      </View>

      <Modal
        visible={is3dsVisible}
        animationType="slide"
        presentationStyle={Platform.OS === 'ios' ? 'fullScreen' : undefined}
        onRequestClose={() => {
          if (threeDsFinalizeRef.current) {
            return;
          }
          threeDsFinalizeRef.current = true;
          schedulePaymentResultAfter3dsClose({
            message: 'cancelled_by_user',
          } as PaymentResult);
        }}>
        <View style={styles.webModalRoot} >
          <View style={styles.webHeader}>
            <Text style={styles.webTitle}>{'Verify Payment'}</Text>
            <TouchableOpacity
              style={styles.webBackButton}
              onPress={() => {
                if (threeDsFinalizeRef.current) {
                  return;
                }
                threeDsFinalizeRef.current = true;
                schedulePaymentResultAfter3dsClose({
                  message: 'cancelled_by_user',
                } as PaymentResult);
              }}>
              <Text style={styles.webBack}>{'Back'}</Text>
            </TouchableOpacity>
          </View>

          {transactionUrl ? (
            <WebView
              ref={webRef}
              style={styles.webView}
              source={{uri: transactionUrl}}
              startInLoadingState
              onNavigationStateChange={state => handle3dsUrl(state.url)}
            />
          ) : (
            <View style={styles.webLoading}>
              <ActivityIndicator color={COLOR.PRIMARY_BUTTON_COLOR} />
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 4,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
  },
  label: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 3,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  ltrNumbers: {
    direction: 'ltr',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  nameInputLeft: {
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  // iOS + RTL: force LTR on this row so the caret/placeholder are not centered incorrectly.
  // Android + RTL: keep native RTL geometry (swap padding / logo side) so logos and text align.
  inputWithLogos: {
    position: 'relative',
    ...(Platform.OS === 'ios' ? {direction: 'ltr' as const} : {}),
  },
  cardNumberInput: {
    ...(Platform.OS === 'ios' || !I18nManager.isRTL
      ? {paddingLeft: 10, paddingRight: 132}
      : {paddingLeft: 132, paddingRight: 10}),
  },
  cardLogos: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    ...(Platform.OS === 'ios' || !I18nManager.isRTL
      ? {right: 10 as const}
      : {left: 10 as const}),
  },
  cardLogo: {
    marginEnd: 6,
    height: 28,
    width: 28,
  },
  poweredByWrap: {
    paddingTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  poweredByText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
    poweredByLogo: {
      width: 24,
      height: 20,
      tintColor: '#9CA3AF',
    },
    poweredByBrand: {
      color: '#9CA3AF',
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
  webModalRoot: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop:Platform.OS === 'ios' ? 60 : 0,
  },
  webView: {
    flex: 1,
  },
  webHeader: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal:Platform.OS === 'ios' ? 38 : 16,
    paddingVertical:Platform.OS === 'ios' ? 24 : 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  webBackButton: {
    position: 'absolute',
    ...(I18nManager.isRTL ? {right: 16} : {left: 16}),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  webBack: {
    color: '#768DFF',
    fontSize: 15,
    fontWeight: '700',
  },
  webTitle: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  webLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});

