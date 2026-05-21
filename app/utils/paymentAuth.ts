export type PaymentApiAuthMode = 'none';

export const PAYMENT_API_AUTH_MODE: PaymentApiAuthMode = 'none';
export const PAYMENT_API_AUTH_FALLBACK = false;
export const PAYMENT_DEBUG_LOG = true;

export const buildPaymentHeaders = (): Record<string, string> => ({
  'Content-Type': 'application/json',
});

export const getAlternatePaymentAuthMode = (
  _mode: PaymentApiAuthMode,
): PaymentApiAuthMode => 'none';

export const getPaymentApiHeaders = (): Record<string, string> =>
  buildPaymentHeaders();
