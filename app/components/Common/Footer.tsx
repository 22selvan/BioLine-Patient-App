import React from 'react';
import {StyleSheet, View, Text} from 'react-native';
import {FONT_FAMILY} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const Footer = () => {
  const {t, i18n} = useTranslation();
  return (
    <View style={styles.footer}>
      <Text style={styles.versionText}>{t('Version')} 1.15.1</Text>
      <Text style={styles.versionText}>{t('Powered by SUKRAA')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    // marginTop: 20,
    // marginBottom: 10,
    backgroundColor:'#fff'
  },
  versionText: {
    color: '#3F4254',
    fontSize: wp('2.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight: 20,
    fontWeight: '500',
  },
});

export default Footer;
