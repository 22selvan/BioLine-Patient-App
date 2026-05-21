import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  TextInput,
  Alert,
  Linking,
  RefreshControl,
  ActivityIndicatorComponent,
} from 'react-native';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {FONT_FAMILY, COLOR, THEME} from '../utils/Constants';
import LinearGradient from 'react-native-linear-gradient';
import {useOrderBookingListMutation} from '../redux/service/Order_Booking_List';
import {useFocusEffect} from '@react-navigation/native';
import RNBlobUtil from 'react-native-blob-util';
import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import {PermissionsAndroid, Platform} from 'react-native';
import mime from 'react-native-mime-types';

import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {FlatList} from 'react-native-gesture-handler';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

import {usePostRateCodeMutation} from '../redux/service/Post_RateCode';
import {usePostReviewsMutation} from '../redux/service/Post_Reviews';
import {useUpdateRatingsMutation} from '../redux/service/Update_Ratings';
import {showToast} from '../utils/toastService';
import {useOrderBookingDetailsMutation} from '../redux/service/Order_Booking_Detail';
import {useReportMutation} from '../redux/service/Download_Report';
import {useInvoiceMutation} from '../redux/service/InvoiceDownload';
import PostReviewCard from '../components/Common/Post_Review';
import RatingCard from '../components/Common/RatingCard';
import PaymentDetailsCard from '../components/Common/PaymentDetailsCard';
import BookingStatusStepper from '../components/Common/BookingStatusStepper';
import ServiceDetailAccordion from '../components/Common/ServiceDetailAccordion';
import HtmlContent from '../components/Common/HtmlContent';
import QRCodeGenerator from '../components/Common/QRCodeGenerator';
// import PDFViewer from '../components/Common/PDFViewer';
import PdfReport from '../components/Common/PDFViewer';
import Pdf from 'react-native-pdf';
import WebView from 'react-native-webview';
import {useTranslation} from 'react-i18next';
import {useAppSettings} from '../context/AppSettingContext';
import PdfViewer from '../components/Common/PDFViewer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import NoDataComponent from '../components/Common/NoDataComponent';
import { getSuffix } from '../utils/dateSuffix';
import RiyalPrice from '../components/Common/RiyalPrice';
import { IS_ARABIC } from '../utils/utils';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, { ContactDetails } from '../components/Common/ContactUsModal';
import { useContactUsMutation } from '../redux/service/ContactUsService';
import { getLangData } from '../utils/ConfigStorage';

const {width, height} = Dimensions.get('window');

type CartItem = {
  Service_Code: string;
  Service_Name: string;
  Service_Amount: number;
  Result: string;
};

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

type BookingStatus = {
  AllocateDateTime: string;
  AllocationStatus: string;
  CollectDateTime: string;
  CollectedStatus: string;
  PaymentDateTime: string;
  PaymentStatus: string;
  ReceiveDateTime: string;
  ReceivedStatus: string;
  ReportStatus: string;
  RptDeliverDateTime: string;
};

type RatingDetail = {
  Rating_Code: string;
  Rating_Desc: string;
};

interface BookingDetails {
  Pt_Name: string;
  Title_Desc: string;
  First_Age: number | string;
  Gender_Desc: string;
  Relation_Desc: string;
  Booking_Type_Desc: string;
  Invoice_Date: string; // or Date, based on your data
  Report_Status: string;
  Booking_Type_Code: string;
  Full_Address: string;
  Booking_Date_Desc: string;
  Mobile_No: string;
  Booking_No: string;
  SID_No: string;
  Paid_Amount: number;
  Service_Detail: ServiceDetail[];
  About_Collector: string;
  QRCode_Data: string;
  Rating_Detail: RatingDetail[];
  Booking_Status: BookingStatus[];
}

// const steps = [
//   {
//     key: '1',
//     title: 'Booking Confirmed',
//     statusKey: 'BookingStatus',
//     timeKey: 'BookingDateTime',
//   },
//   {
//     key: '2',
//     title: 'Allocated Booking',
//     statusKey: 'AllocationStatus',
//     timeKey: 'AllocateDateTime',
//   },
//   {
//     key: '3',
//     title: 'Sample Collection',
//     statusKey: 'CollectedStatus',
//     timeKey: 'CollectDateTime',
//   },
//   {
//     key: '4',
//     title: 'Sample delivered',
//     statusKey: 'ReceivedStatus',
//     timeKey: 'ReceiveDateTime',
//   },
//   {
//     key: '5',
//     title: 'Report delivered',
//     statusKey: 'ReportStatus',
//     timeKey: 'RptDeliverDateTime',
//   },
// ];



const BookingSummaryScreen = ({navigation, route}: any) => {
  const {item, userName} = route.params;
  const {t, i18n} = useTranslation();
  const insets = useSafeAreaInsets();
  const {settings} = useAppSettings();
  const [GetOrderbookingDetails] = useOrderBookingDetailsMutation();
  const [Download_ReportAPI] = useReportMutation();
  const [InvoiceDownloadAPI] = useInvoiceMutation();
  const [PostRateCodAPI] = usePostRateCodeMutation();
  const [PostReviewsAPI] = usePostReviewsMutation();
  const [updateRatingAPI] = useUpdateRatingsMutation();
  const [BookingDetails, setBookingDetails] = useState<BookingDetails[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [isPhlebotomistLoading, setIsPhlebotomistLoading] = useState(false);
  const [isServiceLoading, setIsServiceLoading] = useState(false);
  const [Phlebotomistelector, setPhlebotomistelector] = useState(null);
  const [servicestelector, setservicestelector] = useState<RatingDetail | null>(
    null,
  );
  const [postReview, setPostReview] = useState('');
  const [postview, setPostview] = useState('');
  const [noData, setNoData] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollPositionRef = useRef<number>(0);
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);
  const [contactUsAPIReq] = useContactUsMutation();

  const openContactUsModal = async () => {
    setIsContactLoading(true);
    try {
      const userLang = await getLangData();
      const response: any = await contactUsAPIReq({ Language: userLang }).unwrap();
      if (response?.SuccessFlag === 'true') {
        setContactDetails(response?.Message?.[0] ?? null);
        setIsContactModalVisible(true);
      }
    } catch (error) {
      console.log('Contact Us API Error', error);
    } finally {
      setIsContactLoading(false);
    }
  };


  const fetchOrderBookingDetails = async () => {
    const storedUserDetails = await AsyncStorage.getItem('userDetails');
    const parsedDetails = storedUserDetails
      ? JSON.parse(storedUserDetails)
      : null;
    setLoading(true); // Start loading
    console.log(
      item.Pt_Mobile_No,
      item.Booking_Type,
      item.Firm_No,
      item.Booking_Date,
      item.Booking_No,
      'ldhfgiuh',
      parsedDetails,
    );

    try {
      const response = await GetOrderbookingDetails({
        Username: parsedDetails?.UserName,
        Booking_Type: item?.Booking_Type,
        Firm_No: item?.Firm_No,
        Booking_Date: item?.Booking_Date,
        Booking_No: item?.Booking_No,
      }).unwrap();
      console.log(response, 'response');

      if (response?.SuccessFlag !== 'true') {
        console.warn('Order booking failed:', response);
        setNoData(true);
        return;
      }

      setBookingDetails(Array.isArray(response?.Message) ? response.Message : []);
      setPhlebotomistelector(response?.Message?.[0]?.Ratings_Phlebotomist);
      setservicestelector(response?.Message?.[0]?.Ratings_Service);
      setPostview(response?.Message?.[0]?.post_Review);
      console.log(item, 'itemmm',item.Invoice_No,item.Invoice_Date);
    } catch (error: any) {
      // showToast('error', (error as any)?.Message?.[0]?.Message ?? 'Error');
      console.error('Error in fetchBookingAndDownload:', error);
    } finally {
      setLoading(false); // End loading in all cases
    }
  };

  useFocusEffect(
    useCallback(() => {
      console.log('Screen focused. Fetching data...');
      const savedScrollPosition = scrollPositionRef.current;
      
      fetchOrderBookingDetails().then(() => {
        // Restore scroll position after data loads
        if (savedScrollPosition > 0) {
          requestAnimationFrame(() => {
            setTimeout(() => {
              if (scrollViewRef.current) {
                scrollViewRef.current.scrollTo({
                  y: savedScrollPosition,
                  animated: false,
                });
              }
            }, 150);
          });
        }
      });
    }, []),
  );

  const handleSubmitePost = async () => {
    try {
      const payload = {
        Mode: 'P',
        Rating_Type: null,
        Rating_Code: null,
        Rating_Desc: null,
        IsSelected: false,
        Post_Review: postReview,
        Rating_No: null,
        UserType: 'P',
        UserName: userName,
        Booking_Type: item.Booking_Type,
        Firm_No: item.Firm_No,
        Booking_Date: item.Booking_Date,
        Booking_No: item.Booking_No,
      };

      const response = await PostReviewsAPI(payload).unwrap();
      showToast('success', response?.Message?.[0]?.Message ?? '');
      
      // Save current scroll position before refreshing
      const savedScrollPosition = scrollPositionRef.current;
      
      await fetchOrderBookingDetails();
      
      // Restore scroll position after data loads
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (scrollViewRef.current && savedScrollPosition > 0) {
            scrollViewRef.current.scrollTo({
              y: savedScrollPosition,
              animated: false,
            });
          }
        }, 150);
      });
      
      setPostReview('');
      setPostview(response?.Message?.[0]?.post_Review);
      console.log('Rating submitted:', response);
    } catch (error) {
      console.log('Error submitting rating:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      return () => {
        setPostview('');
      };
    }, []),
  );

  const handleGoBack = () => {
    setPostview(''); // clear state
    navigation.pop(1)
  };

  const handleStarPress = async (rating: any) => {
    setIsPhlebotomistLoading(true);
    try {
      setPhlebotomistelector(prev => (prev === rating ? 0 : rating));

      const payload = {
        Mode: 'R',
        Rating_Type: 'P',
        Rating_Code: null,
        Rating_Desc: null,
        IsSelected: true,
        Post_Review: null,
        Rating_No: String(rating), // Convert to string if needed
        UserType: 'P',
        UserName: userName,
        Booking_Type: item.Booking_Type,
        Firm_No: item.Firm_No,
        Booking_Date: item.Booking_Date,
        Booking_No: item.Booking_No,
      };

      const response = await updateRatingAPI(payload).unwrap();
      showToast('success', response?.Message?.[0]?.Message ?? '');
      
      // Save current scroll position before refreshing
      const savedScrollPosition = scrollPositionRef.current;
      
      await fetchOrderBookingDetails();
      
      // Restore scroll position after data loads
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (scrollViewRef.current && savedScrollPosition > 0) {
            scrollViewRef.current.scrollTo({
              y: savedScrollPosition,
              animated: false,
            });
          }
        }, 150);
      });
      
      setIsPhlebotomistLoading(false);
      console.log('Rating submitted:', response);
    } catch (error) {
      setIsPhlebotomistLoading(false);
      console.log('Error submitting rating:', error);
    }
  };

  const handleserviceStarPress = async (rating: any) => {
    setIsServiceLoading(true);
    try {
      setservicestelector(prev => (prev === rating ? 0 : rating));
      const payload = {
        Mode: 'R',
        Rating_Type: 'S',
        Rating_Code: null,
        Rating_Desc: null,
        IsSelected: true,
        Post_Review: null,
        Rating_No: String(rating), // Convert to string if needed
        UserType: 'P',
        UserName: userName,
        Booking_Type: item.Booking_Type,
        Firm_No: item.Firm_No,
        Booking_Date: item.Booking_Date,
        Booking_No: item.Booking_No,
      };

      const response = await updateRatingAPI(payload).unwrap();
      showToast('success', response?.Message?.[0]?.Message ?? '');
      
      // Save current scroll position before refreshing
      const savedScrollPosition = scrollPositionRef.current;
      
      await fetchOrderBookingDetails();
      
      // Restore scroll position after data loads
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (scrollViewRef.current && savedScrollPosition > 0) {
            scrollViewRef.current.scrollTo({
              y: savedScrollPosition,
              animated: false,
            });
          }
        }, 150);
      });
      
      setIsServiceLoading(false);
      console.log('Rating submitted:', response);
    } catch (error) {
      setIsServiceLoading(false);
      console.log('Error submitting rating:', error);
    }
  };

  const downloadPdfReport = async (pdfFileName: string) => {
    console.log(pdfFileName,"pdfFileName");

    setLoading(true);
    try {
      const Report = await Download_ReportAPI({
        Firm_No: item.Firm_No,
        SID_No: item.Sid_No,
        SID_Date: item.Sid_Date,
      }).unwrap();

      if (Report?.SuccessFlag !== 'true') {
        setLoading(false);
        const msg = Report?.Message?.[0]?.Message ?? t('Report not available');
        Alert.alert(t('Report'), msg);
        return;
      }

      const pdfUrl = Report?.Message?.[0]?.Lab_Report_Url;

      if (!pdfUrl || (typeof pdfUrl === 'string' && pdfUrl.trim() === '')) {
        setLoading(false);
        Alert.alert(t('Report'), 'URL is missing!');
        return;
      }
      setLoading(false);
      navigation.navigate('PdfReport', {
        pdfURL: pdfUrl,
        Pt_Name: pdfFileName,
      });
    } catch (error) {
      setLoading(false);
      Alert.alert(t('Report'), t('Failed to load report. Please try again later.'));
    }
  };

  const downloadPdfInvoice = async (pdfFileName: string) => {
    try {
      setLoading(true);

      const Invoice = await InvoiceDownloadAPI({
        UserType: '',
        Labadmin_Code: null,
        UserName: userName,
        Firm_No: item.Firm_No,
        Invoice_No: item.Invoice_No,
        Invoice_Date: item.Invoice_Date,
      }).unwrap();

      console.log('Invoice Response:', Invoice);

      if (Invoice?.SuccessFlag !== 'true') {
        const msg = Invoice?.Message?.[0]?.Message ?? t('Invoice not available');
        Alert.alert(t('Invoice'), msg);
        setLoading(false);
        return;
      }

      const pdfUrl = Invoice?.Message?.[0]?.InvoiceReport_Url;

      if (!pdfUrl || (typeof pdfUrl === 'string' && pdfUrl.trim() === '')) {
        Alert.alert(t('Invoice'), 'URL is missing!');
        setLoading(false);
        return;
      }
      setLoading(false);
      navigation.navigate('PdfReport', {
        pdfURL: pdfUrl,
        Pt_Name: pdfFileName,
      });
    } catch (error) {
      console.error('Error downloading invoice:', error);
      Alert.alert(t('Invoice'), t('Failed to load invoice. Please try again later.'));
      setLoading(false);
    }
  };

  const handlepr = async (e: any, select: any) => {
    try {
      const payload = {
        Mode: 'C',
        Rating_Type: null,
        Rating_Code: e,
        Rating_Desc: null,
        IsSelected: select,
        Post_Review: null,
        Rating_No: null,
        UserName: userName,
        Booking_Type: item.Booking_Type,
        Firm_No: item.Firm_No,
        Booking_Date: item.Booking_Date,
        Booking_No: item.Booking_No,
        UserType: 'P',
      };
      const response = await PostRateCodAPI(payload).unwrap();
      showToast('success', response?.Message?.[0]?.Message ?? '');
      
      // Save current scroll position before refreshing
      const savedScrollPosition = scrollPositionRef.current;
      
      await fetchOrderBookingDetails();
      
      // Restore scroll position after data loads
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (scrollViewRef.current && savedScrollPosition > 0) {
            scrollViewRef.current.scrollTo({
              y: savedScrollPosition,
              animated: false,
            });
          }
        }, 150);
      });

      console.log('Rating submitted:', response);
      console.log('Rating submitted', response.data);
    } catch (error) {
      console.error('Rating error', error);
    }
  };

  {
    noData && <NoDataComponent />;
  }

  if (isLoading)
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );

const list = BookingDetails?.[0]?.Booking_Status_List ?? [];

const steps = list.map((item, index) => ({
  key: (index + 1).toString(),
  title: item.StatusType,
  statusKey: item.StatusType,
  timeKey: item.StatusDateTime,
}));

const bookingStatus: { [key: string]: string } = {};
list.forEach(item => {
  bookingStatus[item.StatusType] = item.StatusValue;
  bookingStatus[`${item.StatusType}_time`] = item.StatusDateTime;
});

  const getCurrentStatus = (statusObj: any) => {
    const reversed = [...steps].reverse();
    const found = reversed.find(step => statusObj[step.statusKey] === 'Y');
    return found?.title || 'N/A';
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.rowStart}>
          <TouchableOpacity
            onPress={handleGoBack}
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              columnGap: 10,
              alignItems: 'center',
            }}>
            {t('<') == '<' ? (
              <ICONS.LeftIcon width={20} height={20} />
            ) : (
              <ICONS.RightIcon width={20} height={20} />
            )}
            <Text style={styles.header}>{t('Booking Summary')}</Text>
          </TouchableOpacity>
        </View>
        {/* <View style={styles.rowEnd}>
          <ContactFAB onPress={openContactUsModal} />
        </View> */}
        <View style={styles.rowEnd}>
          <Image source={IMAGES.FlashLogo} style={styles.locationIcon} />
          <Text style={styles.locationText}>{settings?.branch ? t(String(settings?.branch)) : ''}</Text>
        </View>
      </View>

      {(BookingDetails?.length ?? 0) > 0 ? (
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={fetchOrderBookingDetails}
            />
          }
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: Math.max(40, 24 + insets.bottom)},
          ]}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          scrollEnabled={true}
          bounces={true}
          alwaysBounceVertical={false}
          directionalLockEnabled={false}
          removeClippedSubviews={false}
          scrollEventThrottle={16}
          onScroll={(event) => {
            scrollPositionRef.current = event.nativeEvent.contentOffset.y;
          }}
          {...(Platform.OS === 'ios' && { 
            contentInsetAdjustmentBehavior: 'automatic'
          })}>
          {(BookingDetails ?? []).map((booking, index) => {
            const [year, month, day] =
              (booking?.Visit_Date ?? '').split('/').map(Number);
            const appointmentDate = new Date(year, month - 1, day);
            const [hourStr, minuteStr] = (booking?.Visit_Time || '00:00')?.split(
              ':',
            );
            const hour = parseInt(hourStr, 10);
            const minute = parseInt(minuteStr, 10);
            const timeFormatted = new Date(appointmentDate);
            timeFormatted.setHours(hour, minute);
            const time = timeFormatted.toLocaleTimeString(i18n.language, {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            });
            const dayNumber = appointmentDate.getDate();
            const monthName = appointmentDate.toLocaleString(i18n.language, {
              month: 'long',
            });
            const suffix = getSuffix(dayNumber);

            // Check if report is available - check both Report_Status and Booking_Status
            const reportStatus = booking?.Report_Status?.toLowerCase() || '';
            console.log(booking?.Booking_Status,'booking?.Booking_Status',booking,reportStatus);
            const isReportAvailable = 
              reportStatus === 'completed' || 
              reportStatus.includes('delivered') || reportStatus === 'c' ||
              (booking?.Booking_Status as any)?.some(
                (status: any) => 
                  status?.StatusType?.toLowerCase().includes('report') && 
                  status?.StatusValue === 'Y'
              ) ||
              (booking as any)?.Booking_Status_List?.some(
                (status: any) => 
                  status?.StatusType?.toLowerCase().includes('report') && 
                  status?.StatusValue === 'Y'
              );

            return (
              <View key={index}>
                {/* Booking Summary Card */}
                <View style={styles.card}>
                  <View style={styles.rowAlign}>
                    <View style={styles.iconWrapper}>
                      <Image
                        source={IMAGES.BookSummary}
                        style={styles.cardIcon}
                      />
                    </View>
                    <View style={{flex: 1, marginRight: 5, rowGap: 2}}>
                      <View style={[styles.packageHeader]}>
                        <Text
                        style={styles.pttitle}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                          {(booking?.Pt_Name ?? '')?.length > 10
                            ? `${t(booking?.Title_Desc)}${IS_ARABIC ? '.' : ''}` +
                              (booking?.Pt_Name ?? '').substring(0, 10) +
                              '...'
                            : `${t(booking?.Title_Desc)}${IS_ARABIC ? '.' : ''}` + (booking?.Pt_Name ?? '')}
                        </Text>
                      </View>
                      <View style={[styles.packageHeader]}>
                        <Text style={styles.subTitle}>
                          {t('Age')} {booking?.First_Age}-
                          {booking?.Gender_Desc?.charAt(0) ?? ''} |{' '}
                          {t(booking?.Relation_Desc)} |{' '}
                          {t(booking?.Booking_Type_Desc)}
                        </Text>
                      </View>
                    </View>
                    
                    {/* Invoice and Report buttons on the right */}
                    <View style={styles.headerPdfButtons}>
                      {(item?.Invoice_Date !== null && item?.Invoice_Date !== undefined && item?.Invoice_Date !== '') || booking?.Invoice_Date !== null ? (
                        <TouchableOpacity
                          onPress={() => downloadPdfInvoice('Invoice')}
                          style={styles.headerPdfButton}>
                          <View style={styles.reportRow}>
                            <Image
                              source={IMAGES.Pdf}
                              style={styles.pdfIcon}
                            />
                            <Text
                              style={styles.reportText}
                              numberOfLines={1}
                              ellipsizeMode="tail">
                              {t('Invoice')}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ) : null}
                      {isReportAvailable ? (
                        <TouchableOpacity
                          onPress={() => downloadPdfReport('Report')}
                          style={styles.headerPdfButton}>
                          <View style={styles.reportRow}>
                            <Image
                              source={IMAGES.Pdf}
                              style={styles.pdfIcon}
                            />
                            <Text
                              style={styles.reportText}
                              numberOfLines={1}
                              ellipsizeMode="tail">
                              {t('Report')}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.sectionforpdf}>
                    {booking?.Booking_Type_Code === 'H' ? (
                      <>
                        <View style={[styles.packageHeader]}>
                          <Text style={styles.label}>
                            {t('Sample will be collected at your home')}
                          </Text>
                        </View>
                        <View style={[styles.packageHeader]}>
                          <Text 
                            style={[styles.address]}
                            numberOfLines={2}
                            ellipsizeMode="tail">
                            {booking?.Full_Address}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <View style={[styles.packageHeader]}>
                        <Text style={styles.label}>
                          {t('Sample will be collected at lab')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Scheduled Slot')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.value}>
                        {t('scheduled_text', {
                          day: dayNumber,
                          suffix,
                          month: monthName,
                          time,
                        })}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Mobile number')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <Text
                        style={styles.value}>{`${booking?.Pt_Mobile_No}`}</Text>
                    </View>
                  </View>
                  <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Booking ID')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.value}>{booking?.Booking_No}</Text>
                    </View>
                  </View>
                  <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Sample ID')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.value}>{booking?.SID_No}</Text>
                    </View>
                  </View>
                  {/* <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Payer')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.value}>{t('Private')}</Text>
                    </View>
                  </View> */}
                  <View style={styles.section}>
                    <View style={[styles.packageHeader]}>
                      <Text style={styles.label}>{t('Paid Amount')}</Text>
                    </View>
                    <View style={[styles.packageHeader]}>
                      <RiyalPrice amount={booking?.Paid_Amount?.toFixed(2)} />
                    </View>
                  </View>
                </View>

                

                {booking?.Service_Detail?.length > 0 && (
                  <ServiceDetailAccordion
                    bookingServices={booking.Service_Detail}
                  />
                )}

                {booking?.Booking_Type_Desc !== 'Direct Visit' &&
                (booking?.Booking_Status_List?.length ?? 0) > 0 ? (
                  <View style={styles.card}>
                    <BookingStatusStepper
                      steps={steps}
                      bookingStatus={bookingStatus}
                      getCurrentStatus={getCurrentStatus}
                    />
                  </View>
                ) : (
                  ''
                )}

                <PaymentDetailsCard booking={booking} />
                {booking?.Booking_Type_Desc !== 'Direct Visit' ? (
                  <View>
                    {booking?.About_Collector !== '' ? (
                      <HtmlContent booking={booking} />
                    ) : (
                      ''
                    )}

                    {booking?.QRCode_Data !== undefined &&
                    booking?.QRCode_Data !== '' ? (
                      <QRCodeGenerator value={booking?.QRCode_Data} />
                    ) : (
                      ''
                    )}

                    {booking?.Booking_Type_Code === 'H' ? (
                      <View style={styles.ratingCard}>
                        {/* <Text style={styles.ratingTitle}>Rate Us!</Text> */}
                        <Text style={styles.ratingSubtitle}>
                          {t(
                            'How do you rate your experience with the phlebotomist?',
                          )}
                        </Text>
                        <RatingCard
                          isLoading={isPhlebotomistLoading}
                          selectedStars={Phlebotomistelector}
                          onStarPress={handleStarPress}
                          disabled={Phlebotomistelector > 0}
                          starImage={IMAGES.Star}
                        />
                      </View>
                    ) : (
                      ''
                    )}
                    <View style={styles.ratingCard}>
                      <Text style={styles.ratingTitle}>{t('Rate Us!')}</Text>
                      <Text style={styles.ratingSubtitle}>
                        {t('How would you like to rate the service?')}
                      </Text>

                      <RatingCard
                        isLoading={isServiceLoading}
                        selectedStars={servicestelector}
                        onStarPress={handleserviceStarPress}
                        disabled={servicestelector > 0}
                        starImage={IMAGES.Star}
                      />
                      <View style={styles.ratingActions}>
                        {booking?.Rating_Detail?.map(
                          (item: any, index: any) => {
                            const isAnySelected = booking?.Rating_Detail?.some(
                              (item: any) => item?.IsSelected,
                            );
                            return (
                              <LinearGradient
                                key={index}
                                colors={
                                  item?.IsSelected
                                    ? THEME.BUTTON_GRADIENT_COLORS
                                    : ['#ffffff', '#ffffff', '#ffffff']
                                }
                                start={{x: 0, y: 0}}
                                end={{x: 1, y: 0}}
                                style={[
                                  styles.submitBtnPleased,
                                  {
                                    borderColor: item?.IsSelected
                                      ? '#fff'
                                      : COLOR.PRIMARY_BUTTON_COLOR,
                                  },
                                ]}>
                                <TouchableOpacity
                                  disabled={isAnySelected} // Disable all if any is selected
                                  style={styles.gradientButtonPleased}
                                  onPress={() =>
                                    handlepr(
                                      item?.Rating_Code,
                                      !item?.IsSelected,
                                    )
                                  }>
                                  <Text
                                    style={[
                                      styles.submitText,
                                      {
                                        color: item?.IsSelected
                                          ? '#fff'
                                          : COLOR.PRIMARY_BUTTON_COLOR,
                                      },
                                    ]}>
                                    {t(item?.Rating_Desc)}
                                  </Text>
                                </TouchableOpacity>
                              </LinearGradient>
                            );
                          },
                        )}
                      </View>
                    </View>

                    <PostReviewCard
                      booking={booking}
                      postReview={postReview}
                      setPostReview={setPostReview}
                      handleSubmitPost={handleSubmitePost}
                    />
                  </View>
                ) : (
                  ''
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <NoDataComponent />
        </View>
      )}
      <ContactUsModal
        visible={isContactModalVisible}
        loading={isContactLoading}
        contactDetails={contactDetails}
        onClose={() => setIsContactModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: width * 0.04,
  },
  scrollContent: {},
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: height * 0.02,
  },
  rowStart: {flexDirection: 'row', alignItems: 'center'},
  rowEnd: {flexDirection: 'row', alignItems: 'center'},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  rowAlign: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    justifyContent: 'space-between',
  },
  headerPdfButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerPdfButton: {
    alignItems: 'center',
    minWidth: 56,
  },
  chevron: {
    fontSize: 12,
    color: '#666',
  },
  iconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 100,
    backgroundColor: '#FFF9F4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
  },
  cardIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  backArrow: {width: 10, height: 16, resizeMode: 'contain', marginRight: 16},
  locationIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginRight: 4,
    // tintColor: 'red',
  },
  header: {
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  locationText: {fontSize: 14, color: '#555'},
  textArea: {
    height: 100,
    width: '100%',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    textAlignVertical: 'top',
    marginBottom: 16,
    backgroundColor: '#f5f5f5',
  },
  amountBox: {
    backgroundColor: '#EFF2F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  amountText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#3F4254',
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyPoppinsSemiBold,
    color: '#000',
  },
  discount: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#50CD89',
  },

  ratingCard: {
    backgroundColor: '#FFF9F4',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  ratingTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#000000',
    marginBottom: 8,
  },
  ratingSubtitle: {
    fontSize: 16,
    fontWeight: 'medium',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#00071a',
    textAlign: 'center',
    marginBottom: 12,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  starIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginHorizontal: 4,
  },
  ratingActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    width: '100%',
    gap: 8,
  },
  writeReviewBtn: {
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  writeReviewText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  submitBtn: {
    borderRadius: 20,
    overflow: 'hidden',
    flex: 1,
    marginLeft: 8,
  },
  submitBtnPleased: {
    borderRadius: 20,
    overflow: 'hidden',
    flex: 1,
    minWidth: 0,
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
    borderWidth: 0.5,
  },
  gradientButtonTouch: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  gradientButtonPleased: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  submitText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
    elevation: 2,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pttitle: {
    width:"96%",
    fontSize: 20,
    fontWeight: '500',
    color: '#00071a',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    
  },
  subTitle: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontSize: 16,
    fontWeight: 'regular',
    color: '#3F4254',
  },
  section: {
    marginBottom: 12,
    marginRight: 18,
    rowGap: 4,
  },
  sectionforpdf: {
    marginBottom: 12,
    marginRight: 18,
    rowGap: 4,
    width:"100%"
  
  },

  label: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 16,
    color: '#3f4254',
    fontWeight: 'medium',
    textTransform: 'capitalize',
  },
  value: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontSize: 16,
    fontWeight: 'regular',
    color: '#00071a',
  },
  address: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontSize: 13,
    fontWeight: '400',
    color: '#3F4254',
  },
  reportRow: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  reportText: {
    fontSize: 12,
    color: '#2376F9',
    marginTop: 4,
    textAlign: 'center',
    alignSelf: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },

  status: {
    fontSize: 16,
    color: '#333',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  allocated: {
    fontWeight: 'bold',
    color: '#388e3c',
  },

  circle: {
    width: 28,
    height: 28,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleText: {
    color: '#fff',
    fontWeight: '600',
  },
  verticalLine: {
    width: 3,
    height: 20,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  textContainer: {
    marginLeft: 10,
  },
  titlestep: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  time: {
    fontSize: 12,
    color: '#7E8299',
  },

  paymentCard: {
    flex: 1,
    backgroundColor: '#e8dfec',
    padding: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopRightRadius: wp('3%'),
    borderTopLeftRadius: wp('3%'),
  },
  paymentText: {
    fontSize: wp('4%'),
    color: '#333',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },

  title: {
    fontWeight: '600',
    fontSize: wp('4%'),
    color: '#1c1c1c',
  },

  value: {
    fontWeight: '500',
    color: '#333',
  },
  testInfo: {
    flex: 1,
  },
});
export default BookingSummaryScreen;
