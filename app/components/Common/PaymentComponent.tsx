import React, {useEffect} from 'react';
import {
  Appearance,
  I18nManager,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ApplePay,
  type PaymentConfig,
  type PaymentResponse,
  type PaymentResult,
} from 'react-native-moyasar-sdk';
import SpinnerIndicator from './SpinnerIndicator';
import ArabicCreditCard from './ArabicCreditCard';

type PaymentComponentProps = {
  visible: boolean;
  method: 'credit_card' | 'apple_pay';
  paymentConfig: PaymentConfig | null;
  step: 'idle' | 'validating' | 'initializing' | 'awaiting_payment' | 'verifying';
  onClose: () => void;
  onResult: (result: PaymentResult) => void;
  onMoyasarPaymentCreated?: (payment: PaymentResponse) => Promise<boolean>;
};

const PaymentComponent = ({
  visible,
  method,
  paymentConfig,
  step,
  onClose,
  onResult,
  onMoyasarPaymentCreated,
}: PaymentComponentProps) => {
  // Force light mode while payment modal is open so credit card inputs are visible in dark mode
  useEffect(() => {
    if (visible) {
      Appearance.setColorScheme('light');
      return () => {
        Appearance.setColorScheme(null);
      };
    }
  }, [visible]);

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={() => {
        if (step === 'verifying') {
          return;
        }
        onClose();
      }}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={[styles.header, {flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row'}]}>
            <Text style={[styles.title, {textAlign: I18nManager.isRTL ? 'left' : 'right'}]}>{'Complete Payment'}</Text>
            <TouchableOpacity onPress={onClose} disabled={step === 'verifying'}>
              <Text style={styles.closeButton}>X</Text>
            </TouchableOpacity>
          </View>
          {paymentConfig ? (
            method === 'credit_card' ? (
              <ArabicCreditCard
                paymentConfig={paymentConfig}
                onPaymentResult={onResult}
                onMoyasarPaymentCreated={onMoyasarPaymentCreated}
              />
            ) : (
              <ApplePay paymentConfig={paymentConfig} onPaymentResult={onResult} />
            )
          ) : (
            <SpinnerIndicator />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  container: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9e9e9',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
  },
  closeButton: {
    fontSize: 14,
    color: '#111111',
    fontWeight: '600',
  },
});

export default PaymentComponent;
