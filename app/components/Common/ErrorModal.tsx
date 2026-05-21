import React from 'react';
import {useTranslation} from 'react-i18next';
import { Modal, View, Text, TouchableOpacity, StyleSheet, I18nManager } from 'react-native';

interface ErrorModalProps {
  visible: boolean;
  message?: string;
  onClose: () => void;
}

const ErrorModal: React.FC<ErrorModalProps> = ({ visible, message, onClose }) => {
  const {t} = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>{t('Error')}</Text>
          <Text style={styles.message}>
            {t(`${message}`) || t('This item already exists in the cart.')}
          </Text>
          <TouchableOpacity style={[styles.errbutton]} onPress={onClose}>
            <View style={styles.button}>
              <Text style={styles.buttonText}>{t('OK')}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ErrorModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    borderTopWidth:5,
    borderColor:"red",
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'red',
    marginBottom: 10,
    textAlign:I18nManager.isRTL ? 'right' : 'left',
  },
  message: {
    fontSize: 12,
    color: '#333',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
    marginBottom: 20,
  },
  errbutton:{  
     width:"100%", 
    justifyContent:"center",
    alignItems:"center"},
  button: {
    // backgroundColor: '#ff4d4f',
    paddingVertical: 8,
    borderRadius: 5,
     width:"100%",
  },
  buttonText: {
    color: 'red',
    textAlign: 'center',
    fontWeight: '600',
  },
});

