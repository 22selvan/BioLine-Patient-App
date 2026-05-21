import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import { t } from 'i18next';
import i18n from '../../i18n';

interface CustomDatePickerProps {
  dob: string;
  setDob: (date: string) => void;
  visible: boolean;
  setVisible: (visible: boolean) => void;
  isDateInverted?: boolean;
}

const parseDate = (dob: string, isDateInverted: boolean): Date => {
  if (!dob || typeof dob !== 'string') return new Date();

  const parts = dob.split('/');
  if (parts.length !== 3) return new Date();

  const [day, month, year] = parts;
  if (!day || !month || !year) return new Date();

  const date = isDateInverted ? new Date(`${day}-${month}-${year}`) : new Date(`${year}-${month}-${day}`);
  return isNaN(date.getTime()) ? new Date() : date;
};

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({ 
  dob,
  setDob,
  visible,
  setVisible,
  isDateInverted = false,
}) => {
  const [date, setDate] = useState(parseDate(dob, isDateInverted));

  useEffect(() => {
    if (visible) {
      setDate(parseDate(dob, isDateInverted)); // Reset date when modal opens
    }
  }, [visible, dob, isDateInverted]);

  const handleCancel = () => {
    setDate(parseDate(dob, isDateInverted)); // Reset on cancel
    setVisible(false);
  };

  const handleConfirm = () => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const formattedDate = `${day}/${month}/${year}`;
    setDob(formattedDate);
    setVisible(false);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <TouchableWithoutFeedback>
        <View style={styles.overlay}>
          <View style={[styles.modalContainer, Platform.OS === 'ios' ? styles.ios : styles.android]}>
            <Text style={styles.title}>{t('Select Date')}</Text>

            <View style={styles.pickerContainer}>
              <DatePicker
                date={date}
                onDateChange={setDate}
                mode="date"
                maximumDate={new Date()}
                theme="light"
                locale={i18n?.language}
              />
            </View>

            {Platform.OS === 'android' ? (
              <View style={styles.buttonRow}>
                <TouchableOpacity onPress={handleCancel} style={styles.button}>
                  <Text style={styles.cancelText}>{t('Cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleConfirm} style={styles.button}>
                  <Text style={styles.confirmText}>{t('Confirm')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.iosButtonStack}>
                <TouchableOpacity onPress={handleConfirm} style={styles.fullButton}>
                  <Text style={styles.confirmText}>{t('Confirm')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {Platform.OS === 'ios' && (
            <View style={styles.iosCancelContainer}>
              <TouchableOpacity onPress={handleCancel} style={styles.fullButton}>
                <Text style={styles.cancelText}>{t('Cancel')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Platform.OS === 'android' ? 'rgba(0,0,0,0.5)' : 'rgba(145, 145, 145, 0.55)',
    justifyContent: Platform.OS === 'ios' ? 'flex-end' : 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'rgba(235, 235, 235, 0.97)',
    width: '100%',
  },
  ios: {
    borderRadius: 16,
    paddingTop: 8,
    paddingBottom: 5,
    width: '95%',
  },
  android: {
    padding: 20,
    width: '90%',
    borderRadius: 10,
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 12 : 14,
    fontWeight: '400',
    textAlign: Platform.OS === 'ios' ? 'center' : 'left',
    color: Platform.OS === 'ios' ? '#b1b1b1e6' : '#000',
  },
  pickerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    paddingHorizontal: 14,
  },
  iosButtonStack: {
    borderTopWidth: 1,
    borderTopColor: '#bfc3bfcf',
    marginTop: 10,
  },
  iosCancelContainer: {
    backgroundColor: 'white',
    marginTop: 8,
    width: '95%',
    borderRadius: 16,
    marginBottom: 20,
  },
  fullButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  confirmText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
});
