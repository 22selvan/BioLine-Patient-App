import React from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useTranslation} from 'react-i18next';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import {ICONS, IMAGES} from '../../utils/SharedImages';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

export interface ContactDetails {
  Mobile_No?: string;
  Email?: string;
  Email_Id?: string;
  [key: string]: unknown;
}

interface ContactUsModalProps {
  visible: boolean;
  contactDetails: ContactDetails | null;
  loading?: boolean;
  onClose: () => void;
}

const formatWhatsAppNumber = (phone: string): string =>
  (phone || '').replace(/\D/g, '');

const ContactUsModal: React.FC<ContactUsModalProps> = ({
  visible,
  contactDetails,
  loading = false,
  onClose,
}) => {
  const {t} = useTranslation();

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}>
      <Pressable style={styles.modalContainer} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={() => {}}>
          <ICONS.ContactUs width={50} height={50} fill="#82869D" />
          <Text style={styles.modalTitle}>
            {t('BioLine')}
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={COLOR.PRIMARY_BUTTON_COLOR} />
            </View>
          ) : contactDetails ? (
            <View style={styles.contactInfoContainer}>
              {contactDetails.Mobile_No ? (
                <TouchableRow
                  onPress={() =>
                    Linking.openURL(`tel:${String(contactDetails.Mobile_No)}`)
                  }
                  icon={
                    <Image
                      source={IMAGES.Phone}
                      style={styles.contactIcon}
                      resizeMode="contain"
                      tintColor="#6B7280"
                    />
                  }
                  text={String(contactDetails.Mobile_No)}
                />
              ) : null}

              {contactDetails.Mobile_No ? (
                <TouchableRow
                  onPress={() => {
                    const formatted = formatWhatsAppNumber(
                      String(contactDetails.Mobile_No),
                    );
                    if (formatted) {
                      Linking.openURL(`https://wa.me/${formatted}`);
                    }
                  }}
                  icon={
                    <ICONS.WhatsApp
                      style={styles.contactIconWhatsApp}
                      width={24}
                      height={24}
                      fill="#25D366"
                    />
                  }
                  text={String(contactDetails.Mobile_No)}
                />
              ) : null}

              {(contactDetails.Email ?? contactDetails.Email) ? (
                <TouchableRow
                  onPress={() => {
                    const email =
                      contactDetails.Email ?? contactDetails.Email ?? '';
                    Linking.openURL(`mailto:${email}`);
                  }}
                  icon={
                    <Image
                      source={IMAGES.Envelope}
                      style={styles.contactIcon}
                      resizeMode="contain"
                    />
                  }
                  text={String(
                    contactDetails.Email ?? contactDetails.Email,
                  )}
                />
              ) : null}
            </View>
          ) : (
            <Text style={styles.emptyText}>{t('No contact details available')}</Text>
          )}

          <View style={[styles.buttonContainer, styles.buttonContainerCenter]}>
            <Pressable
              style={[styles.buttonOuter, styles.buttonFullWidth]}
              onPress={onClose}>
              <View style={styles.gradientInner}>
                <LinearGradient
                  colors={THEME.BUTTON_GRADIENT_COLORS}
                  locations={[0, 0.5, 1]}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={[styles.buttonText, {color: COLOR.PRIMARY_BUTTON_TEXT_COLOR}]}>{t('Cancel')}</Text>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

interface TouchableRowProps {
  onPress: () => void;
  icon: React.ReactNode;
  text: string;
}

const TouchableRow: React.FC<TouchableRowProps> = ({onPress, icon, text}) => {
  return (
    <Pressable style={styles.contactRow} onPress={onPress}>
      {icon}
      <Text style={styles.contactText}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFF2F5',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    marginBottom: 10,
    marginTop: 15,
  },
  loadingContainer: {
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: wp('3.8%'),
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    marginBottom: 12,
    textAlign: 'center',
  },
  contactInfoContainer: {
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    columnGap: 10,
  },
  contactIcon: {
    width: 20,
    height: 20,
  },
  contactIconWhatsApp: {
    width: 24,
    height: 24,
    tintColor: '#25D366',
  },
  contactText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  buttonContainerCenter: {
    justifyContent: 'center',
  },
  buttonFullWidth: {
    flex: 1,
    maxWidth: '100%',
  },
  buttonOuter: {
    flex: 1,
    borderRadius: 100,
    borderColor: '#fff',
    borderWidth: 1.5,
    marginHorizontal: 5,
    padding: 4,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  gradientInner: {
    borderRadius: 100,
    overflow: 'hidden',
    minHeight: 44,
    width: '100%',
    paddingVertical: hp('1.15%'),
    paddingHorizontal: wp('5%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#fff',
  },
});

export default ContactUsModal;
