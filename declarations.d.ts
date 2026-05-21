declare module '*.svg' {
  import * as React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

declare module 'react-native-moyasar-sdk' {
  import * as React from 'react';

  export type PaymentConfig = any;
  export type PaymentResult = any;
  export type PaymentStatus = any;

  export class MoyasarError {
    message?: string;
  }
  export class PaymentResponse {
    id: string;
    status: PaymentStatus;
    source: any;
  }

  export const PaymentStatus: any;

  export class ApplePayConfig {
    constructor(
      supportedNetworks: string[],
      merchantIdentifier: string,
      countryCode: string,
      currencyCode: string,
    );
  }

  export class CreditCardRequestSource {
    constructor(args: {
      name: string;
      number: string;
      cvc: string;
      month: string;
      year: string;
      tokenizeCard?: boolean;
      manualPayment?: boolean;
    });
  }

  export class CreditCardResponseSource {
    transactionUrl: string;
    message?: string;
  }

  export class PaymentRequest {
    constructor(args: any);
  }

  export function createPayment(
    paymentRequest: PaymentRequest,
    publishableApiKey: string,
  ): Promise<PaymentResponse | MoyasarError>;

  export const CreditCard: React.ComponentType<{
    paymentConfig: PaymentConfig;
    onPaymentResult: (result: PaymentResult) => void;
    style?: any;
  }>;

  export const ApplePay: React.ComponentType<{
    paymentConfig: PaymentConfig;
    onPaymentResult: (result: PaymentResult) => void;
    style?: any;
  }>;
}
