import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Header from '../components/Common/Header';
import {ScrollView} from 'react-native-gesture-handler';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {useTranslation} from 'react-i18next';
import {useNavigation} from '@react-navigation/native';
import {getCart} from '../utils/cartStorage';
import {useCart} from '../context/CartContext';
import {useAppSettings} from '../context/AppSettingContext';
import { SafeAreaView } from 'react-native-safe-area-context';

type CartItem = {
  Service_Code: string;
  Service_Name: string;
  T_Bill_Amount: number;
  Organ_Name: string;
};

const BookingTestSummary = () => {
  const [couponCode, setCouponCode] = useState('');
  const [showTestDetails, setShowTestDetails] = useState(false);
  const [testShow, setShowTestShow] = useState(false);
  const [showDetails, setShowDetails] = useState(true);

  const {t} = useTranslation();
  const {settings} = useAppSettings();
  const navigation = useNavigation();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [vatAmount, setVatAmount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  const {clearCart} = useCart();

  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      let totalVat = 0;
      let totalWithVat = 0;

      cartItems.forEach(item => {
        const vat = parseFloat(item.VATPer || 0);
        const base = parseFloat(item.T_Bill_Amount || 0);

        const itemVatAmount = base * (vat / 100);
        const itemTotalAmount = base + itemVatAmount;

        totalVat += itemVatAmount;
        totalWithVat += itemTotalAmount;
      });

      setVatAmount(totalVat);
      setTotalAmount(totalWithVat);
    }
  }, [cartItems]);

  useEffect(() => {
    const fetchCart = async () => {
      const cart = await getCart();
      setCartItems(cart);
    };
    fetchCart();
  }, []);

  // const totalCartAmount = cartItems.reduce((acc, item) => {
  //   // const vat = parseFloat(item.VATPer || 0);
  //   const base = parseFloat(item.T_Bill_Amount || 0);
  //   // const total = base + (base * (vat / 100));
  //   return base;
  // }, 0);

  const renderItem = ({item}: {item: CartItem}) => (
    <TouchableOpacity
      //  onPress={() => navigation.navigate('TestDetailsScreen' as never, { item } as never)}
      //  activeOpacity={0.8}
      style={styles.testCard}>
      <View style={styles.testCardContent}>
        <View style={styles.iconContainer}>
          <Image resizeMode="contain" style={{width: wp(6), height: wp(6)}} />
        </View>
        <View style={styles.testInfo}>
          <Text style={styles.testName}>{item.Service_Name}</Text>
          <View style={styles.testMetaInfo}>
            <Text style={styles.testPrice}>
              {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
              {item.T_Bill_Amount.toFixed(2)}
            </Text>
            <View style={styles.divider} />
            <Text style={styles.resultTime}>
              Organ: {item.Organ_Name || 'N/A'}
            </Text>
          </View>
        </View>
        {/* <TouchableOpacity style={styles.removeButton} onPress={() => removeItem(item.Service_Code)}>
             <ICONS.Close width={30} height={30} />
           </TouchableOpacity> */}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <Header screenName="Booking Summary" />
        </View>

        {/* Appointment Details */}
        <View style={styles.appointmentContainer}>
          <Text style={styles.appointmentTitle}>
            Scheduled for 20<Text style={styles.superscript}>th</Text> April at
          </Text>
          <Text style={styles.appointmentTime}>
            10 - 10:30 <Text style={styles.amText}>AM</Text>
          </Text>
        </View>

        {/* Test Details Card */}
        <TouchableOpacity
          style={styles.testCard}
          onPress={() => setShowTestDetails(!showTestDetails)}>
          <View style={styles.testCardContent}>
            <View style={styles.bloodIconContainer}>
              <Text style={styles.bloodIcon}></Text>
            </View>
            <View style={styles.testDetails}>
              <Text style={styles.testTitle}>
                Total Tests {cartItems.length}
              </Text>
              <View style={styles.testInfoRow}>
                <Text style={styles.testPrice}>
                  SAR {totalAmount?.toFixed(2)}
                </Text>
                <View style={styles.divider} />
                <Text style={styles.testResult}>Result 7hrs</Text>
              </View>
            </View>
            <Text style={styles.chevron}>▼</Text>
          </View>
        </TouchableOpacity>
        {showTestDetails && (
          <>
            <FlatList
              data={cartItems}
              keyExtractor={item => item.Service_Code}
              renderItem={renderItem}
              ListEmptyComponent={
                <Text style={{textAlign: 'center'}}>
                  {t('No items in cart')}
                </Text>
              }
            />
          </>
        )}

        {/* Patient Information */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Patient</Text>
          <Text style={styles.patientName}>Mrs. Fatima D</Text>
        </View>

        {/* Collection Details */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>
            Sample will be collected at your home
          </Text>
          <Text style={styles.addressText}>
            Purujit KG, 123 Colony, Riyadh, Saudi Arabia
          </Text>
        </View>

        {/* Coupon Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>
            Have any coupon or discount points?
          </Text>
          <TextInput
            style={styles.couponInput}
            placeholder="Apply it here to save your bill"
            placeholderTextColor="#4CAF50"
            value={couponCode}
            onChangeText={setCouponCode}
          />
        </View>

        {/* Payment Amount */}
        <TouchableOpacity
          style={styles.paymentCard}
          onPress={() => setShowDetails(!showDetails)}>
          <Text style={styles.paymentText}>Amount to Pay</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentAmount}>
              {settings?.Message?.[0]?.Default_Currency_PatientApp}{' '}
              {totalAmount?.toFixed(2)}
            </Text>
            <Text style={styles.chevron}>{showDetails ? '🔼' : '🔽'}</Text>
          </View>
        </TouchableOpacity>

        {/* Payment Buttons */}
        <View style={styles.card}>
          {showDetails && (
            <View style={styles.details}>
              <Text style={styles.saved}>₹99.00 saved on total</Text>

              <View style={styles.row}>
                <Text>Sub Total</Text>
                <Text style={styles.value}>999996.00</Text>
              </View>
              <View style={styles.row}>
                <Text>Discount</Text>
                <Text style={styles.value}>- 99.00</Text>
              </View>
              <View style={styles.row}>
                <Text>Net Amount</Text>
                <Text style={styles.value}>89997.00</Text>
              </View>
              <View style={styles.row}>
                <Text>VAT Amount</Text>
                <Text style={styles.value}>0.00</Text>
              </View>
              <View style={styles.row}>
                <Text>Total Bill Amount</Text>
                <Text style={styles.value}>{totalAmount?.toFixed(2)}</Text>
              </View>
              <View style={styles.row}>
                <Text>Patient Amount</Text>
                <Text style={styles.value}>{totalAmount?.toFixed(2)}</Text>
              </View>
              {/* <View style={styles.row}>
                <Text>Insurance Amount</Text>
                <Text style={styles.value}>0.00</Text>
              </View> */}
              <View style={styles.row}>
                <Text style={styles.amountToPay}>Amount to Pay</Text>
                <Text style={styles.amountFinal}>
                  {totalAmount?.toFixed(2)}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.paymentButtonsContainer}>
          <TouchableOpacity style={styles.cashButton}>
            <Text style={styles.cashButtonText}>Pay Cash</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.onlineButtonContainer}>
            <LinearGradient
              colors={['#6a5acd', '#00bfff']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.onlineButton}>
              <Text style={styles.onlineButtonText}>Pay Online</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer Note */}
        {/* <Text style={styles.footerNote}>
          *No hidden charges · Free cancellation until 6 hrs before
        </Text> */}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: wp('6%'),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('3%'),
  },
  backButton: {
    padding: wp('2%'),
  },
  backIcon: {
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  iconContainer: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: wp('3%'),
  },
  iconCircle: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: wp('4%'),
  },
  appointmentContainer: {
    marginBottom: hp('3%'),
  },
  appointmentTitle: {
    fontSize: wp('5.2%'),
    fontWeight: 'bold',
  },
  superscript: {
    fontSize: wp('3.5%'),
    lineHeight: wp('3.5%'),
    fontWeight: 'bold',
  },
  appointmentTime: {
    fontSize: wp('5.2%'),
    fontWeight: 'bold',
  },
  amText: {
    fontSize: wp('4%'),
  },
  testCard: {
    backgroundColor: 'white',
    borderRadius: wp('3%'),
    padding: wp('4%'),
    marginBottom: hp('3%'),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  testCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bloodIconContainer: {
    width: wp('13%'),
    height: wp('13%'),
    borderRadius: wp('6.5%'),
    backgroundColor: '#ffebee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp('4%'),
  },
  bloodIcon: {
    fontSize: wp('6%'),
    color: '#e53935',
  },
  testDetails: {
    flex: 1,
  },
  testTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    marginBottom: hp('0.5%'),
  },
  testInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testPrice: {
    fontSize: wp('3.5%'),
    color: '#666',
  },
  divider: {
    height: hp('2%'),
    width: 1,
    backgroundColor: '#ddd',
    marginHorizontal: wp('2%'),
  },
  testResult: {
    fontSize: wp('3.5%'),
    color: '#666',
  },
  chevron: {
    fontSize: wp('3%'),
    color: '#666',
  },
  sectionContainer: {
    marginBottom: hp('2.5%'),
  },
  sectionTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    marginBottom: hp('0.5%'),
  },
  patientName: {
    fontSize: wp('3.5%'),
    color: '#333',
  },
  addressText: {
    fontSize: wp('3.5%'),
    color: '#666',
  },
  couponInput: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: wp('2.5%'),
    padding: wp('3.5%'),
    fontSize: wp('3.5%'),
    color: '#4CAF50',
    backgroundColor: '#e8f5e9',
  },
  paymentCard: {
    backgroundColor: '#f0f0f0',
    borderRadius: wp('3%'),
    padding: wp('4%'),
    marginBottom: hp('3%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentText: {
    fontSize: wp('4%'),
    color: '#333',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentAmount: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    marginRight: wp('2%'),
  },
  paymentButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('2%'),
  },
  cashButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: wp('6%'),
    padding: wp('4%'),
    alignItems: 'center',
    marginRight: wp('2%'),
  },
  cashButtonText: {
    fontSize: wp('4%'),
    fontWeight: '600',
  },
  onlineButtonContainer: {
    flex: 1,
    marginLeft: wp('2%'),
    borderRadius: wp('6%'),
    overflow: 'hidden',
  },
  onlineButton: {
    padding: wp('4%'),
    alignItems: 'center',
  },
  onlineButtonText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: 'white',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: wp('3%'),
    color: '#666',
  },
  card: {
    backgroundColor: '#f4f6f8',
    borderRadius: wp('2%'),
    padding: wp('4%'),
    marginBottom: hp('2.5%'),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontWeight: '600',
    fontSize: wp('4%'),
    color: '#1c1c1c',
  },
  amountBold: {
    fontWeight: 'bold',
  },
  saved: {
    color: 'green',
    marginVertical: hp('1%'),
  },
  method: {
    borderTopWidth: 1,
    borderColor: '#e0e0e0',
    paddingVertical: hp('2.2%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  methodText: {
    fontSize: wp('4%'),
    color: '#1c1c1c',
  },
  button: {
    marginTop: hp('5%'),
    borderRadius: wp('12%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: wp('4%'),
  },
  details: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 2,
  },
  value: {
    fontWeight: '500',
    color: '#333',
  },
  amountToPay: {
    marginTop: 10,
    fontWeight: 'bold',
    fontSize: 15,
    color: '#000',
  },
  amountFinal: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
  },
  testInfo: {
    flex: 1,
  },
  testName: {
    fontSize: wp('4.2%'),
    fontWeight: '600',
    color: '#333',
    marginBottom: hp('0.5%'),
  },
  testMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  resultTime: {
    fontSize: wp('3.5%'),
    color: '#666',
  },
});

export default BookingTestSummary;
