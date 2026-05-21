import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
  TouchableWithoutFeedback,
  FlatList,
  Dimensions,
} from 'react-native';
import { useDiscountCouponListMutation } from '../../redux/service/DiscountCouponList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLOR, FONT_FAMILY } from '../../utils/Constants';
import {useTranslation} from 'react-i18next';
import NoDataComponent from './NoDataComponent';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import SpinnerIndicator from './SpinnerIndicator';

const {width,height} = Dimensions.get('window')
export default function CouponModal({}) {
     const {t, i18n} = useTranslation();
    const [discountCouponListAPIReq, {error: discountCouponError}] =
      useDiscountCouponListMutation();
  const [couponModalVisible, setCouponModalVisible] = useState(true);
  const [couponCode, setCouponCode] = useState(null);
  const [couponList, setCouponList] = useState([]);
   const [isLoading, setLoading] = useState(false);
 
    const getDiscountCoupons = async () => {
    const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
    let payload = {
      UserType: null,
      UserName: null,
      Type: null,
      Promo_Code: null,
      Firm_No: SelectedFirmNo,
      AppType: null,
      Language: 'en-US',
      MobileApp: null,
      ServiceType: null,
    };

    try {
      const result = await discountCouponListAPIReq(payload).unwrap();
        console.log(result,"result");
        
      setCouponList(result?.Message);
    } catch (err) {
      console.error('Failed to fetch organ list:', err);
      setCouponList([]);
    }
  };

  const handleCouponSelection = item => {
    setCouponCode(item);
    // setCouponModalVisible(false);
  };

  useEffect(()=>{getDiscountCoupons()},[])

      const fetchCoupon = useCallback(() => {
      setLoading(true);
      setTimeout(() => {
        getDiscountCoupons()
        setLoading(false);
      }, 1500);
    }, []);

        if (isLoading)
        return (
          <View style={styles.loadingContainer}>
            <SpinnerIndicator />
          </View>
        );
  return (

   <View style={styles.overlay}>

              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {t('Select coupon or discount points')}
                  </Text>
                  {/* <TouchableOpacity
                    onPress={() => setCouponModalVisible(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity> */}
                </View>
                <FlatList
                  data={couponList}
                 refreshing={isLoading}
                  onRefresh={fetchCoupon}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({item}) => (
                    <TouchableOpacity
                      style={styles.couponCard}
                      disabled
                      // onPress={() => {
                      //   handleCouponSelection(item);
                      // }}

                      >
                      <View style={styles.couponHeader}>
                        <Text style={styles.couponCode}>
                          {item?.Coupon_Code}
                        </Text>
                        <Text style={styles.couponAmount}>
                          {item?.Offer_Percentage}%
                        </Text>
                      </View>
                       <Text style={styles.couponDescription}>
                        {item.Validity_ToDate}
                      </Text>
                      <Text style={styles.couponDescription}>
                        {item.Coupon_Desc}
                      </Text>
                    </TouchableOpacity>
                  )}
                   ListEmptyComponent={() => (
                   <NoDataComponent/>
                  )}
                />
              </View>

      </View>
  );
}
 
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#fff",
    // justifyContent: 'center',
    // alignItems: 'center',
  },
    loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.4)',
      // justifyContent: 'center',
      // alignItems: 'center',
    },
    modalContent: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,

      width:width,
      // maxHeight: '80%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    modalTitle: {
        fontSize: wp('5%'),
        color: '#000000',
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
        fontWeight: '500',
        lineHeight: 20,
    },
    closeButton: {
      fontSize: 20,
      color: '#000000',
      fontWeight: 'medium',
    },
  
    couponCard: {
      backgroundColor: COLOR.PRIMARY_BUTTON_COLOR, // fallback solid color
      borderRadius: 10,
      padding: 12,
      marginVertical: 8,
      paddingHorizontal: 16,
    },
    couponHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    couponCode: {
    color: '#fff',
    fontWeight: '500',
    fontSize: wp('5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    },
    couponAmount: {
    color: '#fff',
    fontWeight: '500',
    fontSize: wp('5.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    },
    couponDescription: {
    color: '#fff',
    marginTop: 4,
    fontWeight: '400',
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    },
});
