import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ListRenderItem,
  Image,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {FONT_FAMILY} from '../../utils/Constants';

import {IMAGES} from '../../utils/SharedImages';
import {useTranslation} from 'react-i18next';
import {useAppSettings} from '../../context/AppSettingContext';
import RiyalPrice from './RiyalPrice';

interface ServiceItem {
  Service_Code: string;
  [key: string]: any; // include all other possible fields
}

type CartItem = {
  Service_Code: string;
  Service_Name: string;
  Service_Amount: number;
  Result: string;
};

interface ServiceDetailAccordionProps {
  bookingServices: ServiceItem[];
  renderItem: ListRenderItem<ServiceItem>;
}

export interface ServiceDetail {
  Aid_Price: number;
  Aid_VAT: number;
  Is_Editable_Service: boolean;
  Patient_Share: number;
  Patient_VAT: number;
  Price_Value: number;
  Primary_Share: number;
  Result: string;
  Service_Amount: number;
  Service_Code: string;
  Service_Discount: number;
  Service_Name: string;
  Std_Price: number;
  Suppress_Discount: boolean;
  T_Round_Off: number;
  Test_VAT: number;
  Test_Weight: number;
}

const ServiceDetailAccordion: React.FC<ServiceDetailAccordionProps> = ({
  bookingServices,
  //   renderItem,
}) => {
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const [showDetails, setShowDetails] = useState(false);

  const renderItem = ({item, index}: {item: CartItem, index: number}) => {
    console.log('item', item);
    return (
      <TouchableOpacity key={`${item?.Service_Name}_${index}`} activeOpacity={0.8} style={styles.testCard}>
        <View style={styles.testCardContent}>
          <View style={styles.iconContainer}>
            <Image
              source={IMAGES?.BookSummary}
              resizeMode="contain"
              style={{width: wp('6%'), height: wp('6%')}}
            />
          </View>
          <View style={styles.testInfo}>
              <View style={[
                  styles.packageHeader,
                ]}>
              {/* <Text style={styles.testName}>
             {item?.Suppress_Discount ? <Text style={{color: 'red',fontSize: wp('3%'),fontWeight: 'bold',paddingRight: wp('1%')}}>* </Text> : ''}{item?.Service_Name}
              </Text> */}
               <Text style={styles.testName}>
                    {item?.Service_Name}
              </Text>

              </View>
            {/* <Text style={styles.testName}>{t('Selected Test(s)')}</Text> */}
            <View style={styles.testMetaInfo}>
              <RiyalPrice
                iconColor='#333'
                textStyle={{color: '#333'}}
                amount={item?.Service_Amount?.toFixed(2)}
                dynamicHeight={0.024}
              />
              <View style={styles.divider} />
              <Text style={styles.resultTime}>
                {' '}
                {t('Result')} : {item?.Result || 'N/A'}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View>
      <TouchableOpacity
        style={[
          styles.paymentCard,
          {
            marginBottom: showDetails ? hp('0%') : hp('3%'),
            borderRadius: !showDetails ? wp('3%') : 0,
          },
        ]}
        onPress={() => setShowDetails(!showDetails)}>
        {/* <Text style={styles.testName}>{}</Text> */}
        <Text style={styles.paymentText}>{t('Selected Test(s)')}</Text>
        <Text style={styles.chevron}>{showDetails ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {showDetails && (
        <View style={styles.card}>
          <FlatList
            data={bookingServices}
            keyExtractor={item => item?.Service_Code}
            renderItem={renderItem}
            ListEmptyComponent={
              <Text style={styles.empty}>{t('No items in cart')}</Text>
            }
          />
        </View>
      )}
    </View>
  );
};

export default ServiceDetailAccordion;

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
  testInfo: {
    flex: 1,
  },packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testName: {
    fontSize: wp('4.2%'),
    fontWeight: '600',
    color: '#333',
    marginBottom: hp('0.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    width: 40,
  },
  paymentText: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 16,
    color: '#000000',
    fontWeight: 'medium',
  },
  chevron: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 16,
    color: '#000000',
    fontWeight: 'medium',
  },
  card: {
    backgroundColor: '#fff',
    padding: hp('2%'),
    borderRadius: wp('3%'),
    borderWidth: 1,
    borderColor: '#ddd',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    padding: hp('2%'),
  },
  testCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: hp('2%'),
    padding: wp('4%'),
    borderWidth: 1,
    borderColor: '#E4E6EF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    // elevation: 2,
  },
  testPrice: {
    fontSize: wp('3.5%'),
    color: '#444',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  divider: {
    width: 1,
    height: hp('2.5%'),
    backgroundColor: '#DDD',
    marginHorizontal: wp('2%'),
  },

  resultTime: {
    fontSize: wp('3.5%'),
    color: '#666',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconStyle: {
    width: 14,
    height: 14,
  },
});
