// colors
export const COLOR = {
  BLACK_COLOR: '#000000',
  WHITE_COLOR: '#FFFFFF',
  //PRIMARY_BUTTON_COLOR: '#1E3989',
  //PRIMARY_BUTTON_COLOR: '#F7931E',
  PRIMARY_BUTTON_COLOR: '#E67912',
  PRIMARY_BUTTON_LIGHT_COLOR: '#f5ffe7',
  PRIMARY_BUTTON_TEXT_COLOR: '#FFFFFF',
  BORDER_COLOR: '#3F425426',
};

export const THEME = {
  //BUTTON_GRADIENT_COLORS: ['#1E3989', '#9B71AA', '#87C699'],
  //BUTTON_GRADIENT_COLORS: ['#0F172A', '#334155', '#64748B']
  //BUTTON_GRADIENT_COLORS: ['#F7931E', '#D4AC2D', '#8DC63F'] #86C222,#B69D1A,#E67912
  BUTTON_GRADIENT_COLORS: ['#86C222', '#B69D1A', '#E67912']
};

export const FONT_SIZE = {
  BIG: 30,
  XXXL: 26,
  XXL: 24,
  XL: 22,
  SL:20,
  L: 18,
  M: 16,
  SM: 14,
  S: 12,
  XS: 10,
  XXS: 8,
};

export const FONT_FAMILY = {
  fontFamilyPoppinsRegular: 'Poppins-Regular',
  fontFamilyPoppinsMedium: 'Poppins-Medium',
  fontFamilyPoppinsSemiBold: 'Poppins-SemiBold',

  fontFamilyWixRegular: 'WixMadeforText-Regular',
  fontFamilyWixMedium: 'WixMadeforText-Medium',
  fontFamilyWixSemiBold: 'WixMadeforText-SemiBold',

  fontFamilyAnekLatinRegular: 'AnekLatin-Regular',
  fontFamilyAnekLatinMedium: 'AnekLatin-Medium',
  fontFamilyAnekLatinSemiBold: 'AnekLatin-SemiBold',

};

export const ALERT = {
  TITLE: {
    APP_NAME: 'Reffer_App',
    INFO: 'Info',
    ERROR: 'Error',
    FAILED: 'Failed',
    SUCCESS: 'Success',
    UPDATE_SUCCESS: 'Updated Successfully',
    AUTH_FAILED: 'Authentication Failure',
    WENT_WRONG: 'Sorry, something went wrong',
    EXPIRED: 'Logout',
  },
  BTN: {
    OK: 'Ok',
    CANCEL: 'Cancel',
    YES: 'Yes',
    NO: 'No',
  },
  MESSAGE: {
    LOGOUT_MESSAGE: 'Do you want to logout?',
    DELETE_MESSAGE: 'Are you sure you want to Delete this Info?',
    CANCEL_ONLINE_PAYMENT: 'Are you sure want to cancel this transaction ?',
    ENABLE_LOCATION:
      'To continue,turn on device location,Which uses location service to open Settings',
    SELECT_LOCATION: 'Kindly select location from map',
    UPDATE_ADDRESS_SUCCESS: 'Address updated successfully',
    ADD_ADDRESS_SUCCESS: 'Address added successfully',
    CLEAR_ALL: 'Are you sure that you want to clear all notification?',
    MARK_ALL: 'Are you sure that you want to mark all notification as read?',
    ENABLE_LOCATION_PERMISSION:
      'Location permission denied - Enable it in settings',
    DOWNLOAD_MESSAGE: 'Are you sure you want to download this file?',
  },
};

export const VALIDATE_MSG={
  LOGIN_VALIDATION: 'Please enter valid username and password',
  ERROR_CATCH: 'Request Failed',
  NO_INTERNET: 'Please check your internet connectivity.',
  WENT_WRONG: "We're working on it and we'll get it fixed as soon as we can.",
  NO_NAME: 'Name is required',
  NO_TITLE: 'Patient title is required',
  NO_EMAIL: 'Email is required',
  NO_FIRSTNAME: 'First Name is required',
  NO_LASTNAME: 'Last Name is required',
  NO_USERNAME: 'Valid User Name is required',
  NO_EMP_ID: 'Empolyee ID is required',
  NO_PASSWORD: 'Need atleast 8 characters in password',
  MATCH_PASSWORD: 'Password did not match',
  VALID_PASSWORD:
    'The Password should be 8 or more characters Alpha Numeric value',
  NO_DOB: 'Date of Birth is required',
  NO_MOBILE_NO: 'Valid Phone Number is required',
  INVALID_EMAIL: 'Invalid Email Address',
  CHECK_USERNAME_FAILED: 'Unable to check username try again later',
  SIGNUP_FAILED:
    'Signup failed. Please check the provided inputs and try again',
  ALREADY_SIGNUP:
    'Already signedup. Please login using your mobile number and password',
  NOT_FOUND_SIGNUP:
    'Unable to signup. Please check the provided inputs and try again',
  NEED_DOB_SIGNUP:
    'Found a difficulty on registration. Please enter Date of Birth',
  DUPLICATE_SIGNUP:
    'Found a difficulty on registration. Please contact the support team',
  SETPASSWORD_FAILED: 'Failed to save password',

  NO_OTP: 'Valid OTP is required',
  OTP_RESEND_SUCCESS: 'New OTP sent to the registered mobile number',
  OTP_RESEND_FAILED: 'Unable to send OTP now. Please try after sometime',
  OTP_VERIFY_FAILED: 'OTP verification failed. Please try again later',
  OTP_VERIFY_CHECK: 'Kindly verify the OTP',

  AUTH_FAILED: 'The username and password you entered does not match',
  REQ_FAILED: 'Request failed',
  NO_DATA_FOUND: 'No data found',
  NO_GENDER: 'Gender is required',
  NO_RELATION: 'Relation is required',
  NO_ADDRESS1: 'Address Line 1 is required',
  NO_ADDRESS2: 'Address Line 2 is required',
  NO_CITY: 'City is required',
  NO_STATE: 'State is required',
  NO_PINCODE: 'Pincode is required',
  NO_STREET: 'Street is required',
  NO_PLACE: 'Place is required',
  INPUT_VALIDATION_ERROR: 'Invalid username or password',
  NO_PREFERED_LOCATION: 'Preferred location is required',
  NO_ADDRESS_TYPE: 'Address type is required',
  NO_PROMOTION: 'No PromoCode found',
  NO_ADDRESS: 'No Address Found.Kindly add your address',
  ADDRESS_ALERT: 'Cannot able to get the address',
  CHECK_TERMS_CONDITION: 'Kindly select Terms and Condition',
  NO_TEST_SELECTED: 'Kindly choose test or upload prescription to proceed',
  NO_DATE_TIME_SELECTED: 'Kindly select Date and Time',
  NO_PAYMENT_MSG: 'Please select payment mode',
  NO_PATIENT_SELECTED: 'Kindly select the patient to proceed',
  NO_PATIENT_ADDRESS_SELECTED:
    'Kindly select the patient and Address to proceed',
  NO_BRANCH: 'Kindly select your branch',
  BRANCH_UPDATED: 'Branch updated Successfully',
  UPLOAD_FILE_SIZE: 'File Size too large. Kindly pick another one',
  UPLOAD_FORMAT: 'Supports only images/pdf files',
  BOOKING_TIME_SLOT_ERROR:
    'Time slot not available for the selected date. Kindly select different Date',
  PROFILE_UPDATE_SUCCESS: 'Profile updated successfully',
  DISTANCE_LONG: 'Our service is currently not available for this location',
  NO_LAT_LNG: 'Kindly Choose your location in Map',
  UPDATE_ADDRESS_ON_MAP: 'Kindly Update your address on Map',
  //Notification
  SET_NOTIFICATION_COUNT: 'SET_NOTIFICATION_COUNT',
  SHOW_NOTIFICATION_LOADING: 'SHOW_NOTIFICATION_LOADING',
  HIDE_NOTIFICATION_LOADING: 'HIDE_NOTIFICATION_LOADING',
  NO_PATIENT_LINK: 'No patient available to link. Kindly add new patient',
  NO_PATIENT: 'No patient selected',
};

