import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { setupListeners } from '@reduxjs/toolkit/query';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Utilities and component
import { api } from '../utils/API';
import appsettings from '../redux/slice/AppSettingsSlice';
import login from '../redux/slice/LoginSlice';
import signUp from '../redux/slice/SignUpSlice';
import otp_send from '../redux/slice/Otp_SendSlice';
import otp_verification from '../redux/slice/Otp_VerificationSlice';
import notification_count from '../redux/slice/NotificationCountSlice';
import notificationList from '../redux/slice/NotificationListSlice';
import notificationUpdate from '../redux/slice/NotificationUpdateSlice';
import getGender from '../redux/slice/GetGenderSlice';
import getTitle from '../redux/slice/GetTitleSlice';
import getRelationship from '../redux/slice/GetRelationshipSlice';
import userView from '../redux/slice/UserViewSlice';
import TermsAndCondition from '../redux/slice/TermsAndConditionSlice';
import getNationality from '../redux/slice/GetNationalitySlice';
import addPatient from '../redux/slice/AddPatientSlice';
import searchPatient_ToLink from '../redux/slice/SearchPatient_ToLinkSlice';
import getReffer from '../redux/slice/GetRefferSlice';
import GetFrequent from './slice/Get_Frequent';
import GetBranchSlice from './slice/GetBranch';
import getRefferDetail from '../redux/slice/GetRefferDetailSlice';
import getPatient_NonLink from '../redux/slice/GetPatient_NonLinkSlice';
import manageMemberList from '../redux/slice/ManageMemberListSlice';
import editMember from '../redux/slice/EditMemberSlice';
import deleteMember from '../redux/slice/DeleteMemberSlice';
import OrganList from './slice/OrganListSlice';
import PackageList from './slice/PackageListSlice';
import ServiceDetails from './slice/ServiceDetailsSlice';
import memberAddressList from '../redux/slice/MemberAddressListSlice';
import addressType from '../redux/slice/AddressTypeSlice';
import addPatientAddress from '../redux/slice/AddPatientAddressSlice';
import deleteAddress from '../redux/slice/DeleteAddressSlice';
import editAddress from '../redux/slice/EditAddressSlice';
import GetPatientListSlice from './slice/Get_Patient_List';
import AddressListSlice from './slice/AddressListSlice';
import BookingSlotListSlice from './slice/BookingSlotListSlice';
import aboutUs from '../redux/slice/AboutUsSlice';
import contactUs from '../redux/slice/ContactUsSlice';
import sosAlert from '../redux/slice/SosAlertSlice';
import CartDuplicateCheck from './slice/CartDuplicateCheckSlice';
import SampleCollectionCharge from './slice/SampleCollectionChargeSlice';
import DiscountCouponList from './slice/DiscountCouponListSlice';
import ValidateBooking from './slice/ValidateBookingSlice';
import OrderBooking from './slice/OrderBookingSlice';
import UserProfileUpdateSlice from '../redux/slice/UserProfileUpdateSlice';

const reducers = combineReducers({
  [api.reducerPath]: api.reducer,
  appsettings,
  login,
  signUp,
  otp_send,
  otp_verification,
  notification_count,
  notificationList,
  notificationUpdate,
  getGender,
  getTitle,
  getRelationship,
  userView,
  TermsAndCondition,
  OrganList,
  PackageList,
  getNationality,
  addPatient,
  searchPatient_ToLink,
  getReffer,
  GetFrequent,
  GetBranchSlice,
  getRefferDetail,
  getPatient_NonLink,
  manageMemberList,
  editMember,
  deleteMember,
  ServiceDetails,
  memberAddressList,
  addressType,
  addPatientAddress,
  deleteAddress,
  editAddress,
  CartDuplicateCheck,
  SampleCollectionCharge,
  DiscountCouponList,
  ValidateBooking,
  OrderBooking,
  GetPatientListSlice,
  AddressListSlice,
  BookingSlotListSlice,
  aboutUs,
  contactUs,
  sosAlert,
  UserProfileUpdateSlice
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: [''],
  blacklist: [''],
};

const persistedReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware => {
    const middlewares = getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(api.middleware);
    // comment this line if your system doesnt have flipper installed
    // if (_DEV_ && !process.env.JEST_WORKER_ID) {
    //   const createDebugger = require("redux-flipper").default;
    //   middlewares.push(createDebugger(), logger);
    // }
    return middlewares;
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

const persistor = persistStore(store);

setupListeners(store.dispatch);

export { store, persistor };
