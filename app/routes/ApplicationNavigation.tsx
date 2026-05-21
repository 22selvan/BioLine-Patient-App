import React, {useCallback, useState} from 'react';
import { View, useWindowDimensions } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import LoginScreen from '../screen/LoginScreen';
import OTPVerification from '../screen/OtpVerification';
import CreatePasswordScreen from '../screen/CreatePasswordScreen';
import BottomNavigation from './BottomNavigation';
import AddMemberScreen from '../screen/AddMembersScreen';
import SettingsScreen from '../screen/SettingsScreen';
import ManageAddressScreen from '../screen/ManageAddressScreen';
import ManageMemberScreen from '../screen/ManageMemberScreen';
import AboutUsScreen from '../screen/AboutUsScreen';
import ManageBranchesScreen from '../screen/ManageBranchScreen';
import NotificationScreen from '../screen/NotificationScreen';
import BookingsScreen from '../screen/BookingScreen';
import BookingSummaryScreen from '../screen/BookingSummaryScreen';
import SplashScreen from '../screen/SplashScreen';
import SignupWithOtpScreen from '../screen/SignUpWithOtpScreen';
import ForgotPassword from '../screen/ForgotPasswordScreen';
import BookingTest from '../screen/Booking Test/Package/BookingTest';
import TestDetailsScreen from '../screen/Booking Test/Package/TestDetailsScreen';
import TermsAndConditionScreen from '../screen/TermsAndConditionScreen';
import ExistMemberSearchScreen from '../screen/ExistMemberSearchScreen';
import TestIndvidualdetails from '../screen/Booking Test/Package/TestIndvidualdetails';
import AppointmentBooking from '../components/Common/AppointmentBooking';
import TestIndvidual from '../screen/Booking Test/Package/TestIndvidual';
import OTPNonLinkScreen from '../screen/OtpScreenNonLinkScreen';
import MyLabCartscreen from '../components/Common/MyLabCartscreen';
import AddAddressScreen from '../screen/AddAddressScreen';
import BookingTestSummary from '../components/Common/BookingTestSummary';
import AppointmentConfirmation from '../components/Common/AppointmentConfirmation';
import MapScreen from '../screen/MapScreen';
import HealthTips from '../screen/HealthTips';
import Coupon from '../screen/Coupon';
import TrendScreen from '../screen/TrendScreen';
import SOSScreen from '../components/Common/SOSScreen';
import PdfReport from '../components/Common/PdfReport';
import ChangePassword from '../screen/ChangePassword';
import SearchComponent from '../components/Common/SearchComponent';
import NetworkAlert from '../components/Common/NetworkAlert';
import CollectorDetailsScreen from '../screen/CollectorDetailsScreen';
import PaymentWebViewScreen from '../screen/PaymentWebViewScreen';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, {ContactDetails} from '../components/Common/ContactUsModal';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {useContactUsMutation} from '../redux/service/ContactUsService';
import {getLangData} from '../utils/ConfigStorage';

const stack = createStackNavigator();

export const navigationRef = createNavigationContainerRef();

/** Fraction of window height from bottom (0–1). Scales with device. */
const LAB_FLOW_SIDE_FAB_CONFIG: Record<string, {bottomOffsetRatio: number}> = {
  // MyLabCartscreen: {bottomOffsetRatio: 0.86},
  // BookingTestSummary: {bottomOffsetRatio: 0.86},
  // AppointmentBooking: {bottomOffsetRatio: 0.86},
  // ManageBranch: {bottomOffsetRatio: 0.86},
  // ManageMember: {bottomOffsetRatio: 0.86},
  // ManageAddress: {bottomOffsetRatio: 0.86},
};

const getCurrentRouteName = (
  state: {routes: {name: string; state?: any}[]; index: number} | undefined,
): string | null => {
  if (!state?.routes?.[state.index]) return null;
  const route = state.routes[state.index];
  if (route.state) {
    return getCurrentRouteName(route.state);
  }
  return route.name;
};

const ApplicationNavigation = () => {
  const insets = useSafeAreaInsets();
  const {i18n} = useTranslation();
  const [contactUsAPIReq] = useContactUsMutation();
  const [currentRouteName, setCurrentRouteName] = useState<string | null>(null);
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(null);

  const syncRouteName = useCallback(() => {
    if (!navigationRef.isReady()) return;
    setCurrentRouteName(getCurrentRouteName(navigationRef.getRootState() as any));
  }, []);

  const openContactUsModal = useCallback(async () => {
    setIsContactLoading(true);
    try {
      const userLang = await getLangData();
      const response: any = await contactUsAPIReq({Language: userLang}).unwrap();
      if (response?.SuccessFlag === 'true') {
        setContactDetails(response?.Message?.[0] ?? null);
        setIsContactModalVisible(true);
      }
    } catch (error: unknown) {
      console.log('Contact Us API Error', error);
    } finally {
      setIsContactLoading(false);
    }
  }, [contactUsAPIReq]);

  const currentFabConfig =
    currentRouteName != null
      ? LAB_FLOW_SIDE_FAB_CONFIG[currentRouteName]
      : undefined;

  const showSideFAB = !!currentFabConfig;
  const isRTL = i18n.dir() === 'ltr';

  const {height: windowHeight} = useWindowDimensions();
  const fabBottomOffset =
    currentFabConfig != null
      ? windowHeight * currentFabConfig.bottomOffsetRatio
      : 0;

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={syncRouteName}
      onStateChange={syncRouteName}>
      <NetworkAlert />
      <View style={{ flex: 1 }}>
        <stack.Navigator initialRouteName='Splash' screenOptions={{ headerShown: false }}>
        <stack.Screen name="Splash" component={SplashScreen} />
        <stack.Screen name="Login" component={LoginScreen} />
        <stack.Screen name="SignUp" component={SignupWithOtpScreen} />
        <stack.Screen name="TermsAndConditionScreen" component={TermsAndConditionScreen} />
        <stack.Screen name="OtpVerification" component={OTPVerification} />
        <stack.Screen name="CreatePassword" component={CreatePasswordScreen} />
        <stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <stack.Screen name="Bottom" component={BottomNavigation} />
        <stack.Screen name="AddMember" component={AddMemberScreen} />
        <stack.Screen name="SettingsData" component={SettingsScreen} />
        <stack.Screen name="ManageAddress" component={ManageAddressScreen} />
        <stack.Screen name="ManageMember" component={ManageMemberScreen} />
        <stack.Screen name="AboutUs" component={AboutUsScreen} />
        <stack.Screen name="ManageBranch" component={ManageBranchesScreen} />
        <stack.Screen name="Notification" component={NotificationScreen} />
        <stack.Screen name="Booking" component={BookingsScreen} />
        <stack.Screen name="BookingSummary" component={BookingSummaryScreen} />
        <stack.Screen name="BookingTest" component={BookingTest} />
        <stack.Screen name="TestDetailsScreen" component={TestDetailsScreen} />
        <stack.Screen name="ExistMemberSearch" component={ExistMemberSearchScreen} />
        <stack.Screen name="OtpNonLink" component={OTPNonLinkScreen} />
        <stack.Screen name="MyLabCartscreen" component={MyLabCartscreen} />
        <stack.Screen name="AddAddress" component={AddAddressScreen} />
        <stack.Screen name="HealthTips" component={HealthTips} />
         <stack.Screen name="Coupon" component={Coupon} />
          <stack.Screen name="SearchComponent" component={SearchComponent} />
         <stack.Screen name="ChangePassword" component={ChangePassword} />
        <stack.Screen
          name="TestIndvidualdetails"
          component={TestIndvidualdetails}
        />
        <stack.Screen
          name="AppointmentBooking"
          component={AppointmentBooking}
        />
        <stack.Screen name="TestIndvidual" component={TestIndvidual} />
        <stack.Screen
          name="BookingTestSummary"
          component={BookingTestSummary}
        />
        <stack.Screen
          name="AppointmentConfirmation"
          component={AppointmentConfirmation}
        />
         <stack.Screen
          name="Map"
          component={MapScreen}
        />
         <stack.Screen name="SOSScreen" component={SOSScreen} />
               <stack.Screen name="PdfReport" component={PdfReport} />
               <stack.Screen name="CollectorDetails" component={CollectorDetailsScreen} />
               <stack.Screen name="PaymentWebView" component={PaymentWebViewScreen} />
        </stack.Navigator>
        {showSideFAB && currentFabConfig ? (
          <View
            style={{
              position: 'absolute',
              bottom: insets.bottom + fabBottomOffset,
              zIndex: 9999,
              ...(isRTL ? {right: 16} : {left: 16}),
            }}>
            <ContactFAB onPress={openContactUsModal} />
          </View>
        ) : null}
        <ContactUsModal
          visible={isContactModalVisible}
          loading={isContactLoading}
          contactDetails={contactDetails}
          onClose={() => setIsContactModalVisible(false)}
        />
      </View>
    </NavigationContainer>
  
  );

};
export default ApplicationNavigation;
