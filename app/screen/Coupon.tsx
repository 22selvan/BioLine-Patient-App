// import { View, Text, TouchableWithoutFeedback, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
// import React, { useEffect, useState } from 'react'
// import {useTranslation} from 'react-i18next';
// import { FONT_FAMILY } from '../utils/Constants';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useDiscountCouponListMutation } from '../redux/service/DiscountCouponList';

// const Coupon = () => {
//     const {t, i18n} = useTranslation();
//       const [discountCouponListAPIReq, {error: discountCouponError}] =
//         useDiscountCouponListMutation();
//       const [couponList, setCouponList] = useState([]);
//         const [couponCode, setCouponCode] = useState(null);
//      console.log(couponList,"couponList");
     
//     const handleCouponSelection = item => {
//     setCouponCode(item);
//     // setCouponModalVisible(false);
//   };
//         useEffect(() => {

//           getDiscountCoupons();

//         }, []);

//         const getDiscountCoupons = async () => {
//           const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
//           let payload = {
//             UserType: null,
//             UserName: null,
//             Type: null,
//             Promo_Code: null,
//             Firm_No: SelectedFirmNo,
//             AppType: null,
//             Language: 'en-US',
//             MobileApp: null,
//             ServiceType: null,
//           };
      
//           try {
//             const result = await discountCouponListAPIReq(payload).unwrap();
      
//             setCouponList(result?.Message);
//           } catch (err) {
//             console.error('Failed to fetch organ list:', err);
//             setCouponList([]);
//           }
//         };

//   return (
//     <View>

//     <View style={styles.modalOverlay}>
//         <TouchableWithoutFeedback onPress={() => {}}>
//         <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>
//                 {t('Select coupon or discount points..')}
//             </Text>
//             <TouchableOpacity 
//                 // onPress={() => setCouponModalVisible(false)}
//                 >
//                 <Text style={styles.closeButton}>✕</Text>
//             </TouchableOpacity>
//             </View>
//             <FlatList
//             data={couponList}
//             keyExtractor={(item, index) => index.toString()}
//             renderItem={({item}) => (
//                 <TouchableOpacity
//                 style={styles.couponCard}
//                 onPress={() => {
//                     handleCouponSelection(item);
//                 }}>
//                 <View style={styles.couponHeader}>
//                     <Text style={styles.couponCode}>
//                     {item?.Coupon_Code}
//                     </Text>
//                     <Text style={styles.couponAmount}>
//                     {item?.Offer_Percentage}%
//                     </Text>
//                 </View>
//                 <Text style={styles.couponDescription}>
//                     {item.Coupon_Desc}
//                 </Text>
//                 </TouchableOpacity>
//             )}
//             />
//         </View>
//         </TouchableWithoutFeedback>
//     </View>

//     </View>
//   )
// }

// export default Coupon;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     // padding: wp('6%'),
//   },
//     modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.4)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 16,
//     width: '90%',
//     maxHeight: '80%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   modalTitle: {
//     fontSize: 19,
//     color: '#000000',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//     fontWeight: 'medium',
//     lineHeight: 24,
//   },
//   closeButton: {
//     fontSize: 20,
//     color: '#000000',
//     fontWeight: 'medium',
//   },

//   couponCard: {
//     backgroundColor: '#500e89', // fallback solid color
//     borderRadius: 10,
//     padding: 12,
//     marginVertical: 8,
//     paddingHorizontal: 16,
//   },
//   couponHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   couponCode: {
//     color: '#fff',
//     fontWeight: 'medium',
//     fontSize: 24,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//   },
//   couponAmount: {
//     color: '#fff',
//     fontWeight: 'medium',
//     fontSize: 24,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//   },
//   couponDescription: {
//     color: '#fff',
//     marginTop: 4,
//     fontWeight: 'regular',
//     fontSize: 16,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },

// });


import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { FONT_FAMILY } from '../utils/Constants'
import Header from '../components/Common/Header'
import CouponModal from '../components/Common/CouponModal'
import { SafeAreaView } from 'react-native-safe-area-context'

const Coupon = () => {
  return (
     <SafeAreaView style={style.container}>
    <View style={style.flex}>
           <Header screenName="Coupon" />
           <View style={{flex:1,justifyContent:"center",alignItems:"center"}}>
             <CouponModal/>
           </View>
    </View>
    </SafeAreaView>
  )
}

export default Coupon

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
    flex: {flex: 1, backgroundColor: '#fff',},
})