import React, {useState, useEffect, useCallback, useRef, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  InteractionManager,
  RefreshControl,
  Platform,
  I18nManager,
  PixelRatio,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {IMAGES, ICONS} from '../utils/SharedImages';
import Header from '../components/Common/Header';
import { Microscope } from 'lucide-react-native';
import {FONT_FAMILY, COLOR, THEME} from '../utils/Constants';
import {useBanerMutation} from '../redux/service/getBaner';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useFrequentMutation} from '../redux/service/Get_Frequent';
import {useSpecialPackageMutation} from '../redux/service/SpecialPackage';
import {usePackageMutation} from '../redux/service/PackageListService';
import {useTranslation} from 'react-i18next';
import {useFocusEffect} from '@react-navigation/native';
import {Alert} from 'react-native';
import {BackHandler} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useGetPatientListMutation} from '../redux/service/Get_Patient_List';
import {useGetReferrerMutation} from '../redux/service/Get_Referrer';
import {useCart} from '../context/CartContext';
import {addToCart, getCart, removeFromCart} from '../utils/cartStorage';
import {useAppSettings} from '../context/AppSettingContext';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {showToast} from '../utils/toastService';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import { useCartDuplicateCheckMutation } from '../redux/service/CartDuplicateCheckService';
import ErrorModal from '../components/Common/ErrorModal';
import { IS_ARABIC } from '../utils/utils';
import RiyalPrice from '../components/Common/RiyalPrice';
import FirstInstallFeatureTour, {
  HAS_SEEN_FEATURE_TOUR,
} from '../components/Common/FirstInstallFeatureTour';
import {useFirstInstallTour} from '../context/FirstInstallTourContext';
const {width: screenWidth} = Dimensions.get('window');
const ITEM_MARGIN = 6;
const NUM_COLUMNS = 3;
const ITEM_WIDTH =
  (screenWidth - ITEM_MARGIN * (NUM_COLUMNS - 1)) / NUM_COLUMNS;
const BANNER_CARD_WIDTH = screenWidth - wp('9%');
const BANNER_CARD_GAP = wp('2%');
const BANNER_SNAP_INTERVAL = BANNER_CARD_WIDTH + BANNER_CARD_GAP;

type BannerSlide = {
  BannerBackColor1: string;
  BannerBackColor2: string;
  BannerBackColor3: string;
  BannerCode: string;
  BannerImageUrl: string;
  BannerHeading: string;
  BannerSubHeading: string;
  BannerBackColor: string;
  ButtonText: string;
};

type Cart = {
  Service_Code: string;
};

type SpecialPackagType = {
  Actual_Amount: number;
  Aid_VAT: number;
  Amount: number;
  Discount_Amount: number;
  Effective_From: string; // format: "YYYY/MM/DD"
  Effective_To: string; // format: "YYYY/MM/DD"
  Med_Aid_Price: number;
  Med_Price_Value: number;
  No_House_Visit: string;
  No_Result: string;
  Offer_Description: string;
  Original_Amount: number;
  Patient_Share: number;
  Patient_VAT: number;
  Primary_Share: number;
  Private_Price_Value: number;
  RowNumber: number;
  Scheme_Amount: number;
  Service_Code: string;
  Service_Name: string;
  Service_Order: number;
  Service_Type: string;
  Std_Price: number;
  Suppress_Discount: boolean;
  T_Bill_Amount: number;
  T_Discount_Amount: number;
  T_Medical_Aid_Amount: number;
  T_Net_Amount: number;
  T_Patient_Due: number;
  T_Round_off: number;
  T_Sponsor_Amount: string;
  T_Sub_Total: number;
  T_VAT_Amount: number;
  Test_VAT: number;
  Test_Weight: number;
  VATNotApplicable: boolean;
  VATPer: string;
};

type getPatientList = {
  RelationShip_Code: string;
};

type Frequent = {
  Org_Image: string;
  Service_Name: string;
  Org_Image_BColor: string;
  Org_Text_BColor: string;
};

const getBaner: BannerSlide[] = [];
const Frequent: Frequent[] = [];
const specialPackag: SpecialPackagType[] = [];
const isRTL = I18nManager.isRTL;

const HomeScreen = ({navigation, route}: any) => {
  const {addItem, removeContext, cartItems} = useCart();
  const {setTourBlocking} = useFirstInstallTour();
  const isHomeFocusedRef = React.useRef(false);
  const [showFeatureTour, setShowFeatureTour] = useState(false);
  const featureTourScheduledRef = React.useRef(false);

  const {t, i18n} = useTranslation();
  const {settings} = useAppSettings();
  const {clearCart} = useCart();
  const [getBanerApi] = useBanerMutation();
  const [getFrequentApi] = useFrequentMutation();
  const [specialPackageApi] = useSpecialPackageMutation();
  const [packageAPIReq] = usePackageMutation();
  const [GetPatientListAPI] = useGetPatientListMutation();
  const [cartDuplicateCheckAPIReq, {error}] = useCartDuplicateCheckMutation();
  const [GetRefferAPI] = useGetReferrerMutation();
  const [selectedPerson, setSelectedPerson] = useState('000');
  const [PersonName, setSelectedPersonName] = useState('');
  const [ptCode, setptCode] = useState('');
  const [defaultselectData, setdefaultselectData] = useState([]);
  const [selfptCode, setSelfptCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Private');
  const [refCode, setRefCode] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [getBaner, setGetBaner] = useState<BannerSlide[]>([]);
  const [getFrequent, setGetFrequent] = useState<Frequent[]>([]);
  const [specialPackag, setSpecialPackag] = useState<SpecialPackagType[]>([]);
  const [normalPackages, setNormalPackages] = useState<any[]>([]);
  const [getBranch, setGetBranch] = useState([]);
  const [UserName, setUserName] = useState('');
  const [getPatientList, setgetPatientList] = useState<getPatientList[]>([]);
  const [cart, setCartItems] = useState<Cart[]>([]);
  const [title, setTitle] = useState('');
  const [isLoading, setLoading] = useState(true);
  const [patientDetails, setPatientDetails] = useState({});
  const insets = useSafeAreaInsets();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeFilterIndex, setActiveFilterIndex] = useState(0);
  const [specialPackagesRefreshed, setSpecialPackagesRefreshed] = useState<any>({});
console.log("specialPackagesRefreshed",specialPackagesRefreshed,getBaner);

  const {width: windowWidth, height: windowHeight} = useWindowDimensions();
  const packageCardWidth = useMemo(
    () => PixelRatio.roundToNearestPixel((windowWidth * 80) / 100),
    [windowWidth],
  );
  const packageContentMinHeight = useMemo(
    () => PixelRatio.roundToNearestPixel((windowHeight * 12) / 100),
    [windowHeight],
  );

  const bannerViewabilityConfig = useRef({
    itemVisiblePercentThreshold: 55,
  }).current;

  const onBannerViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{index: number | null | undefined}>;
    }) => {
      if (viewableItems.length > 0) {
        const idx = viewableItems[0].index;
        if (idx != null && idx >= 0) {
          setActiveSlide(idx);
        }
      }
    },
  ).current;

  useEffect(() => {
    if (getBaner.length === 0) {
      setActiveSlide(0);
      return;
    }
    setActiveSlide(prev =>
      prev >= getBaner.length ? getBaner.length - 1 : prev,
    );
  }, [getBaner.length]);

  useFocusEffect(
    React.useCallback(() => {
      loadAllInitialData();
    }, []),
  );

  useFocusEffect(
    React.useCallback(() => {
      isHomeFocusedRef.current = true;
      featureTourScheduledRef.current = false;
      return () => {
        isHomeFocusedRef.current = false;
      };
    }, []),
  );

  const handleFeatureTourComplete = useCallback(async () => {
    await AsyncStorage.setItem(HAS_SEEN_FEATURE_TOUR, 'true');
    setShowFeatureTour(false);
    setTourBlocking(false);
  }, [setTourBlocking]);

  useEffect(() => {
    if (isLoading) {
      featureTourScheduledRef.current = false;
      return;
    }

    let cancelled = false;

    const scheduleTour = () => {
      const delayMs = Platform.OS === 'android' ? 500 : 350;
      InteractionManager.runAfterInteractions(() => {
        setTimeout(async () => {
          if (cancelled || !isHomeFocusedRef.current) {
            featureTourScheduledRef.current = false;
            return;
          }
          const seen = await AsyncStorage.getItem(HAS_SEEN_FEATURE_TOUR);
          if (cancelled || seen === 'true' || !isHomeFocusedRef.current) {
            featureTourScheduledRef.current = false;
            return;
          }
          setTourBlocking(true);
          setShowFeatureTour(true);
        }, delayMs);
      });
    };

    (async () => {
      const seen = await AsyncStorage.getItem(HAS_SEEN_FEATURE_TOUR);
      if (cancelled || seen === 'true' || !isHomeFocusedRef.current) {
        return;
      }
      if (featureTourScheduledRef.current) {
        return;
      }
      featureTourScheduledRef.current = true;
      scheduleTour();
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading, setTourBlocking]);

  const handleNavigateToBookingTest = useCallback(
    async (tabIndex: number, focusSearch?: boolean) => {
      if (!ptCode || ptCode === '') {
        showToast('error', t('Kindly select the patient to proceed'));
        return;
      }
      const selectedBranchString = await AsyncStorage.getItem('FirmNo');
      if (hasValidSelectedBranch(selectedBranchString)) {
        navigation.navigate('BookingTest' as never, {
          index: tabIndex,
          ...(focusSearch && {focusSearch: true}),
        });
      } else {
        Alert.alert(
          t('Branch not selected'),
          t('Please select a branch to continue'),
          [{text: t('OK'), onPress: () => navigation.navigate('ManageBranch')}],
        );
      }
    },
    [navigation, t, ptCode],
  );

  const handleNavigation = async (index: any) => {
    const adjustedIndex = parseInt(index) - 1; // Convert to 0-based index
    const screens = ['HealthTips', 'Coupon'];
    if (
      !isNaN(adjustedIndex) &&
      adjustedIndex >= 0 &&
      adjustedIndex < screens.length
    ) {
      navigation.navigate(screens[adjustedIndex]);
    } else {
      console.warn('Invalid index for navigation:', adjustedIndex);
    }
  };

  const fetchCartItems = async () => {
    //  const cart = await getCart();
    setCartItems(cartItems.map((item: any) => item.Service_Code));
  };
  const fetchBanner = async () => {
    try {
      const res = await getBanerApi({}).unwrap();
      setGetBaner(res.Message);
      //setGetBaner(dummyBannerData);
    } catch (error) {
      console.log('Error in fetchBanner:', error);
      // Optionally show user-friendly error notification here
    }
  };

  const loadAllInitialData = async () => {
    setLoading(true);
    try {
      // Wait for all initial data to load
      await Promise.allSettled([
        validation(),
        Patientlist(),
        DefaultReferSelection(),
        fetchUserName(),
        fetchBanner(),
        fetchNormalPackages(),
      ]);
    } catch (error) {
      console.log('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const selfData = getPatientList.find(
    item => item.RelationShip_Code === '000',
  );
  const otherData = getPatientList.filter(
    item => item.RelationShip_Code !== '000',
  );

  const SelfDatafun = async () => {
    const selfDataFun = getPatientList.find(
      item => item.RelationShip_Code === '000',
    );
    setptCode(selfDataFun?.Pt_Code);
    setSelectedPerson(selfDataFun?.RelationShip_Code);
    setSelectedPersonName(selfDataFun?.Pt_Name);
    setSelfptCode(selfDataFun?.Pt_Code);
    setTitle(selfDataFun?.Pt_Title_Desc);
    setPatientDetails(selfDataFun);
    setdefaultselectData(selfDataFun);
    await getFrequentTest(selfDataFun?.Pt_Code);
    await AsyncStorage.setItem('PtCode', JSON.stringify(selfDataFun?.Pt_Code));
    await AsyncStorage.setItem('selectedUser', JSON.stringify(selfDataFun));
  };


  const validation = async () => {
    try {
      const SelectedPtcode: any = await AsyncStorage.getItem('PtCode');
      const selectedUser: any = await AsyncStorage.getItem('selectedUser');

      if (SelectedPtcode === null) {
        // First time - no patient selected
        const storedUserDetails: any = await AsyncStorage.getItem(
          'userDetails',
        );

        if (!storedUserDetails) {
          throw new Error('No user details found in storage.');
        }

        const parsedDetails = JSON.parse(storedUserDetails);

        // Fetch patient list from API
        const getPatientLists = await GetPatientListAPI({
          Username: parsedDetails.UserName,
        });
           if (getPatientLists?.data?.SuccessFlag === "true") {  
            const patientList = getPatientLists?.data?.Message?.[0]?.Patient_Detail || [];
            
            // IMPORTANT: Set the patient list state so it appears in UI
            setgetPatientList(patientList);
            
            const self = Array.isArray(patientList)
                    ? patientList.find(item => item?.RelationShip_Code === '000')
                    : null;
            
            // Do not auto-select a patient when none was chosen by the user.
            setSelectedPerson("");
            setSelectedPersonName("");
            setSelfptCode("");
            setptCode("");
            setTitle("");
            setPatientDetails({});
            setdefaultselectData([]);
            await getFrequentTest("");
            await AsyncStorage.multiRemove(['PtCode', 'selectedUser']);
            setSpecialPackag([]);
          } else {
            setSelectedPerson("");
            setSelectedPersonName("");
            setSelfptCode("");
            setptCode("");
            setTitle("");
            setPatientDetails({});
            setdefaultselectData([]);
            setgetPatientList([]);
            await getFrequentTest("");
          }

  
      } else {
        // If patient is already selected from AsyncStorage
        const parsedPtCode = JSON.parse(SelectedPtcode);
        const AlreadyDataselectedUser: any = await AsyncStorage.getItem('selectedUser');
        const selected = JSON.parse(AlreadyDataselectedUser);
        console.log(selected,"AlreadyDataselectedUser")
        
        setptCode(selected?.Pt_Code);
        setSelectedPerson(selected?.RelationShip_Code);
        setSelectedPersonName(selected?.Pt_Name);
        setSelfptCode(selected?.Pt_Code);
        setTitle(selected?.Pt_Title_Desc);
        setdefaultselectData(selected);
        setPatientDetails(selected);
        await getFrequentTest(selected?.Pt_Code);
        await fetchHomeApi(selected);
      }
    } catch (error) {
      console.log('An error occurred in validation:', error);
    }
  };

  useEffect(() => {
    fetchCartItems();
  }, [cartItems]);

  useFocusEffect(
    React.useCallback(() => {
      const backAction = () => {
        Alert.alert(t('Hold on!'), t('Are you sure you want to go back?'), [
          {
            text: t('Cancel'),
            onPress: () => null,
            style: 'cancel',
          },
          {text: t('Yes'), onPress: () => BackHandler.exitApp()},
        ]);
        return true;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );

  const enhancedData = [
    ...(selfData ? [selfData] : []),
    ...otherData,
    {
      RelationShip_Code: undefined,
      RelationShip_Name: t('Add New Member'),
      Pt_Code: '0',
    },
  ];
  
  const getFrequentTest = async (e: string) => {
    try {
      const resF = await getFrequentApi({Pt_Code: e}).unwrap();
      setGetFrequent(resF.Message);
    } catch (error) {
      setGetFrequent([]);
    }
  };

  const fetchUserName = async () => {
    try {
      const refCode = await GetRefferAPI({
        search: paymentMethod,
        type: 'G',
        code: '',
        refCode: null,
        startIndex: -1,
        pageSize: 100,
        addl_type: null,
      }).unwrap();
      setRefCode(refCode[0]);
      // Try login-based details first
      const loginDetailsString = await AsyncStorage.getItem('userDetails');
      if (loginDetailsString) {
        const loginDetails = JSON.parse(loginDetailsString);
        if (loginDetails?.UserName) {
          setGetBranch(loginDetails?.Branch_Name);
          setUserName(loginDetails?.UserName);
          return;
        }
      }

      // Fallback to signup-based details
      const signUpDetailsString = await AsyncStorage.getItem(
        'userSignUpDetails',
      );
      if (signUpDetailsString) {
        const parsedSignUp = JSON.parse(signUpDetailsString);
        if (typeof parsedSignUp === 'string') {
          setUserName(parsedSignUp);
        } else if (parsedSignUp?.UserName) {
          setUserName(parsedSignUp?.UserName);
        }
      }
    } catch (error) {
      console.log('Error fetching user details:', error);
    }
  };

  const Patientlist = async () => {
    try {
      // Get user details from login or signup
      let username = null;

      const loginDetailsString = await AsyncStorage.getItem('userDetails');
      if (loginDetailsString) {
        const loginDetails = JSON.parse(loginDetailsString);
        if (loginDetails?.UserName) {
          username = loginDetails.UserName;
        }
      }

      if (!username) {
        const signUpDetailsString = await AsyncStorage.getItem(
          'userSignUpDetails',
        );
        if (signUpDetailsString) {
          const parsedSignUp = JSON.parse(signUpDetailsString);
          if (typeof parsedSignUp === 'string') {
            username = parsedSignUp;
          } else if (parsedSignUp?.UserName) {
            username = parsedSignUp.UserName;
          }
        }
      }

      if (!username) {
        console.warn('Username not found in local storage.');
        return;
      }

      // Fetch patient list
      const getPatientLists = await GetPatientListAPI({Username: username});

      if (getPatientLists?.data?.SuccessFlag === 'true') {
        const patientList = getPatientLists?.data?.Message?.[0]?.Patient_Detail || [];
        
        // ALWAYS set the patient list - this is critical for UI display
        setgetPatientList(patientList);
        
        // Only update patient selection if no patient is currently selected
        const currentPtCode = await AsyncStorage.getItem('PtCode');
        const currentSelectedUser = await AsyncStorage.getItem('selectedUser');
        
        // If no patient is selected, keep it unselected until user picks one.
        if (!currentPtCode || !currentSelectedUser) {
          setSelectedPerson("");
          setSelectedPersonName("");
          setSelfptCode("");
          setptCode("");
          setTitle("");
          setdefaultselectData([]);
          setPatientDetails({});
          await getFrequentTest("");
          await AsyncStorage.multiRemove(['PtCode', 'selectedUser']);
          setSpecialPackag([]);
        } else {
          // Patient already selected, verify it still exists in the list
          try {
            const parsedSelectedUser = JSON.parse(currentSelectedUser);
            const parsedPtCode = JSON.parse(currentPtCode);
            const existingPatient = patientList.find(
              (item: any) =>
                item.RelationShip_Code === parsedSelectedUser.RelationShip_Code && 
                item.Pt_Code === parsedPtCode,
            );
            
            // If stored patient is no longer valid, clear selection.
            if (!existingPatient && patientList.length > 0) {
              setSelectedPerson("");
              setSelectedPersonName("");
              setSelfptCode("");
              setptCode("");
              setTitle("");
              setdefaultselectData([]);
              setPatientDetails({});
              await getFrequentTest("");
              await AsyncStorage.multiRemove(['PtCode', 'selectedUser']);
            }
          } catch (e) {
            console.log('Error verifying stored patient:', e);
          }
        }
      } else {
        // API failed, clear the list
        setgetPatientList([]);
      }
    } catch (error) {
      console.log('Error fetching patient list:', error);
      setgetPatientList([]);
    }
  };

const fetchHomeApi = async (input: any) => {
  console.log(input,"API response received");
  
  try {
    const [SelectedFirmNo, SelectedPtcode, selectedUser] = await Promise.all([
      AsyncStorage.getItem('FirmNo'),
      AsyncStorage.getItem('PtCode'),
      AsyncStorage.getItem('selectedUser'),
    ]);

    console.log(SelectedFirmNo, SelectedPtcode, selectedUser,"SelectedFirmNo, SelectedPtcode, selectedUser");

    const firmNo = SelectedFirmNo ? JSON.parse(SelectedFirmNo) : null;
    const selectedPtCode = SelectedPtcode ? JSON.parse(SelectedPtcode) : null;

    // Normalize input to find patient data
    let data: any = {};

    if (Array.isArray(input)) {
      data = input.find(item => item?.RelationShip_Code === '000') || input[0] || {};
    } else if (input && typeof input === 'object') {
      data = input;
    }

    // Fallback to persisted selected patient when refresh is triggered
    // before local state has the latest selected user.
    if ((!data?.Pt_Code || data?.Pt_Code === '') && selectedUser) {
      try {
        data = JSON.parse(selectedUser);
      } catch (parseError) {
        console.log('Failed to parse selected user in fetchHomeApi:', parseError);
      }
    }

    // If still no patient context, clear list and stop gracefully.
    if (!data?.Pt_Code) {
      setSpecialPackag([]);
      return;
    }

    // Use current selected patient (or persisted one) for refetch.
    if (!selectedPtCode || data?.Pt_Code === selectedPtCode || selectedPtCode === data?.Pt_Code) {
      const payload = {
        Service_Type: 'P',
        Client_Type: 'S',
        Ref_Type: 'S',
        Ref_Code: '00000000',
        Firm_No: firmNo,
        Pt_Code: data?.Pt_Code,
        Gender_Code: data?.Pt_Gender_Code,
        Nationality: data?.Pt_Nationality,
        Discount_Percentage: data?.Discount_Percentage,
      };

      const response = await specialPackageApi(payload).unwrap();
      console.log(response, "API response received");
      setSpecialPackag(response?.Message);
    }

  } catch (error) {
    console.log('Error in fetchHomeApi:', error);
    setSpecialPackag([]);
  }
};

  const fetchNormalPackages = async () => {
    const  parsedUser = await AsyncStorage.getItem('selectedUser');
    const parsedUsers = parsedUser ? JSON.parse(parsedUser) : null;
    console.log(parsedUsers, 'parsedUsers');
    try {
      const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
      const parsedSelectedFirmNo = SelectedFirmNo
        ? JSON.parse(SelectedFirmNo)
        : null;
      const obj = {
        Firm_No: parsedSelectedFirmNo,
        Service_Type: 'P',
        Search_Text: '',
        Client_Type: 'S',
        Ref_Type: 'S',
        Ref_Code: '00000000',
        Coverage_Percent: '0',
        Offer_Amount: '',
        Organ_Code: '',
        Start_Index: 0,
        Page_Count: 4,
        ServiceFilter: 'P',
        Nationality:specialPackag.length === 0 ? parsedUsers?.Pt_Nationality : '',
        Gender_Code: specialPackag.length === 0 ? parsedUsers?.Pt_Gender_Code : '',
        Discount_Percentage: specialPackag.length === 0 ? parsedUsers?.Discount_Percentage : '',
        Pt_Code: specialPackag.length === 0 ? parsedUsers?.Pt_Code : '',
      };
      console.log(obj, parsedUsers,specialPackag,'obj');
      const result = await packageAPIReq(obj).unwrap();
      if (
        result?.SuccessFlag === 'false' &&
        result?.Code === 404 &&
        result?.Message?.[0]?.Message === 'No data found.'
      ) {
        setNormalPackages([]);
      } else {
        const raw = result?.Message;
        const message = Array.isArray(raw)
          ? raw
          : raw != null
            ? [raw]
            : [];
        const seenCodes = new Set<string>();
        const dedupedPackages = message.filter((pkg: any) => {
          const code = pkg?.Service_Code;
          console.log(code, 'code');
          if (code == null) {
            return true;
          }
          const key = String(code).trim();
          if (key === '') {
            return true;
          }
          if (seenCodes.has(key)) {
            return false;
          }
          seenCodes.add(key);
          return true;
        });
        setNormalPackages(dedupedPackages);
      }
    } catch (err) {
      console.log('Failed to fetch normal packages:', err);
      setNormalPackages([]);
    }
  };

  const DefaultReferSelection = async () => {
    try {
      if (paymentMethod === 'private') {
        const privateRef = await GetRefferAPI({
          search: paymentMethod,
          type: 'G',
          code: '',
          refCode: null,
          startIndex: -1,
          pageSize: 100,
          addl_type: null,
        }).unwrap(); // Only if GetRefferAPI is from RTK Query

      }
    } catch (error) {
      console.log('Error in DefaultReferSelection:', error);
    }
  };


  const renderItem = ({item}: any) => {
    return (
      <TouchableOpacity
        style={[
          styles.personButton,
          ptCode === item.Pt_Code && styles.personButtonActive,
        ]}
        onPress={() => handlePress(item)}>
        <View style={styles.personButtonContent}>
          <Text
            style={[
              styles.personButtonText,
              ptCode === item.Pt_Code && styles.personButtonTextActive,
            ]}>
            {t(item?.RelationShip_Name?.trim() || '')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const hasValidSelectedBranch = (selectedBranch: string | null) => {
    if (selectedBranch == null) {
      return false;
    }

    const normalizedValue = String(selectedBranch).trim();
    if (
      normalizedValue === '' ||
      normalizedValue === 'null' ||
      normalizedValue === 'undefined'
    ) {
      return false;
    }

    try {
      const parsedValue = JSON.parse(normalizedValue);
      if (parsedValue == null) {
        return false;
      }

      if (typeof parsedValue === 'string' && parsedValue.trim() === '') {
        return false;
      }
    } catch {
      // Keep raw non-empty values valid when not JSON serialized.
      return normalizedValue !== '""';
    }

    return true;
  };

  const handlePress = useCallback(
    async (item: any) => {
      const selectedBranchString = await AsyncStorage.getItem('FirmNo');
      if (hasValidSelectedBranch(selectedBranchString)) {

        if (item?.RelationShip_Code === undefined) {
          navigation.navigate('AddMember');
        } else {
          fetchNormalPackages();
          setSpecialPackagesRefreshed(item);
          setPatientDetails(item);
          await AsyncStorage.setItem('PtCode', JSON.stringify(item?.Pt_Code));
          setSelectedPerson(item?.RelationShip_Code);
          setSelectedPersonName(item?.Pt_Name);
          setTitle(item?.Pt_Title_Desc);
          setptCode(item?.Pt_Code);
          setdefaultselectData(item)
          await getFrequentTest(item?.Pt_Code);
          fetchHomeApi(item)
  
          await AsyncStorage.setItem('selectedUser', JSON.stringify(item));
          clearCart();
          await AsyncStorage.multiRemove(['cart']);
        }
      }else{
        Alert.alert(
            t("Branch not selected"),
            t("Please select a branch to continue"),
            [
              {
                text: t("OK"),
                onPress: () => navigation.navigate("ManageBranch")
              }
            ]
          );
      }
    },
    [
      setSelectedPerson,
      setSelectedPersonName,
      setTitle,
      setptCode,
      getFrequentTest,
    ],
  );

  const handlePayment = async (e: any) => {
    if (e === 'private') {
      const privateRef = await GetRefferAPI({
        search: paymentMethod,
        type: 'G',
        code: '',
        refCode: null,
        startIndex: -1,
        pageSize: 100,
        addl_type: null,
      }).unwrap();

      setPaymentMethod(e);
    } else {
      const resF = await GetRefferAPI({
        search: paymentMethod,
        type: 'I',
        code: '',
        refCode: null,
        startIndex: -1,
        pageSize: 100,
        addl_type: null,
      }).unwrap();
      setPaymentMethod(e);
    }
  };

  const handleNavigateToTestDetails = async item => {
    const selectedBranchString = await AsyncStorage.getItem('FirmNo');
    if (hasValidSelectedBranch(selectedBranchString)) {
      if (ptCode !== '' && ptCode !== undefined) {
        try {
          await AsyncStorage.setItem('PtCode', JSON.stringify(ptCode));
          await AsyncStorage.setItem(
            'selectedUser',
            JSON.stringify(defaultselectData),
          );
          navigation.navigate('TestDetailsScreen' as never, {item});
        } catch (error) {
          console.log('Error saving to AsyncStorage:', error);
          Alert.alert(t('Error'), t('Something went wrong while saving your data.'));
        }
      } else {
        showToast('error', t('Kindly select the patient to proceed'));
      }
    }else{
      Alert.alert(
            t("Branch not selected"),
            t("Please select a branch to continue"),
            [
              {
                text: "OK",
                onPress: () => navigation.navigate("ManageBranch")
              }
            ]
          );
    }
  };

  const handleCheckDuplicates = async (
         item: any,
       ): Promise<{isValid: boolean; message: string}> => {
         try {
           const payload = {
             New_Service_Code: item.Service_Code,
             Service_Reg_Data: cartItems.map(i => ({
               Service_Code: i.Service_Code,
             })),
           };

           const response = await cartDuplicateCheckAPIReq(payload).unwrap();
           const isValid = response.IsDuplicate;
           const message = response.Message;

           return {isValid, message};
         } catch (err: any) {
           const errorMessage =
             err?.data?.Message ||
             'An error occurred while checking duplicates.';
           console.log('Duplicate check error:', errorMessage);
           return {isValid: false, message: errorMessage};
         }
  };

  const handleAddToCart = async (item: any) => {
    if (ptCode !== '' && ptCode !== undefined) {
      const isInCart = cart.includes(item.Service_Code);

      if (isInCart) {
        removeContext(item?.Service_Code);
        await removeFromCart(item?.Service_Code);
        setCartItems(prev =>
          prev.filter(i => i?.Service_Code !== item?.Service_Code),
        );
      } else {
        InteractionManager.runAfterInteractions(() => {
          AsyncStorage.setItem('PtCode', JSON.stringify(ptCode));
          AsyncStorage.setItem(
            'selectedUser',
            JSON.stringify(defaultselectData),
          );
        });

        let allowAdd = true;

        if (cartItems.length >= 1) {
          const {isValid, message} = await handleCheckDuplicates(item);

          if (isValid === 'true') {
          setErrorMessage(message[0]?.Message || 'This item already exists in the cart.');
           setShowErrorModal(true);
            allowAdd = false;
          } else {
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
      }
    } else {
      showToast('error', t('Kindly select the patient to proceed'));
    }
  };

  const DateFormat = (dateString: any) => {
    if (!dateString) return '';

    const parts = dateString.split('/');
    if (parts.length !== 3) return dateString;

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  const fetchAllfunction = useCallback(async () => {
    setLoading(true);
    try {
      const selectedUserString = await AsyncStorage.getItem('selectedUser');
      let latestSelectedUser = defaultselectData;
      if (selectedUserString) {
        try {
          latestSelectedUser = JSON.parse(selectedUserString);
        } catch (parseError) {
          console.log('Failed to parse selectedUser during refresh:', parseError);
        }
      }

      // Wait for all refresh functions to complete
      await Promise.allSettled([
        DefaultReferSelection(),
        fetchUserName(),
        Patientlist(),
        fetchBanner(),
        fetchNormalPackages(),
        fetchHomeApi(latestSelectedUser),
        
      ]);
    } catch (error) {
      console.log('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  }, [defaultselectData]);



  const renderPackageItem = ({item}: any) => {

    const isAlreadySelected = cart.includes(item?.Service_Code);
    const hasProfImage =
      item?.Prof_image && String(item.Prof_image).trim() !== '';
    const showMrp =
      item?.MrpRate != null && Number(item.MrpRate) > item?.Amount;
    const testCount = item?.Tests_Count ?? item?.Test_Count ?? 0;

    return (
      <View style={[styles.cardContainer, {width: packageCardWidth}]}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.cardTouchable}
          onPress={() => handleNavigateToTestDetails(item)}>
          <View style={styles.imageBlock}>
            {hasProfImage ? (
              <Image
                source={{uri: String(item.Prof_image).trim()}}
                style={styles.cardImage}
                resizeMode="stretch"
              />
            ) : (
              <Image
                source={IMAGES.Doctors}
                style={styles.cardImage}
                resizeMode="stretch"
              />
            )}
          </View>
          <View
            style={[
              styles.content,
              {minHeight: packageContentMinHeight},
            ]}>
            <Text style={styles.packageCardTitle} numberOfLines={2}>
              {item?.Suppress_Discount ? (
                <Text style={styles.suppressDiscountStar}>* </Text>
              ) : null}
              {t(item?.Service_Name || '')}
            </Text>

            <View style={styles.subtitleRow}>
              <Text style={styles.subtitle}>
                {t('Samples Included')}
              </Text>

              {testCount > 0 && (
                <View
                  style={[
                    styles.badge,
                    {
                      flexDirection: 'row',
                      justifyContent: 'space-evenly',
                      alignItems: 'center',
                    },
                  ]}>
                  <Microscope size={wp('3.3%')} color="#00071A" />
                  <Text style={styles.badgeText}>{testCount}</Text>
                </View>
              )}
            </View>

            <View style={styles.bottomRow}>
              <View style={styles.priceRow}>
                <RiyalPrice
                  amount={item?.Amount?.toFixed(2)}
                  textStyle={styles.currentPriceText}
                />
                {showMrp && (
                  <View style={styles.mrpWrapper}>
                    <RiyalPrice
                      amount={Number(item.MrpRate).toFixed(2)}
                      textStyle={styles.mrpStrikethrough}
                    />
                  </View>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleAddToCart(item)}
                style={styles.addToCartButton}>
                <Text style={styles.addToCartButtonText}>
                  {isAlreadySelected
                    ? t('Remove')
                    : I18nManager.isRTL
                    ? t('Add To Cart')
                    : t('Add To Cart')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  if (isLoading)
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header screenName="Home" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchAllfunction} />
        }>
    
            <View style={{ flexDirection: 'column', marginTop: 10}}>
            <FlatList
              data={enhancedData}
              extraData={i18n.language}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={renderItem}
              keyExtractor={(item: any, index: number) =>
                `${item?.Pt_Code ?? 'no-code'}-${item?.RelationShip_Code ?? 'rel'}-${index}`
              }
              windowSize={5}
              contentContainerStyle={[
                { paddingBottom: 20, marginTop: width * 0.025 },
                I18nManager.isRTL ? styles.centerSingleCard : undefined,
              ]}
            />

            {PersonName && title && <View style={{ flexDirection: 'column', justifyContent: 'flex-start', rowGap: 10 }}>
              {/* <View style={[styles.packageHeader]}>
                <Text style={styles.sectionTitle}>{t('Who is this for?')}</Text>
              </View> */}
              <View style={[styles.packageHeader]}>
                <Text style={styles.selectionName}>
                  {PersonName && title ? `${t(title || '')}${IS_ARABIC ? '.' : ''}${PersonName}` : ''}
                </Text>
              </View>
            </View>}
            </View>

        {/* <View style={[styles.packageHeader]}>
          <Text style={styles.sectionTitle}>{t('Payer')}</Text>
        </View> */}
        {/* <View style={styles.paymentButtons}> */}
          {/* {['Private', 'Insurance'].map(method => (
            <TouchableOpacity
              key={method}
              disabled={method == 'Insurance'}
              style={[
                styles.paymentButton,
                paymentMethod === method && styles.paymentButtonActive,
              ]}
              onPress={() => handlePayment(method)}>
              <Text
                style={[
                  styles.paymentButtonText,
                  paymentMethod === method && styles.paymentButtonTextActive,
                ]}>
                {t(method)}
              </Text>
            </TouchableOpacity>
          ))} */}
        {/* </View> */}

            <TouchableOpacity
              style={[
                styles.homeSearchContainer,
                //I18nManager.isRTL && {flexDirection: 'row-reverse'},
              ]}
              onPress={() => handleNavigateToBookingTest(0, true)}
              activeOpacity={1}>
              <Image
                source={IMAGES.Search}
                resizeMode="contain"
                style={styles.homeSearchIcon}
              />
              <Text
                style={[
                  styles.homeSearchPlaceholder,
                  {textAlign: 'left'},
                ]}>
                {t('Search for tests or health packages')}
              </Text>
              <TouchableOpacity
                onPress={() => handleNavigateToBookingTest(2)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Image source={IMAGES.GoogleLenIcon} style={{width: 25, height: 25}} />
              </TouchableOpacity>
            </TouchableOpacity>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.homeFilterScroll,
                    I18nManager.isRTL ? {flexGrow: 1, justifyContent: 'flex-start'} : undefined,
                  ]}>
                  {[
                    // {label: t('All'), tabIndex: 0},
                    {label: t('Packages'), tabIndex: 0},
                    {label: t('Individual tests'), tabIndex: 1},
                    {label: t('Upload prescription'), tabIndex: 2},
                  ].map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        setActiveFilterIndex(index);
                        handleNavigateToBookingTest(item.tabIndex);
                      }}
                      style={[
                        styles.homeCategoryButton,
                        activeFilterIndex === index && styles.homeActiveCategory,
                      ]}>
                      <Text
                        style={[
                          styles.homeCategoryText,
                          activeFilterIndex === index && styles.homeActiveCategoryText,
                        ]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                    <View
                      style={getBaner.length === 0 ? {minHeight: hp(18)} : undefined}>
                    <FlatList
                      data={getBaner}
                      extraData={i18n.language}
                      horizontal
                      snapToInterval={BANNER_SNAP_INTERVAL}
                      snapToAlignment="start"
                      decelerationRate="fast"
                      disableIntervalMomentum
                      contentContainerStyle={{paddingEnd: BANNER_CARD_GAP}}
                      showsHorizontalScrollIndicator={false}
                      viewabilityConfig={bannerViewabilityConfig}
                      onViewableItemsChanged={onBannerViewableItemsChanged}
                      renderItem={({item, index}) => (
                        <LinearGradient
                          key={item.BannerCode}
                          colors={[
                            item.BannerBackColor1,
                            item.BannerBackColor2,
                            item.BannerBackColor3,
                          ]}
                          start={
                            I18nManager.isRTL ? {x: 1, y: 0} : {x: 0, y: 0}
                          }
                          end={I18nManager.isRTL ? {x: 0, y: 0} : {x: 1, y: 0}}
                          style={styles.slide}>
                          <View
                            style={[
                              styles.slideRow,
                              I18nManager.isRTL && styles.slideRowRtl,
                            ]}>
                            <Image
                              
                              source={{uri: item.BannerImageUrl}}
                              style={styles.slideImage}
                            />
                            <View style={styles.slideContent}>
                              <Text
                                numberOfLines={2}
                                ellipsizeMode="tail"
                                style={[
                                  styles.slideTitle,
                                  I18nManager.isRTL && styles.slideTextRtl,
                                ]}>
                                {t(item?.BannerHeading || '')}
                              </Text>
                              <Text
                                numberOfLines={2}
                                ellipsizeMode="tail"
                                style={[
                                  styles.slideSubtitle,
                                  I18nManager.isRTL && styles.slideTextRtl,
                                ]}>
                                {t(item?.BannerSubHeading || '')}
                              </Text>
                              <TouchableOpacity
                                style={styles.bookButton}
                                onPress={async () => {
                                  const selectedBranchString = await AsyncStorage.getItem('FirmNo');
                                  if (hasValidSelectedBranch(selectedBranchString)) {
                                    if (ptCode !== '' && ptCode !== undefined) {
                                      if (index === 0) {
                                        navigation.navigate('BookingTest');
                                      } else {
                                        handleNavigation(index);
                                      }
                                      await AsyncStorage.setItem('PtCode', JSON.stringify(ptCode));
                                      await AsyncStorage.setItem('selectedUser', JSON.stringify(defaultselectData));
                                    } else if (index > 0) {
                                      handleNavigation(index);
                                    } else {
                                      showToast('error', t('Kindly select the patient to proceed'));
                                    }
                                  } else {
                                    Alert.alert(
                                      t('Branch not selected'),
                                      t('Please select a branch to continue'),
                                      [{ text: 'OK', onPress: () => navigation.navigate('ManageBranch') }],
                                    );
                                  }
                                }}>
                                <Text style={styles.bookButtonText}>
                                  {item.ButtonText === '' ? t('Book Now') : t(item?.ButtonText || '')}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </LinearGradient>
                      )}
                      keyExtractor={item => item.BannerCode}
                    />
                    <View style={styles.pagination}>
                      {getBaner.map((_, idx) => (
                        <LinearGradient
                          key={idx}
                          colors={activeSlide === idx ? THEME.BUTTON_GRADIENT_COLORS : ['#ccc', '#ccc']}
                          style={[styles.paginationDot]}
                        />
                      ))}
                    </View>
                    </View>
    
   
     
            {/* <View style={[styles.packageHeader]}>
              <Text style={[styles.sectionTitle]}>{t('Frequent Test')}</Text>
            </View>
            {getFrequent.length > 0 ? (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  marginTop: width * 0.025,
                }}>
                {getFrequent.map((test, index) => (
                  <View style={styles.testItem} key={index}>
                    <View
                      style={[
                        styles.testItemInner,
                        {
                          backgroundColor: test.Org_Text_BColor || '#E8FFF3',
                          borderRadius: 25,
                          overflow: 'hidden',
                          justifyContent: 'center',
                          alignItems: 'center',
                        },
                      ]}>
                      <View
                        style={[
                          styles.iconContainer,
                          {
                            backgroundColor: test.Org_Image_BColor || '#87C699',
                            width: 35,
                            height: 35,
                            borderRadius: 20,
                            overflow: 'hidden',
                            justifyContent: 'center',
                            alignItems: 'center',
                          },
                        ]}>
                        <Image
                          source={
                            test.Org_Image !== ''
                              ? {uri: test.Org_Image}
                              : test.Service_Code?.startsWith('P')
                              ? IMAGES.Test
                              : IMAGES.Package
                          }
                          style={{ width: 25, height: 25, resizeMode: 'cover' }}
                        />
                      </View>
                      <Text style={styles.testLabel}>{test.Service_Name}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.noDataContainer}>
                <Image source={IMAGES.NoData} style={styles.noDataImage} />
              </View>
            )} */}
     
        {((ptCode && specialPackag.length > 0) ? specialPackag : normalPackages).length > 0 && (
          <>
              <View style={[styles.packageHeaderSpecial]}>
                <Text style={styles.sectionTitleSpecial}>{t('Health Check Package')}</Text>
                <TouchableOpacity onPress={() => handleNavigateToBookingTest(0)}>
                  <Text style={styles.viewMore}>{t('View More')}</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={ptCode && specialPackag.length > 0 ? specialPackag : normalPackages}
                extraData={i18n.language}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={renderPackageItem}
              keyExtractor={(item, index) =>
                `${item?.Service_Code ?? 'no-service'}-${index}`
              }
                contentContainerStyle={[
                  { paddingBottom: 70, marginTop: width * 0.025 },
                  (ptCode && specialPackag.length > 0 ? specialPackag : normalPackages).length === 1 && I18nManager.isRTL ? styles.centerSingleCard : undefined,
                ]}
              />
          </>
        )}
        <ErrorModal
          visible={showErrorModal}
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />
      </ScrollView>
      <FirstInstallFeatureTour
        visible={showFeatureTour}
        onComplete={handleFeatureTourComplete}
      />
    </SafeAreaView>
  );
};

export default HomeScreen;
const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingHorizontal: width * 0.04,
    paddingTop: Platform.OS === 'ios' ? 15 : 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    marginTop: 15,
    borderColor: '#EFF2F5',
    borderWidth: 1,
  },
  homeSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EFF2F5',
    borderRadius: wp('6%'),
    marginTop: width * 0.03,
    padding: hp('1.2%'),
  },
  homeSearchIcon: {
    width: wp('6%'),
    height: wp('6%'),
    marginHorizontal: wp('2%'),
  },
  homeSearchPlaceholder: {
    flex: 1,
    fontSize: wp('3%'),
    color: '#7E8299',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  homeFilterScroll: {
    paddingBottom: hp('1%'),
    paddingTop: hp('1.5%'),
  },
  homeCategoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: hp('1.5%'),
    borderRadius: wp('8%'),
    backgroundColor: COLOR.WHITE_COLOR,
    borderWidth: 1,
    borderColor: COLOR.BORDER_COLOR,
    marginEnd: wp('2.5%'),
  },
  homeActiveCategory: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  homeCategoryText: {
    fontSize: wp('3%'),
    color: '#3F4254',
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    lineHeight: 18,
  },
  homeActiveCategoryText: {
    color: '#fff',
    fontSize: wp('3%'),
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    lineHeight: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 16,
    color: '#7E8299',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  searchIcon: {
    tintColor: '#82869D',
    width: 16,
    height: 16,
    marginHorizontal: 6,
    resizeMode: 'contain',
  },
  pagination: {flexDirection: 'row', justifyContent: 'center', marginTop: 10},
  paginationDot: {width: 8, height: 8, borderRadius: 100, marginHorizontal: 3},
  sectionTitle: {
    color: '#00071A',
    fontSize: wp('4.5%'),
    fontWeight: 'medium',
    // marginVertical: 6,
    marginTop: width * 0.03,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  personButton: {
    flexDirection: 'row',
    borderRadius: 100,
    backgroundColor: COLOR.WHITE_COLOR,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLOR.BORDER_COLOR,
    marginRight: 4,
    // marginHorizontal: 4,
  },
  personButtonActive: {backgroundColor: COLOR.PRIMARY_BUTTON_COLOR},
  personButtonText: {
    fontSize: wp('3.5%'),
    color: '#3F4254',
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  personButtonTextActive: {color: '#fff'},
  personButtonContent: {flexDirection: 'row', alignItems: 'center'},
  addIcon: {
    width: 10,
    height: 10,
    resizeMode: 'contain',
    marginRight: 4,
    tintColor: '#3F4254',
  },
  selectionName: {
    flexDirection: 'row',
    alignItems: 'center',
    fontWeight: '500',
    fontSize: wp('3.5%'),
    marginBottom: width * 0.03,
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  // selectionName: {
  //   fontWeight: '500',
  //   fontSize: 16,
  //   marginHorizontal: 8,
  //   padding: 3,
  //   color: COLOR.PRIMARY_BUTTON_COLOR,
  //   fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  // },
  paymentButtons: {
    flexDirection: 'row',
    marginBottom: width * 0.03,
    marginTop: width * 0.025,
  },
  paymentButton: {
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 100,
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    marginHorizontal: 4,
  },
  paymentButtonActive: {backgroundColor: COLOR.PRIMARY_BUTTON_COLOR},
  paymentButtonText: {
    fontSize: wp('3.5%'),
    color: '#3F4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  paymentButtonTextActive: {color: '#fff'},
  // testContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: ITEM_MARGIN },
  // testItemInner: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 100, shadowColor: '#000', elevation: 2 },
  // iconContainer: { width: 20, height: 20, borderRadius: 100, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  iconImage: {width: 26, height: 26, resizeMode: 'contain', borderRadius: 22},
  // testLabel: { fontSize: 14, color: '#3F4254', fontWeight: '500', fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium },
  packageSection: {paddingVertical: wp('2%')},
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: wp('2%'),
    marginTop: width * 0.0,
  
  },
  packageHeaderSpecial: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: wp('2%'),
   // marginTop: width * 0.10,

  },
  sectionTitleSpecial: {
    color: '#00071A',
    fontSize: wp('4%'),
    fontWeight: 'medium',
    // marginVertical: 6,
    //marginTop: width * 0.03,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  viewMore: {
    paddingVertical: wp('1%'),
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3.5%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  packageCard: {
    width: screenWidth * 0.6,
    padding: 15,
    borderRadius: 6,
    marginRight: 12,
    backgroundColor: '#C8DFFF',
    // Shadow for iOS
    shadowColor: '#000000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 6,
    // Elevation for Android
    elevation: 4,
  },
  recommendedBadge: {
    position: 'absolute',
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    padding: 3,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    alignSelf: 'flex-end',
  },
  recommendedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  contentContainer: {flex: 1, columnGap: 3},
  packageCardTitle: {
    width: '100%',
    fontSize: wp('4.7%'),
    letterSpacing: 0,
    fontWeight: '600',
    color: '#00071A',
    marginBottom: wp('1%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  suppressDiscountStar: {
    color: 'red',
    fontWeight: '700',
  },
  sampleInfo: {flexDirection: 'row'},
  sampleText: {
    fontSize: wp('3%'),
    color: '#3F4254',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    marginTop: width * 0.01,
  },
  testCountContainer: {
    flexDirection: 'row',
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    marginVertical: 8,
    borderRadius: 100,
    paddingHorizontal: 6,
  },
  timeText: {
    fontSize: wp('2%'),
    color: '#00071A',
    fontWeight: 'regular',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: height * 0.02,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  priceContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  riyalIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
    
  },
  price: {
    justifyContent:"center",
    // backgroundColor:"red",
    flexDirection:"row",
    fontSize: wp('4%'),
    fontWeight: '700',
    marginRight: 6,
    color: '#000000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    alignItems:'center'
  },
  originalPrice: {
    fontSize: 12,
    color: '#000000',
    textDecorationLine: 'line-through',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  addButton: {
    borderRadius: 100,
    width: width * 0.25,
    height: width * 0.1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: wp('3%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  // slideCard: { marginTop: 15, flexDirection: 'row', borderRadius: 10, marginRight: 12, maxWidth: screenWidth * 0.85, minWidth: 260, },
  // slideImage: { width: 90, height: 110, resizeMode: 'contain' },
  // slideContent: { flex: 1, justifyContent: 'center', padding: 8 },
  doctorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    flexWrap: 'wrap',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  doctorSubtitle: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FFFFFF',
    marginTop: 3,
    flexWrap: 'wrap',
  },
  // bookButton: {
  //     backgroundColor: '#EFF2F5',
  //     paddingVertical: 4,
  //     paddingHorizontal: 10,
  //     borderRadius: 100,
  //     alignSelf: 'flex-start',
  //     marginTop: 3
  // },
  // bookButtonText: {
  //     color: COLOR.PRIMARY_BUTTON_COLOR,
  //     fontWeight: '600',
  //     fontSize: 10,
  //     fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
  // },
  slide: {
    width: BANNER_CARD_WIDTH,
    height: width - hp('80%'),
    borderRadius: wp('3%'),
    overflow: 'hidden',
    padding: wp('2%'),
    marginEnd: BANNER_CARD_GAP,
    marginVertical: hp('1.5%'),
  },
  slideRow: {flexDirection: 'row', alignItems: 'center'},
  slideRowRtl: {flexDirection: 'row-reverse'},
  slideImage: {width: wp('35%'), height: wp('35%'), resizeMode: 'stretch'},
  slideContent: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: wp('2%'),
    marginHorizontal: wp('1%'),
    paddingHorizontal: wp('1.5%'),
    paddingVertical: 4,
  },
  slideTitle: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: wp('1%'),
    flexWrap: 'wrap',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textAlign: 'left',
  },
  slideSubtitle: {
    fontSize: wp('3%'),
    color: '#f0f0f0',
    marginBottom: wp('3%'),
    flexWrap: 'wrap',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    textAlign: 'left',
  },
  slideTextRtl: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bookButton: {
    backgroundColor: '#fff',
    paddingVertical: hp('1%'),
    paddingHorizontal: wp('4%'),
    borderRadius: wp('5%'),
    alignSelf: I18nManager.isRTL ? 'flex-end' : 'flex-start',
    marginBottom: 10,
  },
  bookButtonText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  frequentTests: {paddingHorizontal: wp('2%'), flexWrap: 'wrap-reverse'},
  testItem: {
    marginRight: wp('1.5%'),
    marginVertical: hp('.5%'),
    flexDirection: 'row',
  },
  testItemInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: hp('0.8%'),
    paddingHorizontal: wp('1.5%'),
    borderRadius: wp('8%'),
  },
  iconContainer: {
    width: wp('8%'),
    height: wp('8%'),
    borderRadius: wp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp('1%'),
    overflow: 'hidden',
  },
  testLabel: {
    fontSize: wp('3%'),
    color: '#3f4254',
    fontWeight: 'medium',
    lineHeight: 18,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  testName: {fontSize: wp('3%'), color: '#333', textAlign: 'center'},
  noDataContainer: {
    flex: 1,
    marginTop: width * 0.025,
    justifyContent: 'center',
    alignItems: 'center',
    height: 150, // or use Dimensions.get('window').height * 0.4, etc.
  },
  noDataImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
  },
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  centerSingleCard: {
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
  cardContainer: {
    marginTop: 15,
    marginRight: 20,
    marginLeft: 5,
    marginBottom: 4,
    backgroundColor: '#fff',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    overflow:Platform.OS === 'ios' ? 'visible' : 'hidden',
  },
  cardTouchable: {
    flexDirection: 'column',
  },
  imageBlock: {
    marginHorizontal: 7,
    marginTop: 7,
    marginBottom: 4,
    aspectRatio: 1.75,
    backgroundColor: '#f0f0f0',
    padding: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    resizeMode: 'stretch',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 4,
  },
  subtitle: {
    fontSize: wp('3.3%'),
    color: '#6B7280',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontWeight: '400',
    letterSpacing: 0,
    textAlign: 'center',
  },
  badge: {
    width: wp('13%'),
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: wp('3%'),
    color: '#00071A',
    fontWeight: '400',
    fontFamily: FONT_FAMILY?.fontFamilyAnekLatinRegular,
    letterSpacing: 0,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  currentPriceText: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#000',
  },
  mrpWrapper: {
    marginLeft: 8,
  },
  mrpStrikethrough: {
    textDecorationLine: 'line-through',
    fontSize: 13,
    color: '#888',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
  },
  addToCartButton: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 38,
  },
  addToCartButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
});
