import React, {useState} from 'react';
import {Text, TouchableOpacity, View, StyleSheet} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {FONT_FAMILY} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';
import {useAppSettings} from '../../context/AppSettingContext';
import { useCartDuplicateCheckMutation } from '../../redux/service/CartDuplicateCheckService';
import RiyalPrice from './RiyalPrice';
import { formatNegativeValue } from '../../utils/utils';

interface PaymentDetailsCardProps {
  booking: any;
}

const PaymentDetailsCard: React.FC<PaymentDetailsCardProps> = ({booking}) => {
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const [showDetails, setShowDetails] = useState(false);


  return (
    <>
      <TouchableOpacity
        style={[
          styles.paymentCard,
          {
            marginBottom: showDetails ? hp('0%') : hp('3%'),
            borderRadius: !showDetails ? wp('3%') : 0,
          },
        ]}
        onPress={() => setShowDetails(!showDetails)}>
        <Text style={styles.paymentText}>{t('Amount to Pay')}</Text>
        <View style={styles.paymentRow}>
           <RiyalPrice amount={booking?.Patient_Due?.toFixed(2)} dynamicHeight={0.03} />
          <Text style={styles.chevron}>{showDetails ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      {showDetails && (
        <View style={styles.card}>
          <View>
            {/* {booking?.Booking_Type_Code === 'H' && (
              <View style={styles.row}>
                <Text style={styles.amountPaymentText}>
                  {t('Sample Collection Charges')}
                </Text>
                <Text style={styles.value}>
                  {Number(booking?.Sample_Collection_Charge)?.toFixed(2)}
                </Text>
              </View>
            )} */}

            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>{t('Sub Total')}</Text>
              <Text style={styles.value}>
                {Number(booking?.Sub_Total)?.toFixed(2)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>{t('Discount')}</Text>
              <Text style={styles.value}>
                {Number(booking?.Discount_Amount)?.toFixed(2)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>{t('Net Amount')}</Text>
              <Text style={styles.value}>
                {Number(booking?.Net_Amount)?.toFixed(2)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>{t('VAT Amount')}</Text>
              <Text style={styles.value}>
                {Number(booking?.VAT_Amount)?.toFixed(2)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>
                {t('Total Bill Amount')}
              </Text>
              <Text style={styles.value}>
                {Number(booking?.Total_Bill_Amount)?.toFixed(2)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>{t('Offer')}</Text>
              <Text style={styles.value}>
                {formatNegativeValue(booking?.Offer_Amount)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.amountPaymentText}>
                {t('Patient Amount')}
              </Text>
              <Text style={styles.value}>
                {Number(booking?.Patient_Due)?.toFixed(2)}
              </Text>
            </View>
            <View style={[styles.row, styles?.mt10 ]}>
              <Text style={styles.amountToPay}>{t('Amount to Pay')}</Text>
              <RiyalPrice dynamicHeight={0.03} amount={booking?.Patient_Due?.toFixed(2)} />
            </View>
          </View>
        </View>
      )}
    </>
  );
};

export default PaymentDetailsCard;

const styles = StyleSheet.create({
  paymentCard: {
    flex: 1,
    backgroundColor: '#eff2f5',
    padding: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopRightRadius: wp('3%'),
    borderTopLeftRadius: wp('3%'),
  },
  paymentText: {
    fontSize: wp('3.5%'),
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: 'bold',
    lineHeight: 24,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentAmount: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    marginRight: wp('2%'),
    color: '#000000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    lineHeight: 24,
  },
  chevron: {
    fontSize: 12,
    color: '#666',
    paddingLeft: 5,
  },
  card: {
    backgroundColor: 'white',
    padding: wp('4%'),
    marginBottom: hp('2.5%'),
    borderBottomRightRadius: wp('2%'),
    borderBottomLeftRadius: wp('2%'),
    borderColor: '#f0f0f0',
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 2,
  },
  amountPaymentText: {
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: 'regular',
    fontSize: 14,
    alignSelf: 'flex-end',
  },
  value: {
    color: '#3f4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: 'regular',
    fontSize: 14,
    alignSelf: 'flex-end',
  },
  amountToPay: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  amountFinal: {
    marginTop: 10,
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  mt10:{
    marginTop: 10,
  },
  currencyIconStyle: {
    width:13,
    height: 13,
  },
});
