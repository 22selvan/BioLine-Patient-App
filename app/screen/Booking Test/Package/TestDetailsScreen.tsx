// import React, {useCallback, useEffect, useState} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   StatusBar,
//   Image,
//   Alert,
// } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import {
//   useFocusEffect,
//   useNavigation,
//   useRoute,
// } from '@react-navigation/native';
// import {IMAGES} from '../../../utils/SharedImages';
// import {useServiceDetailsMutation} from '../../../redux/service/ServiceDetailsService';
// import {useTranslation} from 'react-i18next';
// import Header from '../../../components/Common/Header';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import {addToCart, getCart, removeFromCart} from '../../../utils/cartStorage';
// import {showToast} from '../../../utils/toastService';
// import {useAppSettings} from '../../../context/AppSettingContext';
// import {useCart} from '../../../context/CartContext';
// import {FONT_FAMILY, COLOR, THEME} from '../../../utils/Constants';
// import {
//   widthPercentageToDP as wp,
//   heightPercentageToDP as hp,
// } from 'react-native-responsive-screen';
// import { useCartDuplicateCheckMutation } from '../../../redux/service/CartDuplicateCheckService';
// import { useOrganMutation } from '../../../redux/service/OrganListService';
// import ErrorModal from '../../../components/Common/ErrorModal';
// import RiyalPrice from '../../../components/Common/RiyalPrice';
// import { Microscope } from 'lucide-react-native';

// const TestDetailsScreen = ({route}) => {
//   const {item} = route?.params;
//   const {t} = useTranslation();
//   const {settings} = useAppSettings();
//   console.log(settings, '====settinggs');
//   console.log(item, '====item');

//   const [serviceDetailsAPIReq, {data, error, isLoading}] =
//     useServiceDetailsMutation();
//   const [cartDuplicateCheck, { datas, isLoadings, errors }] = 
//   useCartDuplicateCheckMutation();
//   const [serviceDetails, setServiceDetails] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [cart, setCartItems] = useState<string[]>([]);
//   const [isDuplicate, setIsDuplicate] = useState(null);
//   const {addItem, cartItems} = useCart();
//   const navigation = useNavigation();
//   const [showErrorModal, setShowErrorModal] = useState(false);
//   const [errorMessage, setErrorMessage] = useState('');
//   const [aboutExpanded, setAboutExpanded] = useState(false);
//   const [expandedTestIndex, setExpandedTestIndex] = useState<number | null>(null);
//   const [organList, setOrganList] = useState([]);
//   const [organAPIReq] = useOrganMutation();


//    console.log(serviceDetails, 'serviceDetails==>');

//   useFocusEffect(
//     useCallback(() => {
//       const Duplicate = cartItems.some(
//         i => i.Service_Code === item.Service_Code,
//       );
//       setIsDuplicate(Duplicate);
//     }, [cartItems]),
//   );

//   console.log(isDuplicate, 'isDuplicate');

//   useEffect(() => {
//     let payloadObj = {
//       Service_Code: item?.Service_Code,
//     };
//     const fetchServiceDetails = async () => {
//       try {
//         const result = await serviceDetailsAPIReq(payloadObj).unwrap();
//         setServiceDetails(result?.Message?.[0]);
//         console.log(result?.Message?.[0], 'result?.Message==>');

//         setLoading(false);
//       } catch (err) {
//         console.error('Failed to fetch Service Details:', err);
//         setLoading(false);
//       }
//     };
//     fetchServiceDetails();
//   }, []);

//   useEffect(() => {
//     const fetchOrganList = async () => {
//       try {
//         const result = await organAPIReq({ ServiceType: 'T' }).unwrap();
//         setOrganList(result?.Message ?? []);
//       } catch (err) {
//         // ignore
//       }
//     };
//     fetchOrganList();
//   }, []);

//        const handleCheckDuplicates = async (item: any): Promise<{ isValid: boolean; message: string }> => {
//       try {
//         const payload = {
//           New_Service_Code: item.Service_Code,
//           Service_Reg_Data: cartItems.map(i => ({ Service_Code: i.Service_Code })),
//         };

//         const response = await cartDuplicateCheck(payload).unwrap();

//         const isValid = response.IsDuplicate;
//         const message = response.Message || (isValid ? "Item added successfully." : "Item is a duplicate.");

//         return { isValid, message };
//       } catch (err: any) {
//         const errorMessage = err?.data?.Message || "An error occurred while checking duplicates.";
//         console.error("Duplicate check error:", errorMessage);
//         return { isValid: false, message: errorMessage };
//       }
//     };

//   const handleAddToCart = async () => {
//     let allowAdd = true;

//     if (cartItems.length >= 1) {
//       const {isValid, message} = await handleCheckDuplicates(item);
//       if (isValid === "true") {
//           setErrorMessage(message[0]?.Message || 'This item already exists in the cart.');
//            setShowErrorModal(true);
//         allowAdd = false;
//       }else{
//         allowAdd = true;
//       }
//     }

//         if (allowAdd && item.Amount > 0) {
//           addItem(item);
//           await addToCart(item);

//           const updatedCart = await getCart();
//           setCartItems(updatedCart.map((i: any) => i.Service_Code));
//         } else {
//           if (item.Amount <= 0) {
//            setErrorMessage('Amount must be greater than 0.');
//            setShowErrorModal(true);

//           }
//         }

//   };



//   const afterFoodArray = serviceDetails?.After_Food
//     ? serviceDetails.After_Food.split(',').map(item =>
//         item.replace(/^\*?\s*/, '').trim(),
//       )
//     : [];
//   const beforeFoodArray = serviceDetails?.Before_Food
//     ? serviceDetails.Before_Food.split(',').map(item =>
//         item.replace(/^\*?\s*/, '').trim(),
//       )
//     : [];
//   const sampleRequired = serviceDetails?.Specimen_Desc
//     ? serviceDetails.Specimen_Desc.split(',').map(item =>
//         item.replace(/^\*?\s*/, '').trim(),
//       )
//     : [];

//   const isPackage = item?.Service_Code?.charAt(0) === 'P';
//   const isP =
//     item?.Service_Type === 'P' ||
//     (item?.Tests_Count != null ||
//       (item?.Prof_image != null && String(item.Prof_image).trim() !== ''));
//   const organ =
//     !isP && organList?.find((o) => o?.Org_Code === item?.Organ_Code);


//   function getTestsIncluded(): string[] {
//      return [...afterFoodArray, ...beforeFoodArray];
//   }

//   console.log(getTestsIncluded(), 'getTestsIncluded==>');


// console.log(wp('3.5%'), 'widths');

//   return (
//     <SafeAreaView style={styles.container}>
//       <Header
//         screenName={isPackage ? t('Package Details') : t('Test Details')}
//       />

//       <ScrollView
//         style={styles.scrollView}
//         showsVerticalScrollIndicator={false}>
//         {/* Service_Type === 'P' → Package design; otherwise → Test card (reference) */}
//         {item?.Service_Type === 'P' ? (
//           <>
//             <View style={styles.packageCard}>
//               <Image
//                 source={IMAGES.Doctors}
//                 style={styles.packageImage}
//               />
//               <View style={{ flex: 1, height:'100%', width: '100%', justifyContent:'center'}}>
//                 <Text style={styles.packageTitle}>
//                   {serviceDetails?.Service_Name}
//                 </Text>

//                 <View style={styles.packageSubRow}>
//                   <Text style={styles.packageSubText}>
//                     Samples Included
//                   </Text>

//                   <View style={styles.testCountBadge}>
//                     <Microscope size={wp('3.3')} color="#00071A" />
//                     <Text style={styles.testCountText}>
//                       {getTestsIncluded()?.length ?? 0}
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//             </View>
//             {/* Instruction Card - for Package */}
//             <View style={styles.instructionCard}>
//           <Text style={styles.instructionTitle}>Instructions</Text>

//           {serviceDetails?.Service_Fasting_Required !== 'Y' && (
//             <>
//               <Text style={styles.fastingHeading}>Fasting 🚫</Text>
//               <Text style={styles.fastingText}>
//                 Do not eat or drink anything except water for 8–12 hours before the test.
//               </Text>
//             </>
//           )}

//           <Text style={styles.knowTitle}>Know your Test</Text>

//           <Text
//             numberOfLines={aboutExpanded ? undefined : 3}
//             style={styles.knowDescription}
//           >
//             {serviceDetails?.About_Service}
//           </Text>

//           <TouchableOpacity onPress={() => setAboutExpanded(!aboutExpanded)}>
//             <Text style={styles.moreLink}>
//               {aboutExpanded ? 'Hide' : 'More'}
//             </Text>
//           </TouchableOpacity>
        
//         <Text style={styles.sectionMainTitle}>
//           Test Included {getTestsIncluded()?.length}
//         </Text>

//         {getTestsIncluded()?.map((test, index) => (
//           <TouchableOpacity
//             key={index}
//             style={styles.accordionItem}
//             // onPress={() =>
//             //   setExpandedIndex(expandedIndex === index ? null : index)
//             // }
//           >
//             <View style={styles.accordionHeader}>
//               <Text style={styles.accordionTitle}>{t(test)}</Text>
//               <Text style={styles.accordionIcon}>
//                 {/* {expandedIndex === index ? '−' : '+'} */}
//               </Text>
//             </View>

//             {/* {expandedIndex === index && (
//               <Text style={styles.accordionContent}>
//                 Detailed description about this test goes here.
//               </Text>
//             )} */}
//           </TouchableOpacity>
//         ))}
//             </View>
//           </>
//         ) : (
//           /* Service_Type !== 'P' → Test card (reference design with isP / organ image) */
//           <View style={styles.testCard}>
//             <View style={styles.testCardContent}>
//               <View
//                 style={[
//                   styles.cardLeftBlock,
//                   !isP && styles.cardLeftBlockCircle,
//                 ]}>
//                 {isP ? (
//                   <Image
//                     source={
//                       item?.Prof_image && String(item.Prof_image).trim()
//                         ? { uri: String(item.Prof_image).trim() }
//                         : IMAGES.Logo
//                     }
//                     resizeMode="cover"
//                     style={styles.cardImage}
//                   />
//                 ) : (
//                   <Image
//                     source={
//                       organ?.Image_Path && String(organ.Image_Path).trim()
//                         ? { uri: String(organ.Image_Path).trim() }
//                         : IMAGES.Logo
//                     }
//                     resizeMode="cover"
//                     style={[styles.cardImage, styles.cardImageCircle]}
//                   />
//                 )}
//               </View>
//               <View style={styles.testInfo}>
//                 <View style={[styles.packageHeader]}>
//                   <Text style={styles.testName}>
//                     {t(serviceDetails?.Service_Name)}
//                   </Text>
//                 </View>
//                 <View style={styles.testMetaInfo}>
//                   <RiyalPrice amount={(item?.Amount ?? 0).toFixed(2)} />
//                   <View style={styles.divider} />
//                   <Text style={styles.resultTime}>
//                     {t('Result')}: {serviceDetails?.Result}
//                   </Text>
//                 </View>
//               </View>
//             </View>
//           </View>
//         )}
//         <View style={{ height: 120 }} />
//          {/* <View style={styles.sectionInstruction}>
//           <Image source={IMAGES.Manual} style={styles.sectionIcon} />
//           <Text style={styles.sectionTitle}>{t('Instructions')}</Text>
//          </View> */}

//         {/* Fasting (Instructions) */}
//         {/* {serviceDetails?.Service_Fasting_Required === 'Y' && (
//           <View style={styles.section}>
//             <View style={[styles.packageHeader, styles.sectionTitleRow]}>
//               <Image source={IMAGES.Manual} style={styles.sectionIcon} />
//               <Text style={[styles.sectionTitle,{fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,fontSize: wp('4.0%')}]}>{t('Fasting')}</Text>
//             </View>
//             <View style={styles.fastingContainer}>
//               <View style={styles.fastingItem}>
//                 <ICONS.FoodCrossIcon width={60} height={70} />
//                 <Image
//                   source={IMAGES.Food2}
//                   style={styles.fastingIcon}
//                   resizeMode="contain"
//                 />
//                 <Text style={[styles.testItemText,{fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,fontSize: wp('3.0%')}]}>{t('Food')}</Text>
//               </View>
//               <View style={styles.fastingItem}>
//                 <ICONS.TeaCrossIcon width={60} height={70} />
//                 <Image
//                   source={IMAGES.Food1}
//                   style={styles.fastingIcon}
//                   resizeMode="contain"
//                 />
//                 <Text style={[styles.testItemText,{fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,fontSize: wp('3.0%')}]} >{t('Beverages')}</Text>
//               </View>
//               <View style={styles.fastingItem}>
//                 <ICONS.WaterTicIcon width={60} height={70} />
//                 <Image
//                   source={IMAGES.Water2}
//                   style={styles.fastingIcon}
//                   resizeMode="contain"
//                 />
//                 <Text style={[styles.testItemText,{fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,fontSize: wp('3.0%')}]} >{t('Water')}</Text>  
//               </View>
//             </View>
//           </View>
//         )} */}

//                 {/* About this test (Know your Test) */}
//        {/* <View style={styles.section}>
//           <View style={[styles.packageHeader, styles.sectionTitleRow]}>
//             <Image source={IMAGES.KnowMore} style={styles.sectionIcon} />
//             <Text style={[styles.sectionTitle,{fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,fontSize: wp('4.5%')}]}>
//               {isPackage ? t('About this package') : t('About this test')}
//               {isPackage ? t('Know your package') : t('Know Your test')}
//             </Text>
//           </View>
//           <Text
//             numberOfLines={aboutExpanded ? undefined : 3}
//             style={[
//               styles.description,
//               {fontFamily: FONT_FAMILY.fontFamilyWixRegular},
//             ]}>
//             {t(serviceDetails?.About_Service)}
//           </Text>
//           <TouchableOpacity
//             onPress={() => setAboutExpanded(!aboutExpanded)}
//             style={styles.moreLinkContainer}>
//             <Text style={styles.moreLink}>
//               {aboutExpanded ? t('Hide') : t('More')}
//             </Text>
//           </TouchableOpacity>
//         </View> */}
        

//         {/* Test Includes (Test Included) */}
//         {/* {serviceDetails?.Test_Includes === 'Y' && (
//           <View style={styles.section}>
//             <View style={[styles.packageHeader, styles.testIncludedHeader]}>
//               <Text style={[styles.sectionTitle, {fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium, fontSize: wp('4.5%')}]}>
//                 {t('Test Included')}
//               </Text>
//               <View style={styles.testCountBadge}>
//                 <Image source={IMAGES.TestTubeTest} style={styles.testCountBadgeIcon} resizeMode="contain" />
//                 <Text style={styles.testCountBadgeText}>{getTestsIncluded().length}</Text>
//               </View>
//             </View>
//             serviceDetails?.Before_Food && (
//               <>
//                 <View style={[styles.packageHeader]}>
//                   <Text style={styles.subSectionTitle}>{t('Before food')}</Text>
//                 </View>
//                 <View style={styles.testList}>
//                   {beforeFoodArray.map((test, index) => (
//                     <View key={index} style={styles.testItem}>
//                       <Text style={styles.bulletPoint}>•</Text>
//                       <Image
//                         source={IMAGES.TestTubeTest}
//                         style={styles.testItemIcon}
//                         resizeMode="contain"
//                       />
//                       <Text style={styles.testItemText}>{t(test)}</Text>
//                     </View>
//                   ))}
//                 </View>
//               </>
//             )} 
//             {

//                 <>

//                 <View style={[styles.testList,{columnGap: 12,marginTop: 12}]}>
//                   {getTestsIncluded().map((test, index) => (
//                     <View key={index} style={styles.testItem}>
//                                        <Image
//                         source={IMAGES.TestTubeTest}
//                         style={styles.testItemIcon}
//                         resizeMode="contain"
//                       />
//                       <Text style={styles.testItemText}>{t(test)}</Text>
//                     </View>
//                   ))}
//                 </View>
//               </>
             
//             }
            
//             {serviceDetails?.After_Food && (
//               <>
//                 <View style={[styles.packageHeader]}>
//                   <Text style={styles.subSectionTitle}>{t('After food')}</Text>
//                 </View>
//                 <View style={styles.testList}>
//                   {afterFoodArray.map((test, index) => (
//                     <View key={index} style={styles.testItem}>
//                       <Text style={styles.bulletPoint}>•</Text>
//                       <Image
//                         source={IMAGES.TestTubeTest}
//                         style={styles.testItemIcon}
//                         resizeMode="contain"
//                       />
//                       <Text style={styles.testItemText}>{t(test)}</Text>
//                     </View>
//                   ))}
//                 </View>
//               </>
//             )} 
//           </View>
//         )} */}

//         {/* Sample Required */}
//         {/* {serviceDetails?.Specimen_Desc && (
//           <View style={styles.section}>
//             <View style={[styles.packageHeader]}>
//               <Text style={styles.sectionTitle}>
//                 {t('Test Included')} {sampleRequired?.length}
//               </Text>
//             </View>
//             <View style={styles.testList}>
//               {sampleRequired.map((sample, index) => (
//                 <View key={index} style={styles.testItem}>
//                   <Text style={styles.bulletPoint}>•</Text>
//                   <Text style={styles.testItemText}>{sample}</Text>
//                   <Image
//                     source={IMAGES.TestTubeTest}
//                     style={styles.testItemIcon}
//                     resizeMode="contain"
//                   />
//                   <Text style={styles.testItemText}>{sample}</Text>
//                 </View>
//               ))}
//             </View>
//           </View>
//         )} */}

//         {/* <View style={styles.buttonSpacing} /> */}
//       </ScrollView>

//       {/* Add to Lab Button */}
//       <View style={styles.buttonContainer}>
//         <LinearGradient
//           colors={THEME.BUTTON_GRADIENT_COLORS}
//           start={{x: 0, y: 0}}
//           end={{x: 1, y: 0}}
//           style={[
//             styles.gradientButton,
//             isDuplicate && {opacity: 0.5}, // optional visual cue for disabled state
//           ]}>
//           <TouchableOpacity
//             style={styles.button}
//             onPress={handleAddToCart}
//             disabled={isDuplicate} // disables touch
//           >
//             <Text style={[styles.buttonText, isDuplicate && {color: 'black'}]}>
//               {isDuplicate ? t('Already Added') : t('Add to Cart')}
//             </Text>
//           </TouchableOpacity>
//         </LinearGradient>
//       </View>
//       <ErrorModal
//         visible={showErrorModal}
//         message={errorMessage}
//         onClose={() => setShowErrorModal(false)}
//       />
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#ffffff',
//     paddingHorizontal: wp('2%'),
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: 'white',
//   },
//   headerLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   backButton: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: wp('4.5%'),
//     fontWeight: 600,
//     marginLeft: 8,
//   },
//   cartContainer: {
//     position: 'relative',
//     width: 40,
//     height: 40,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#F0F0F0',
//     borderRadius: 20,
//   },
//   badge: {
//     position: 'absolute',
//     top: -2,
//     right: -2,
//     backgroundColor: '#3949AB',
//     width: 18,
//     height: 18,
//     borderRadius: 9,
//     alignItems: 'center',
//     justifyContent: 'center',
//     zIndex: 1,
//   },
//   badgeText: {
//     color: 'white',
//     fontSize: wp('3%'),
//     fontWeight: 'bold',
//   },
//   scrollView: {
//     flex: 1,
//   },
//   testCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     margin: 16,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: '#E4E6EF',
//   },
//   testCardContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   cardLeftBlock: {
//     width: wp('20%'),
//     height: wp('20%'),
//     marginRight: wp('4%'),
//     borderRadius: 8,
//     overflow: 'hidden',
//   },
//   cardLeftBlockCircle: {
//     borderRadius: 999,
//     backgroundColor: '#fff',
//     borderWidth: 2,
//     borderColor: COLOR.PRIMARY_BUTTON_COLOR,
//   },
//   cardImage: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 8,
//   },
//   cardImageCircle: {
//     borderRadius: 999,
//   },
//   iconContainer: {
//     width: 70,
//     height: 70,
//     borderRadius: 30,
//     backgroundColor: 'rgba(255, 159, 67, 0.1)',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 16,
//   },
//   testInfo: {
//     flex: 1,
//   },
//   packageHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   testName: {
//     fontSize: wp('4.5%'),
//     fontWeight: 'medium',
//     marginBottom: 8,
//     color: '#00071A',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//   },
//   testMetaInfo: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   testPrice: {
//     fontSize: wp('4%'),
//     color: '#3F4254',
//     fontWeight: 'regular',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },
//   divider: {
//     width: 1,
//     height: 16,
//     backgroundColor: '#00071A',
//     marginHorizontal: 8,
//   },
//   resultTime: {
//     fontSize: wp('4%'),
//     color: '#3F4254',
//     fontWeight: 'regular',
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//   },
//   sectionInstruction: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'flex-start',
//     columnGap: 12,
//     marginBottom: 16,
//     marginHorizontal: wp('5%'),
//   },
//   section: {
//     marginHorizontal: 16,
//     marginBottom: 16,
//   },
//   sectionTitleRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'flex-start',
//   },
//   sectionIcon: {
//     width: 24,
//     height: 24,
//     marginRight: 8,
//   },
//   fastingIcon: {
//     width: 35,
//     height: 35,
//   },
//   fastingTitle: {
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//     fontSize: wp('4.0%'),
//   },
//   fastingIconRight: {
//     width: 24,
//     height: 24,
//   },
//   fastingDescription: {
//     fontSize: wp('3.5%'),
//     lineHeight: 22,
//     color: '#3F4254',
//     marginTop: 8,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },
//   testIncludedHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   testCountBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#F0F0F0',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 999,
//     columnGap: 6,
//   },
//   testCountBadgeIcon: {
//     width: 14,
//     height: 14,
//   },
//   testCountBadgeText: {
//     fontSize: wp('3.5%'),
//     color: '#3F4254',
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//   },
//   testIncludedList: {
//     rowGap: 12,
//   },
//   testIncludedCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#E4E6EF',
//     borderRadius: 12,
//     padding: 14,
//     columnGap: 12,
//   },
//   testIncludedCardIcon: {
//     width: 20,
//     height: 20,
//   },
//   testIncludedCardText: {
//     flex: 1,
//     fontSize: wp('3.5%'),
//     color: '#00071A',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//     lineHeight: 22,
//   },
//   testIncludedChevron: {
//     width: 16,
//     height: 16,
//   },
//   testItemIcon: {
//     width: 16,
//     height: 16,
//   },
//   moreLinkContainer: {
//     marginTop: 4,
//   },
//   moreLink: {
//     color: '#2B60FF',
//     fontSize: wp('3.5%'),
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//     fontWeight: '500',
//     letterSpacing: 0
//   },
//   sectionTitle: {
//     // backgroundColor: 'blue',
//     fontSize: wp('4.5%'),
//     fontWeight: '600',
//     marginBottom: 3,
//     color: '#00071A',
//     lineHeight: 24,
//     letterSpacing: 0.5,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
//   },
//   sectionTitleincludes: {
//     // backgroundColor: 'red',
//     fontSize: wp('3.5%'),
//     fontWeight: 'regular',
//     color: '#3F4254',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },
//   description: {
//     fontSize: wp('3.5%'),
//     lineHeight: 28,
//     color: '#3F4254',
//     fontWeight: 'regular',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//   },
//   fastingContainer: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     marginTop: 12,
//     columnGap: 18,
//   },
//   fastingItem: {
//     alignItems: 'center',
//   },
//   subSectionTitle: {
//     fontSize: wp('4%'),
//     marginTop: 4,
//     marginBottom: 8,
//     color: '#00071A',
//     lineHeight: 24,
//     fontWeight: '500',
//     letterSpacing: 0.5,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
//   },
//   testList: {
//     marginLeft: 8,
//   },
//   testItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginLeft: 8,
//     columnGap: 12,
//   },
//   bulletPoint: {
//     fontSize: wp('5%'),
//     // marginRight: 8,
//     color: '#3F4254',
//   },
//   testItemText: {
//     fontSize: wp('3.5%'),
//     color: '#3F4254',
//     fontWeight: 'regular',
//     lineHeight: 22,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//   },
//   buttonContainer: {
//     padding: 16,
//     backgroundColor: 'white',
//   },
//   gradientButton: {
//     borderRadius: 25,
//   },
//   button: {
//     paddingVertical: 14,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   buttonText: {
//     color: 'white',
//     fontSize: wp('4%'),
//     fontWeight: 'bold',
//   },
//   buttonSpacing: {
//     height: 80,
//   },

//   packageCard: {
//     width: wp('95%'),
//     alignSelf: 'center',
//     height: wp('25%'),
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     borderColor: '#E4E6EF',
//     borderWidth: 1,
//     margin: 16,
//     padding: 14,
//     borderRadius: 14,
//     alignItems: 'center',
//   },

//   packageImage: {
//     width: wp('22.3%'),
//     height: wp('20%'),
//     borderRadius: 10,
//     marginRight: 10,
//   },

//   packageTitle: {
//     fontSize: wp('4.7%'),
//     fontWeight: '600',
//     color: '#00071A',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
//     letterSpacing: 0
//   },

//   packageSubRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 6,
//   },

//   packageSubText: {
//     fontSize: wp('3.5%'),
//     color: '#3F4254',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//     fontWeight: '400',
//     letterSpacing: 0,
//     textAlign: 'center'
//   },

//   testCountBadge: {
//     backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
//     borderRadius: 10,
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     marginLeft: 8,
//     flexDirection: 'row',
//     justifyContent:'space-evenly',
//     alignSelf:'center',
//     width: wp('13%'),
//   },

//   testCountText: {
//     fontSize: wp('3%'),
//     fontWeight: '400',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//     letterSpacing: 0
//   },

//   instructionCard: {
//     width: wp('95%'),
//     alignSelf:'center',
//     backgroundColor: '#FFFFFF',
//     borderColor: '#E4E6EF',
//     borderWidth:1,
//     marginHorizontal: 16,
//     padding: 16,
//     borderRadius: 14,
//     marginBottom: 16,
//   },

//   instructionTitle: {
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
//     letterSpacing: 0.5,
//     fontSize: wp('4%'),
//     fontWeight: '600',
//     marginBottom: 10,
//     color:'#00071A'
//   },

//   fastingHeading: {
//     fontSize: wp('3.5%'),
//     fontWeight: '500',
//     marginTop: 6,
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//     letterSpacing: 0,
//     color: '#00071A'
//   },

//   fastingText: {
//     fontSize: wp('3.5%'),
//     color: '#3F4254',
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//     fontWeight: '400',
//     letterSpacing: 0,
//     marginTop: 4,
//   },

//   knowTitle: {
//     fontSize: wp('3.5%'),
//     color: '#00071A',
//     fontWeight: '500',
//     marginTop: 12,
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//     letterSpacing: 0,
//   },

//   knowDescription: {
//     fontSize: wp('3.5%'),
//     color: '#3F4254',
//     marginTop: 4,
//     fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
//     fontWeight: '400',
//     letterSpacing: 0,
//   },
//   sectionMainTitle: {
//     fontSize: wp('3.5%'),
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
//     fontWeight: '500',
//     color: '#00071A',
//     letterSpacing: 0,
//     marginVertical: 12,
//   },

//   accordionItem: {
//     backgroundColor: '#F9FAFB',
//     borderRadius: 12,
//     padding: 14,
//     // marginHorizontal: 16,
//     marginBottom: 10,
//   },

//   accordionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },

//   accordionTitle: {
//     fontSize: wp('3.5%'),
//     fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
//     fontWeight: '500',
//     color: '#00071A',
//     letterSpacing: -0.5,
//   },

//   accordionIcon: {
//     fontSize: 18,
//     fontWeight: '600',
//   },

//   accordionContent: {
//     fontSize: 13,
//     color: '#6B7280',
//     marginTop: 8,
//   },


// });

// export default TestDetailsScreen;

import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  Alert,
  I18nManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {IMAGES} from '../../../utils/SharedImages';
import {useServiceDetailsMutation} from '../../../redux/service/ServiceDetailsService';
import {useTranslation} from 'react-i18next';
import Header from '../../../components/Common/Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {addToCart, getCart, removeFromCart} from '../../../utils/cartStorage';
import {showToast} from '../../../utils/toastService';
import {useAppSettings} from '../../../context/AppSettingContext';
import {useCart} from '../../../context/CartContext';
import {FONT_FAMILY, COLOR, THEME} from '../../../utils/Constants';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useCartDuplicateCheckMutation } from '../../../redux/service/CartDuplicateCheckService';
import { useOrganMutation } from '../../../redux/service/OrganListService';
import ErrorModal from '../../../components/Common/ErrorModal';
import RiyalPrice from '../../../components/Common/RiyalPrice';
import { Microscope } from 'lucide-react-native';

const TestDetailsScreen = ({route}) => {
  const {item} = route?.params;
  const {t} = useTranslation();
  const {settings} = useAppSettings();
  console.log(settings, '====settinggs');
  console.log(item, '====item');

  const [serviceDetailsAPIReq, {data, error, isLoading}] =
    useServiceDetailsMutation();
  const [cartDuplicateCheck, { datas, isLoadings, errors }] = 
  useCartDuplicateCheckMutation();
  const [serviceDetails, setServiceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCartItems] = useState<string[]>([]);
  const [isDuplicate, setIsDuplicate] = useState(null);
  const {addItem, cartItems} = useCart();
  const navigation = useNavigation();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [expandedTestIndex, setExpandedTestIndex] = useState<number | null>(null);
  const [organList, setOrganList] = useState([]);
  const [organAPIReq] = useOrganMutation();


   console.log(serviceDetails, 'serviceDetails==>');

  useFocusEffect(
    useCallback(() => {
      const Duplicate = cartItems.some(
        i => i.Service_Code === item.Service_Code,
      );
      setIsDuplicate(Duplicate);
    }, [cartItems]),
  );

  console.log(isDuplicate, 'isDuplicate');

  useEffect(() => {
    let payloadObj = {
      Service_Code: item?.Service_Code,
    };
    const fetchServiceDetails = async () => {
      try {
        const result = await serviceDetailsAPIReq(payloadObj).unwrap();
        setServiceDetails(result?.Message?.[0]);
        console.log(result?.Message?.[0], 'result?.Message==>');

        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Service Details:', err);
        setLoading(false);
      }
    };
    fetchServiceDetails();
  }, []);

  useEffect(() => {
    const fetchOrganList = async () => {
      try {
        const result = await organAPIReq({ ServiceType: 'T' }).unwrap();
        setOrganList(result?.Message ?? []);
      } catch (err) {
        // ignore
      }
    };
    fetchOrganList();
  }, []);

       const handleCheckDuplicates = async (item: any): Promise<{ isValid: boolean; message: string }> => {
      try {
        const payload = {
          New_Service_Code: item.Service_Code,
          Service_Reg_Data: cartItems.map(i => ({ Service_Code: i.Service_Code })),
        };

        const response = await cartDuplicateCheck(payload).unwrap();

        const isValid = response.IsDuplicate;
        const message = response.Message || (isValid ? "Item added successfully." : "Item is a duplicate.");

        return { isValid, message };
      } catch (err: any) {
        const errorMessage = err?.data?.Message || "An error occurred while checking duplicates.";
        console.error("Duplicate check error:", errorMessage);
        return { isValid: false, message: errorMessage };
      }
    };

  const handleAddToCart = async () => {
    let allowAdd = true;

    if (cartItems.length >= 1) {
      const {isValid, message} = await handleCheckDuplicates(item);
      if (isValid === "true") {
          setErrorMessage(message[0]?.Message || 'This item already exists in the cart.');
           setShowErrorModal(true);
        allowAdd = false;
      }else{
        allowAdd = true;
      }
    }

        if (allowAdd && item.Amount > 0) {
          addItem(item);
          await addToCart(item);

          const updatedCart = await getCart();
          setCartItems(updatedCart.map((i: any) => i.Service_Code));
        } else {
          if (item.Amount <= 0) {
           setErrorMessage('Amount must be greater than 0.');
           setShowErrorModal(true);

          }
        }

  };



  const afterFoodArray = serviceDetails?.After_Food
    ? serviceDetails.After_Food.split(',').map(item =>
        item.replace(/^\*?\s*/, '').trim(),
      )
    : [];
  const beforeFoodArray = serviceDetails?.Before_Food
    ? serviceDetails.Before_Food.split(',').map(item =>
        item.replace(/^\*?\s*/, '').trim(),
      )
    : [];
  const sampleRequired = serviceDetails?.Specimen_Desc
    ? serviceDetails.Specimen_Desc.split(',').map(item =>
        item.replace(/^\*?\s*/, '').trim(),
      )
    : [];

  const isPackage = item?.Service_Code?.charAt(0) === 'P';
  const isP =
    item?.Service_Type === 'P' ||
    (item?.Tests_Count != null ||
      (item?.Prof_image != null && String(item.Prof_image).trim() !== ''));
  const organ =
    !isP && organList?.find((o) => o?.Org_Code === item?.Organ_Code);


  function getTestsIncluded(): string[] {
     return [...afterFoodArray, ...beforeFoodArray];
  }

  console.log(getTestsIncluded(), 'getTestsIncluded==>');



  return (
    <SafeAreaView style={styles.container}>
      <Header
        screenName={isPackage ? t('Package Details') : t('Test Details')}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}>
        {/* Test Card */}
        <View style={styles.testCard}>
          <View style={styles.testCardContent}>
            <View
              style={[
                styles.cardLeftBlock,
                !isP && styles.cardLeftBlockCircle,
              ]}>
              {isP ? (
                <Image
                  source={
                    item?.Prof_image && String(item.Prof_image).trim()
                      ? { uri: String(item.Prof_image).trim() }
                      : IMAGES.Doctors
                  }
                  resizeMode="cover"
                  style={styles.cardImage}
                />
              ) : (
                <Image
                  source={
                    organ?.Image_Path && String(organ.Image_Path).trim()
                      ? { uri: String(organ.Image_Path).trim() }
                      : IMAGES.Doctors
                  }
                  resizeMode="contain"
                  style={[styles.testcardImage, styles.cardImageCircle]}
                />
              )}
            </View>
            <View style={styles.testInfo}>
                <Text style={styles.packageTitle}>
                  {item?.Suppress_Discount ? (
                    <Text style={styles.suppressDiscountStar}>* </Text>
                  ) : null}
                  {item?.Service_Name}
                </Text>

                <View style={styles.packageSubRow}>
   
                  <RiyalPrice
                    textStyle={styles.packageSubTextprice}
                     amount={(item?.Amount ?? 0).toFixed(2)}
                    //amount={'1000000.00'}
                    disableAutoFit={true}
                    truncate={false}
                  />
      
                  <Text style={styles.packageSubText}>
                   { `${t('Samples Included')}`}
                  </Text>

                  <View style={styles.testCountBadge}>
                    <Microscope size={wp('3.3')} color="#00071A" />
                    <Text style={styles.testCountText}>
                      {serviceDetails?.Tests_Count?? 1}
                    </Text>
                  </View>
                 </View>
              </View>
            {/* <View style={styles.testInfo}>
              <View style={[styles.packageHeader]}>
                <Text style={styles.testName}>
                  {t(serviceDetails?.Service_Name)}
                </Text>
              </View>
              <View style={styles.testMetaInfo}>
                <RiyalPrice amount={(item?.Amount ?? 0).toFixed(2)} />
                <View style={styles.divider} />
                <Text style={styles.resultTime}>
                  {t('Result')}: {serviceDetails?.Result}
                </Text>
              </View>
            </View> */}
          </View>
        </View>

       


                  {/* Know your Test - only when About_Service has value; show description + More/Hide */}
        {serviceDetails?.About_Service?.trim() ? (
          <View style={styles.section}>
            <View style={[styles.packageHeader, styles.sectionTitleRow]}>
              {/* <Image source={IMAGES.KnowMore} style={styles.sectionIcon} /> */}
              <Text style={[styles.sectionTitle, {fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium, fontSize: wp('3.5%')}]}>
                {isPackage ? t('Know Your Package') : t('Know Your Test')}
              </Text>
            </View>
            <Text
              numberOfLines={aboutExpanded ? undefined : 3}
              style={[styles.description, {fontFamily: FONT_FAMILY.fontFamilyWixRegular}]}>
              {t(serviceDetails?.About_Service)}
            </Text>
            <TouchableOpacity
              onPress={() => setAboutExpanded(!aboutExpanded)}
              style={styles.moreLinkContainer}>
              <Text style={styles.moreLink}>
                {aboutExpanded ? t('View Less') : t('View More')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}


        {/* Fasting (Instructions) - single description + icon like design */}
        {serviceDetails?.Service_Fasting_Required === 'Y' && (
          <>
          
        <View style={styles.section}>
          <View style={[styles.packageHeader, styles.sectionTitleRow]}>
              {/* <Image source={IMAGES.Manual} style={styles.sectionIcon} /> */}
              <Text style={[styles.sectionTitle, {fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium, fontSize: wp('3.5%')}]}>{t('Instructions')}</Text>
            </View>
         </View>
          <View style={styles.section}>
            <View style={[styles.packageHeader, styles.sectionTitleRow]}>
              <Text style={[styles.sectionTitle, styles.fastingTitle,{fontSize: wp('3.5%')}]}>{t('Fasting')}</Text>
              <Image source={IMAGES.Food2} style={styles.fastingIconRight} resizeMode="contain" />
            </View>
            <Text style={styles.fastingDescription}>
              {t('Do not eat or drink anything except water for 8-12 hours before the test.')}
            </Text>
          </View>
          </>
        )}

       
        

        {/* Test Included - badge + card list with expandable items */}
        {serviceDetails?.Test_Includes === 'Y' && serviceDetails?.Service_Detail?.length > 0 && (
          <View style={styles.section}>
            <View style={[styles.packageHeader, styles.testIncludedHeader]}>
              <Text
                style={[
                  styles.sectionTitle,
                  {fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium, fontSize: wp('3.5%')},
                ]}>
                {t('Test Included')}
              </Text>
              <View style={styles.testCountBadge}>
                <Image
                  source={IMAGES.TestTubeTest}
                  style={styles.testCountBadgeIcon}
                  resizeMode="contain"
                />
                <Text style={styles.testCountBadgeText}>
                  {serviceDetails?.Tests_Count ?? 1}
                </Text>
              </View>
            </View>

            <View style={styles.testIncludedList}>
              {serviceDetails.Service_Detail.map((serviceDetail: any, index: number) => {
                const hasAbout =
                  !!serviceDetail.About_Service &&
                  serviceDetail.About_Service.toString().trim() !== '';
                const isExpanded = hasAbout && expandedTestIndex === index;

                return (
                  <View
                    key={serviceDetail.Test_Code ?? index}
                    style={styles.testIncludedCard}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        if (!hasAbout) {
                          return;
                        }
                        setExpandedTestIndex(isExpanded ? null : index);
                      }}
                      style={styles.testIncludedCardHeader}>
                      <Image
                        source={IMAGES.TestTubeTest}
                        style={styles.testIncludedCardIcon}
                        resizeMode="contain"
                      />
                      <Text
                        style={styles.testIncludedCardText}
                        numberOfLines={isExpanded ? undefined : 2}>
                        {serviceDetail.Test_Name}
                      </Text>
                      {hasAbout && (
                        <Image
                          source={isExpanded ? IMAGES.UpArrow : IMAGES.DownArrow}
                          style={styles.testIncludedChevron}
                          resizeMode="contain"
                        />
                      )}
                    </TouchableOpacity>
                    {hasAbout && isExpanded && (
                      <Text style={styles.testIncludedDescription}>
                        {serviceDetail.About_Service}
                      </Text>
                    )}

                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Sample Required */}
        {serviceDetails?.Specimen_Desc && (
          <View style={styles.section}>
            <View style={[styles.packageHeader]}>
              {/* <Text style={styles.sectionTitle}>
                {t('Test Included')} {sampleRequired?.length}
              </Text> */}
            </View>
            <View style={styles.testList}>
              {sampleRequired.map((sample, index) => (
                <View key={index} style={styles.testItem}>
                  {/* <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.testItemText}>{sample}</Text> */}
                  {/* <Image
                    source={IMAGES.TestTubeTest}
                    style={styles.testItemIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.testItemText}>{sample}</Text> */}
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.buttonSpacing} />
      </ScrollView>

      {/* Add to Lab Button */}
      <View style={styles.buttonContainer}>
        <LinearGradient
          colors={THEME.BUTTON_GRADIENT_COLORS}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={[
            styles.gradientButton,
            isDuplicate && {opacity: 0.5}, // optional visual cue for disabled state
          ]}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleAddToCart}
            disabled={isDuplicate} // disables touch
          >
            <Text style={[styles.buttonText, isDuplicate && {color: 'black'}]}>
              {isDuplicate ? t('Already Added') : t('Add to Cart')}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
      <ErrorModal
        visible={showErrorModal}
        message={errorMessage}
        onClose={() => setShowErrorModal(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: wp('2%'),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: wp('4.5%'),
    fontWeight: 600,
    marginLeft: 8,
  },
  cartContainer: {
    position: 'relative',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#3949AB',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  badgeText: {
    color: 'white',
    fontSize: wp('3%'),
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  testCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E6EF',
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLeftBlock: {
    width: wp('20%'),
    height: wp('20%'),
    marginRight: wp('4%'),
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardLeftBlockCircle: {
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    alignSelf: 'center',
    //marginTop: '9%',
    //borderRadius: 8,
  },
  testcardImage: {
    width: '75%',
    height: '75%',
    alignSelf: 'center',
    marginTop: '9%',
    borderRadius: 8,
    tintColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  cardImageCircle: {
    borderRadius: 999,
  },
  iconContainer: {
    width: 0,
    height: 70,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 159, 67, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  testInfo: {
    flex: 1,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: 12,
  },
  testName: {
    fontSize: wp('4.5%'),
    fontWeight: 'medium',
    marginBottom: 8,
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  suppressDiscountStar: {
    color: 'red',
    fontWeight: '700',
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testPrice: {
    fontSize: wp('4%'),
    color: '#3F4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: '#00071A',
    marginHorizontal: 8,
  },
  resultTime: {
    fontSize: wp('4%'),
    color: '#3F4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
  },
  sectionInstruction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    columnGap: 12,
    marginBottom: 16,
    marginHorizontal: wp('4%'),
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  sectionIcon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  fastingIcon: {
    width: 35,
    height: 35,
  },
  fastingTitle: {
    fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
    fontSize: wp('4.0%'),
  },
  fastingIconRight: {
    width: 24,
    height: 24,
  },
  fastingDescription: {
    fontSize: wp('3.5%'),
    lineHeight: 22,
    color: '#3F4254',
    marginTop: 8,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textAlign:"left",
    // backgroundColor:'red',
  },
  testIncludedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  testCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    columnGap: 6,
  },
  testCountBadgeIcon: {
    width: 14,
    height: 14,
  },
  testCountBadgeText: {
    fontSize: wp('3.5%'),
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyPoppinsMedium,
  },
  testIncludedList: {
    rowGap: 12,
  },
  testIncludedCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 12,
    padding: 14,
    rowGap: 8,
  },
  packageTitle: {
    fontSize: wp('4.7%'),
    fontWeight: '600',
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    letterSpacing: 0
  },

  packageSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    //marginTop: 6,
    columnGap: 1,
  },

  packageSubText: {
    fontSize: wp('3%'),
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '400',
    letterSpacing: 0,
    textAlign: 'center'
  },
  packageSubTextprice: {

    fontSize: wp('3%'),
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '400',
    letterSpacing: 0,
    textAlign: 'center',
    //backgroundColor:'blue',

  },



  testCountText: {
    fontSize: wp('3%'),
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    letterSpacing: 0
  },

  instructionCard: {
    width: wp('95%'),
    alignSelf:'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E4E6EF',
    borderWidth:1,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  testIncludedCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  testIncludedCardIcon: {
    width: 20,
    height: 20,
  },
  testIncludedCardText: {
    flex: 1,
    fontSize: wp('3.5%'),
    color: '#00071A',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight: 22,
  },
  testIncludedDescription: {
    fontSize: wp('3%'),
    lineHeight: 20,
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    paddingRight: 15,
    paddingHorizontal: 35,
    //paddingVertical: 5,
  },
  testIncludedChevron: {
    width: 16,
    height: 16,
  },
  testItemIcon: {
    width: 16,
    height: 16,
  },
  moreLinkContainer: {
    marginTop: 4,
  },
  moreLink: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  sectionTitle: {
    // backgroundColor: 'blue',
    fontSize: wp('4.5%'),
    fontWeight: '600',
    marginBottom: 3,
    color: '#00071A',
    lineHeight: 24,
    letterSpacing: 0.5,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  sectionTitleincludes: {
    // backgroundColor: 'red',
    fontSize: wp('2.5%'),
    fontWeight: 'regular',
    color: '#3F4254',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  description: {
    fontSize: wp('3.5%'),
    lineHeight: 28,
    color: '#3F4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  fastingContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 12,
    columnGap: 18,
  },
  fastingItem: {
    alignItems: 'center',
  },
  subSectionTitle: {
    fontSize: wp('4%'),
    marginTop: 4,
    marginBottom: 8,
    color: '#00071A',
    lineHeight: 24,
    fontWeight: '500',
    letterSpacing: 0.5,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  testList: {
    marginLeft: 8,
  },
  testItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    columnGap: 12,
  },
  bulletPoint: {
    fontSize: wp('5%'),
    // marginRight: 8,
    color: '#3F4254',
  },
  testItemText: {
    fontSize: wp('3.5%'),
    color: '#3F4254',
    fontWeight: 'regular',
    lineHeight: 22,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  buttonContainer: {
    padding: 16,
    backgroundColor: 'white',
  },
  gradientButton: {
    borderRadius: 25,
  },
  button: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  buttonSpacing: {
    height: 80,
  },
});

export default TestDetailsScreen;

