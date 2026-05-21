import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {ICONS, IMAGES} from '../../utils/SharedImages';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useAddressListMutation} from '../../redux/service/AddressListService';
import SpinnerIndicator from './SpinnerIndicator';
import {showToast} from '../../utils/toastService';
import {useTranslation} from 'react-i18next';
import {useBookingSlotListMutation} from '../../redux/service/BookingSlotListService';
import Header from './';
import {convertTo24HourFormat} from '../../utils/dateTimeFomator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {FONT_FAMILY, COLOR, THEME} from '../../utils/Constants';
import {useBranchMutation} from '../../redux/service/GetBranch';
import {useFocusEffect, useRoute} from '@react-navigation/native';

const BOOKING_WINDOW_DAYS = 7;
type AppointmentBookingProps = {
  navigation: any;
};

const AppointmentBooking = ({navigation}: AppointmentBookingProps) => {
  // const getNow = () => new Date('2026-04-29T10:00:00');
  const getNow = () => new Date();
  const getStartOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const getMinBookingDate = () => {
    return getStartOfDay(getNow());
  };

  const getMaxBookingDate = () => {
    const minBookingDate = getMinBookingDate();
    const maxBookingDate = new Date(minBookingDate);
    maxBookingDate.setDate(maxBookingDate.getDate() + (BOOKING_WINDOW_DAYS - 1));
    return maxBookingDate;
  };

  const isDateWithinBookingWindow = (date: Date) => {
    const normalizedDate = getStartOfDay(date).getTime();
    const minBookingDate = getMinBookingDate().getTime();
    const maxBookingDate = getMaxBookingDate().getTime();
    return normalizedDate >= minBookingDate && normalizedDate <= maxBookingDate;
  };

  const getDefaultSelectedDate = () => getMinBookingDate();

  const {t} = useTranslation();
  const route = useRoute();
  const {selectedImages} = route.params || {};
  const [addressAPIReq, {error}] = useAddressListMutation();
  const [bookingAPIReq] = useBookingSlotListMutation();
  const [get_BranchApi] = useBranchMutation();
  const [addressData, setAddressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotDetails, setSlotDetails] = useState(null);
  const [slotLoading, setSlotLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => getDefaultSelectedDate());
  const [calendarDays, setCalendarDays] = useState([]);
  const [selectedVisitType, setSelectedVisitType] = useState('Home Visit');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotError, setSlotError] = useState(null);
  const [branchDetails, setBrachDetails] = useState(null);
  const [branchError, setBranchError] = useState(null);
  const [branchLoading, setBranchLoading] = useState(true);

  console.log(slotDetails,"slotDetails");

useFocusEffect(
    useCallback(() => {
    fetchOrganList();
    fetchBrach();
    
    }, []),
  );
  const fetchOrganList = async () => {
    const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const parsedDetails = storedUserDetails
      ? JSON.parse(storedUserDetails)
      : null;


      

    try {
      const result = await addressAPIReq({
        Username: parsedDetails?.UserName,
        IsAdmin: false,
      }).unwrap();

            console.log(parsedDetails?.UserName,result,"parsedDetails");

      setAddressData(result?.Message?.[0]?.User_Address);
      setSelectedAddress(result?.Message?.[0]?.User_Address?.[0]);
      setLoading(false);
    } catch (err) {
      console.error('Failed to Address:', err);
      setLoading(false);
      setAddressData([]);
    }
  };
  const dateFormat = selectedDate => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = selectedDate.getFullYear();
    return `${year}/${month}/${day}`;
  };

  const formatSlotTime = (slotTime: string = '') => {
    if (!slotTime) {
      return '';
    }

    const trimmedTime = slotTime.trim();
    if (/am|pm/i.test(trimmedTime)) {
      return trimmedTime
        .replace(/\s+/g, ' ')
        .replace(/\b(am|pm)\b/gi, match => match.toUpperCase());
    }

    const timeMatch = trimmedTime.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!timeMatch) {
      return trimmedTime;
    }

    const hour24 = Number(timeMatch[1]);
    const minutes = timeMatch[2];

    if (Number.isNaN(hour24) || hour24 < 0 || hour24 > 23) {
      return trimmedTime;
    }

    const period = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${hour12}:${minutes} ${period}`;
  };
  const fetchSlotList = async selectedDate => {
    let payload = {
      Type_Of_Booking: selectedVisitType == 'Home Visit' ? 'H' : 'H',
      Date_Of_Booking: dateFormat(selectedDate),
    };
    try {
      const result = await bookingAPIReq(payload).unwrap();
      setSlotError(null);
      setSlotDetails(result?.Message?.[0]?.Slot_Detail);
      setSlotLoading(false);
    } catch (err) {
      showToast('error', err?.data?.Message?.[0]?.Message ?? 'Error');
      setSlotError(err?.data?.Message?.[0]?.Message ?? '');
      setSlotDetails(null);
      setSelectedSession(null);
      setSelectedSession(null);
      console.error('Failed to fetch booking slot list:', err);
      setSlotLoading(false);
    }
  };
  const fetchBrach = async () => {
    const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
    const parsedSelected = SelectedFirmNo ? JSON.parse(SelectedFirmNo) : null;
    let payload = {Firm_No: parsedSelected};
    try {
      const result = await get_BranchApi(payload).unwrap();
      console.log(result?.Message?.[0], 'dljksfkj');

      setBranchError(null);
      setBrachDetails(result?.Message?.[0]);
      setBranchLoading(false);
    } catch (err) {
      showToast('error', err?.data?.Message?.[0]?.Message ?? 'Error');
      setBranchError(err?.data?.Message?.[0]?.Message ?? '');
      setBrachDetails(null);
      console.error('Failed to fetch booking slot list:', err);
      setBranchLoading(false);
    }
  };

  useEffect(() => {
    setSlotLoading(true);
    fetchSlotList(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    if (!Array.isArray(slotDetails) || slotDetails.length === 0) {
      setSelectedSession(null);
      setSelectedSlot(null);
      return;
    }

    const hasSelectedSession = slotDetails.some(
      session => session?.Session_Name === selectedSession,
    );

    if (!hasSelectedSession) {
      const defaultSession =
        slotDetails.find(session => session?.Slot_Times?.length > 0)?.Session_Name ||
        slotDetails[0]?.Session_Name ||
        null;
      setSelectedSession(defaultSession);
      setSelectedSlot(null);
    }
  }, [slotDetails, selectedSession]);


  type DayData = {
    date: Date;
    day: number;
    dayOfWeek: string;
    isCurrentMonth: boolean;
  };

  type TimeSlots = {
    Morning: string[];
    Afternoon: string[];
    Night: string[];
  };

  type CalendarDay = {
    date: Date;
    day: number;
    dayOfWeek: string;
    isCurrentMonth: boolean;
  };

  useEffect(() => {
    generateCalendarDays();
  }, []);

  const generateCalendarDays = () => {
    const days: DayData[] = [];
    const startDate = getMinBookingDate();

    for (let dayOffset = 0; dayOffset < BOOKING_WINDOW_DAYS; dayOffset++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + dayOffset);
      days.push({
        date,
        day: date.getDate(),
        dayOfWeek: getDayOfWeek(date.getDay()),
        isCurrentMonth: true,
      });
    }

    setCalendarDays(days);
  };
  // const handleNavigation = () => {
  //   if (!selectedSlot || !selectedSession) {
  //     showToast('error', t('Kindly select the slot'));
  //     return;
  //   }
  //   // Check if an address is selected
  //   if (!selectedAddress) {
  //     showToast('error', t('Address cannot be empty. Please select an address.'));
  //     return;
  //   }

  //   navigation.navigate('BookingTestSummary', {
  //     selectedAddress: selectedAddress,
  //     selectedSlot: convertTo24HourFormat(selectedSlot),
  //     selectedDate: dateFormat(selectedDate),
  //     selectedVisitType: selectedVisitType,
  //     selectedImages: selectedImages,
  //   });
  // };

  const handleNavigation = () => {

    // Check if an address is selected
    if (selectedVisitType === 'Home Visit' && !selectedAddress) {
      showToast(
        'error',
        t('Address cannot be empty. Please select an address'),
      );
      return;
    }

    // Check if a slot and session are selected
    if (!selectedSlot || !selectedSession) {
      showToast('error', t('Kindly select the slot'));
      return;
    }

    
    console.log(
      'selectedAddress',
      selectedAddress,
      selectedSlot,
      selectedSession,
    );

      navigation.navigate('BookingTestSummary', {
        selectedAddress: selectedAddress,
        selectedSlot: convertTo24HourFormat(selectedSlot),
        selectedDate: dateFormat(selectedDate),
        selectedVisitType: selectedVisitType,
        selectedImages: selectedImages,
      });
  };

  const getDayOfWeek = day => {
    const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    return days[day];
  };

  const formatMonthYear = (date: Date): string => {
    console.log(date,"date");
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return '';
    }
    return date.toLocaleString('default', {
      month: 'long',
      year: 'numeric',
    });
  };

  const isDateSelected = date => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const handleGoBack = () => {
    navigation.pop(1); // go back
  };

const renderCalendarDay = ({ item }: { item: CalendarDay }) => {
  const isDisabled = !isDateWithinBookingWindow(item.date);

  return (
    <TouchableOpacity
      style={[
        styles.dateItem,
        isDateSelected(item.date) && styles.selectedDateItem,
        !item.isCurrentMonth && styles.inactiveDateItem,
        isDisabled && styles.pastDateItem,
      ]}
      onPress={() => {
        if (!isDisabled) {
          setSelectedDate(item.date);
        }
      }}
      disabled={isDisabled}
    >
      <Text
        style={[
          styles.dayText,
          isDateSelected(item.date) && styles.selectedDayText,
          !item.isCurrentMonth && styles.inactiveDayText,
          isDisabled && styles.pastDayText,
        ]}
      >
        {item.dayOfWeek}
      </Text>
      <Text
        style={[
          styles.dateText,
          isDateSelected(item.date) && styles.selectedDateText,
          !item.isCurrentMonth && styles.inactiveDateText,
          isDisabled && styles.pastDateText,
        ]}
      >
        {item.day}
      </Text>
    </TouchableOpacity>
  );
};

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center'}}>
        <SpinnerIndicator />
      </View>
    );
  }

  const allSessionSlots =
    Array.isArray(slotDetails)
      ? slotDetails.flatMap(session =>
          (session?.Slot_Times || []).map(slot => ({
            sessionName: session?.Session_Name,
            slotTime: slot?.Slot_Time,
          })),
        )
      : [];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={handleGoBack}
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            columnGap: 10,
            alignItems: 'center',
            paddingLeft: Platform.OS === 'ios' ? wp('3%') : 0,
          }}>
          {t('<') == '<' ? (
            <ICONS.LeftIcon width={20} height={20} />
          ) : (
            <ICONS.RightIcon width={20} height={20} />
          )}
          <Text style={styles.header}>{t('Booking Summary')}</Text>
        </TouchableOpacity>
      </View>

      {/* <Header branchName="" screenName="Booking Summary" /> */}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Visit Type Selection */}
        <View style={{marginVertical: hp('2%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',}}>
          <Text
            style={{
              fontWeight: 'medium',
              fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
              fontSize: 20,
              color: '#000000',
            }}>
            {t('Preferred option')}
          </Text>
        </View>
        <View style={styles.visitTypeContainer}>
          <TouchableOpacity
            style={[
              styles.visitTypeButton,
              selectedVisitType === 'Home Visit' && styles.selectedVisitType,
            ]}
            onPress={() => setSelectedVisitType('Home Visit')}>
            <Text
              style={[
                styles.visitTypeText,
                selectedVisitType === 'Home Visit' &&
                  styles.selectedVisitTypeText,
              ]}>
              {t('Home Visit')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.visitTypeButton,
              selectedVisitType === 'Lab Visit' && styles.selectedVisitType,
            ]}
            onPress={() => setSelectedVisitType('Lab Visit')}>
            <Text
              style={[
                styles.visitTypeText,
                selectedVisitType === 'Lab Visit' &&
                  styles.selectedVisitTypeText,
              ]}>
              {t('Lab Visit')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Address Selection */}
        <View style={styles.addressContainer}>
          {selectedVisitType !== 'Lab Visit' ? (
            <View>
              {addressData?.map(item => (
                <TouchableOpacity
                  key={item?.Address_Type_Code}
                  style={[
                    styles.addressItem,
                    selectedAddress?.Address_Type_Code ===
                      item?.Address_Type_Code && styles.selectedAddressItem,
                  ]}
                  onPress={() => {
                    setSelectedAddress(item);
                  }}>
                  <View style={styles.radioContainer}>
                    <View
                      style={[
                        styles.radioOuter,
                        selectedAddress?.Address_Type_Code ===
                          item?.Address_Type_Code && styles.radioOuterSelected,
                      ]}>
                      {selectedAddress?.Address_Type_Code ===
                        item?.Address_Type_Code && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.addressTypeText,
                        selectedAddress?.Address_Type_Code ===
                          item?.Address_Type_Code && styles.selectTest,
                      ]}>
                      {t(item?.Address_Type_Desc)}
                    </Text>
                  </View>
                  <Text style={styles.addressText}>{item?.Full_Address}</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={styles.addAddressButton}
                onPress={() => navigation.navigate('ManageAddress')}>
                <Text style={styles.addAddressText}>{t('+')}</Text>
                <Text style={styles.addAddressText}>{t('Add Address')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {/* <FlatList
                horizontal
                data={labData}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <>
                   
                  </>
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{paddingHorizontal: 10}}
              /> */}
             
            </View>
          )}
        </View>

            <View style={[
              styles.packageHeader,
            ]}>
        <Text style={styles.title}>{t('Select your time slot')}</Text>
        </View>

        <View style={styles.monthSelector}>
          <Text
            style={[
              styles.monthText,
              {fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold},
            ]}>
            {formatMonthYear(selectedDate)}
          </Text>
        </View>

        {/* Calendar Header - Days of Week */}
        <View style={styles.calendarHeader}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, index) => (
            <Text key={index} style={styles.calendarHeaderText}>
              {day}
            </Text>
          ))}
        </View>

        <View style={styles.calendarList}>
          {calendarDays.map((item, index) => (
            <View key={`${item.date.toISOString()}-${index}`} style={styles.dateItemWrapper}>
              {renderCalendarDay({item})}
            </View>
          ))}
        </View>
        {slotLoading && (
          <View style={{flex: 1, justifyContent: 'center'}}>
            <SpinnerIndicator />
          </View>
        )}
        {/* Time Slots */}
        {allSessionSlots.length > 0 ? (
            <ScrollView
              contentContainerStyle={styles.timeSlotsGrid}
              showsVerticalScrollIndicator={false}
              style={{marginTop: 10}}>
              {allSessionSlots.map((slot, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.timeSlotItem,
                      selectedSlot === slot.slotTime &&
                        styles.selectedTimeSlot,
                    ]}
                    onPress={() => {
                      setSelectedSession(slot.sessionName || null);
                      setSelectedSlot(slot.slotTime || null);
                    }}>
                    <Text
                      style={[
                        styles.timeSlotText,
                        selectedSlot === slot.slotTime &&
                          styles.selectedTimeSlotText,
                      ]}>
                      {formatSlotTime(slot.slotTime)}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          ) : (
            <Text
              style={{
                marginTop: 10,
                alignSelf: 'center',
                fontSize: wp('4%'),
                color: '#888',
              }}>
              {t('😔 No slots available.')}
            </Text>
          )}
      </ScrollView>
      <View>
        <Text> </Text>
      </View>
      {/* Proceed Button */}
      <LinearGradient
        colors={THEME.BUTTON_GRADIENT_COLORS}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={styles.proceedButton}>
        <TouchableOpacity
          style={styles.proceedButtonTouch}
          onPress={() => handleNavigation()}>
          <Text style={styles.proceedButtonText}>
            {t('Proceed to Payment')}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  timeOfDayContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: hp('1%'),
    columnGap: wp('2%'),
  },
  timeOfDayItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: hp('1.5%'),
    borderRadius: 24,
    marginHorizontal: wp('1%'),
    backgroundColor: 'transparent',
  },
  selectedTimeOfDay: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  timeOfDayText: {
    fontSize: wp('4%'),
    color: '#333',
  },
  selectedTimeOfDayText: {
    color: '#fff',
    fontWeight: '600',
  },
  timeSlotItem: {
    width: wp('16%'),
    minHeight: hp('5.5%'),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: COLOR.WHITE_COLOR,
    alignItems: 'center',
    justifyContent: 'center',

  },
  selectedTimeSlot: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
  },
  timeSlotText: {
    fontSize: wp('3.2%'),
    color: '#333',
    textAlign: 'center',
  },
  selectedTimeSlotText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '600',
  },

  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    fontSize: wp('4.5%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: wp('1%'),
  },
  headerTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  cartContainer: {
    position: 'relative',
    width: wp('10%'),
    height: wp('10%'),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    borderRadius: wp('5%'),
  },
  badge: {
    position: 'absolute',
    top: -hp('0.5%'),
    right: -hp('0.5%'),
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    width: wp('4.5%'),
    height: wp('4.5%'),
    borderRadius: wp('2.25%'),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  badgeText: {
    color: 'white',
    fontSize: wp('2.5%'),
    fontWeight: 'bold',
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: wp('5%'),
    marginBottom: wp('2'),
    fontWeight: 'medium',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    columnGap: 46,
    alignItems: 'center',
    marginBottom: wp('1%'),
  },
  monthText: {
    fontSize: wp('4%'),
    color: '#181C32',
    fontWeight: 'medium',

    transform: 'titlecase',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    marginBottom: 5,
    display: 'none', // Hidden as per the design
  },
  selectedAddressItem: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR, // selected border color
  },
  calendarHeaderText: {
    fontSize: 14,
    color: '#181C32',
    width: 40,
    textAlign: 'center',
  },
  calendarList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    paddingVertical: hp('1%'),
    columnGap: wp('1%'),
  },
  dateItemWrapper: {
    flex: 1,
  },
  dateItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: hp('9%'),
    borderRadius: 14,
  },
  selectedDateItem: {
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    borderRadius: 20,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderWidth: 1,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  inactiveDateItem: {
    opacity: 0.5,
  },
  dayText: {
    fontSize: wp('3.5%'),
    color: '#6b7280',
    marginBottom: hp('0.5%'),
  },
  selectedDayText: {
    color: '#1e3a8a',
  },
  inactiveDayText: {
    color: '#9ca3af',
  },
  dateText: {
    fontSize: wp('4%'),
    fontWeight: '500',
  },
  selectedDateText: {
    color: '#1e3a8a',
    fontWeight: 'bold',
  },
  inactiveDateText: {
    color: '#9ca3af',
  },
  pastDateItem: {
  backgroundColor: '#f2f2f2', // light gray background
},

pastDayText: {
  color: '#a0a0a0', // dimmed text
},

pastDateText: {
  color: '#a0a0a0', // dimmed number
},

  //   timeOfDayContainer: {
  //     flexDirection: 'row',
  //     justifyContent: 'space-between',
  //     marginBottom: hp('3%'),
  //     marginTop: hp('2%'),
  //   },
  //   timeOfDayItem: {
  //     flex: 1,
  //     alignItems: 'center',
  //     paddingVertical: hp('1.5%'),
  //     borderRadius: 24,
  //     marginHorizontal: wp('1%'),
  //   },
  //   selectedTimeOfDay: {
  //     backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  //   },
  //   timeOfDayText: {
  //     fontSize: wp('4%'),
  //     color: '#333',
  //   },
  //   selectedTimeOfDayText: {
  //     color: '#fff',
  //     fontWeight: '500',
  //   },
  timeSlotsContainer: {
    marginBottom: hp('3%'),
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: '2%',
    rowGap: hp('1%'),
  },
  timeSlotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('1.5%'),
  },
  //   timeSlotItem: {
  //     flex: 1,
  //     alignItems: 'center',
  //     paddingVertical: hp('1.5%'),
  //     borderRadius: 24,
  //     borderWidth: 1,
  //     borderColor: '#e5e7eb',
  //     marginHorizontal: wp('1%'),
  //   },
  //   selectedTimeSlot: {
  //     borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  //     backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
  //   },
  //   timeSlotText: {
  //     fontSize: wp('3.5%'),
  //     color: '#333',
  //   },
  //   selectedTimeSlotText: {
  //     color: COLOR.PRIMARY_BUTTON_COLOR,
  //     fontWeight: '600',
  //   },
  visitTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('3%'),
  },
  visitTypeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: hp('1.5%'),
    borderRadius: 24,
    marginHorizontal: wp('1%'),
    backgroundColor: '#fff',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  selectedVisitType: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  visitTypeText: {
    fontSize: wp('4%'),
    color: '#3f4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  selectedVisitTypeText: {
    color: '#fff',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  addressContainer: {
    marginBottom: hp('2%'),
  },
  addressItem: {
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 12,
    padding: wp('4%'),
    marginBottom: hp('2%'),
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },
  radioOuter: {
    height: hp('2.5%'),
    width: hp('2.5%'),
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#82869D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp('2%'),
  },
  radioOuterSelected: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  radioInner: {
    height: hp('1.2%'),
    width: hp('1.2%'),
    borderRadius: 5,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  addressTypeText: {
    fontSize: wp('4.5%'),
    color: '#3F4254',
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  selectTest: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },

  addressText: {
    fontSize: wp('4%'),
    color: '#3f4254',
    lineHeight: 28,
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    textAlign: 'left'
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: hp('1.5%'),
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 12,
    paddingHorizontal: hp('2%'),
  },
  addAddressText: {
    marginLeft: wp('2%'),
    fontSize: wp('4%'),
    color: '#3F4254',
    fontWeight: 'medium',
    fontFamily: FONT_FAMILY.fontFamilyWixMedium,
  },
  proceedButton: {
    marginHorizontal: wp('4%'),
    marginBottom: hp('3%'),
    borderRadius: wp('6%'),
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  proceedButtonTouch: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    margin: wp('1%'),
    // elevation: 4,
    shadowColor: '#000',
    // borderWidth: 1,
    borderColor: '#e4e6ef',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
  },
  image: {
    width: '100%',
    height: hp('25%'),
    resizeMode: 'cover',
  },
  infoContainer: {
    paddingTop: wp('3%'),
    paddingHorizontal: wp('3%'),
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('1%'),
  },
  text: {
    fontSize: wp('3%'),
    color: '#555',
    marginLeft: wp('2%'),
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  starIcon: {
    position: 'absolute',
    top: hp('1%'),
    right: wp('2%'),
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default AppointmentBooking;
