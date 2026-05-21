import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Image,
  ScrollView,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useGetPatientListMutation} from '../redux/service/Get_Patient_List';
import {useGetTestPatientlistMutation} from '../redux/service/Get_Patient_Test_List ';
import {useGetTrendsMutation} from '../redux/service/Get_Patient_Trends';
import {showToast} from '../utils/toastService';
import Header from '../components/Common/Header';
import {IMAGES} from '../utils/SharedImages';
import Treand from '../components/Common/Treand';
import TableComponent from '../components/Common/TableComponent';
import Orientation from 'react-native-orientation-locker';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {FONT_FAMILY, FONT_SIZE, COLOR} from '../utils/Constants';
import NoDataComponent from '../components/Common/NoDataComponent';
import {useTranslation} from 'react-i18next';
import DynamicDropdown from '../components/Common/DynamicDropdown';

const TrendScreen = () => {
    const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [GetPatientListAPI] = useGetPatientListMutation();
  const [GetPatientListTestAPI] = useGetTestPatientlistMutation();
  const [GetTrendsAPI] = useGetTrendsMutation();
  const animatedValue = new Animated.Value(0);
  const [patientList, setPatientList] = useState([]);
  const [PatienTestData, setPatienTestData] = useState([]);
  const [trendData, setTrendData] = useState([]);
    const [reference, setReference] = useState([]);
  const [PtCode, setPtCode] = useState('');
  const [testCode, setTestCode ] = useState('');
  const [userName, setUsername] = useState('');
  const [selectedView, setSelectedView] = useState('chart'); // 'chart' or 'table'
  const [isLandscape, setIsLandscape] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const toggleOrientation = () => {
    if (isLandscape) {
      Orientation.lockToPortrait();
      setIsLandscape(false);
    } else {
      Orientation.lockToLandscape();
      // Small delay to ensure orientation change completes before showing modal
      setTimeout(() => {
        setIsLandscape(true);
      }, 100);
    }
  };

  const fetchPatientList = async () => {
    try {
      setLoading(true);
      const storedUserDetails: any = await AsyncStorage.getItem('userDetails');
      if (!storedUserDetails) {
        throw new Error('No user details found in AsyncStorage');
      }

      const parsedDetails = JSON.parse(storedUserDetails);
      setUsername(parsedDetails.UserName);
      const response = await GetPatientListAPI({
        Username: parsedDetails.UserName,
      });
      setLoading(false);
      console.log(
        response?.data?.Message?.[0]?.Patient_Detail,
        'getPatientLists',
      );
      console.log(response?.data?.Message?.[0]?.Patient_Detail, 'getPatientLists');
      setPatientList(response?.data?.Message?.[0]?.Patient_Detail); // update your state here
    } catch (err: any) {
      console.log('Error fetching patient list:', err);
      setPatientList([]);
      setLoading(false);
      // To reset when API Fails
      setPtCode('');
      setTestCode('');
    }
  };

  const fetchPatientTestList = async item => {
    setLoading(true);
    const payload = {
      Mode: 'T',
      Pt_Code: item.Pt_Code,
      Test_Code: null,
      Test_Sub_Code: null,
      UserType: 'P',
      UserName: userName,
    };
    try {
      const response = await GetPatientListTestAPI(payload).unwrap();
      setLoading(false);
      setPatienTestData(response.Message);
    } catch (err) {
      console.log('Error fetching test patient list:', err);
      setLoading(false);
      setTrendData([]);
      showToast(
        'error',
        err?.data?.Message?.[0]?.Message || 'Something went wrong',
      );
      setPatienTestData([]);
    }
  };

  const fetchTrends = async item => {
    setLoading(true);
    const payload = {
      Mode: 'V',
      Pt_Code: PtCode,
      Test_Code: item?.Test_Code,
      Test_Sub_Code: item?.Test_Sub_Code,
      UserType: 'P',
      UserName: userName,
    };

    try {
      const response = await GetTrendsAPI(payload).unwrap();
      console.log('Trends API Response:', response);
      setTrendData(response?.Message?.[0]?.Result_Detail);
      setReference(response?.Message?.[0]?.Ref_value);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching trends:', err);
      setLoading(false);
    }
  };

    useFocusEffect(
    React.useCallback(() => {
         fetchPatientList();
         // Ensure portrait orientation when screen is focused
         Orientation.lockToPortrait();
         return () => {
           Orientation.lockToPortrait();
         };
    }, []),
  );


  useEffect(() => {
    fetchPatientList();
    // Cleanup on unmount
    return () => {
      Orientation.lockToPortrait();
    };
  }, []);

  function formatDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') {
      return {label: 'Invalid', dateFormatted: 'Invalid Date'};
    }

    const [day, month, year] = dateStr.split('/').map(Number);
    if (!day || !month || !year) {
      return {label: 'Invalid', dateFormatted: 'Invalid Date'};
    }

    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const suffix = d => {
      if (d > 3 && d < 21) {return 'th';}
      switch (d % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };
    return {
      label: months[month - 1],
      dateFormatted: `${day}${suffix(day)} ${months[month - 1]} ${year}`,
    };
  }

  const TreandData = {
    labels: [],
    datasets: [
      {
        data: [],
        dates: [],
      },
    ],
  };



  if (Array?.isArray(trendData)) {
    trendData?.forEach(entry => {
      const {Sid_Date, Result} = entry;
      const numericResult = Number(Result);
      if (isNaN(numericResult)) {return;}

      const {label, dateFormatted} = formatDate(Sid_Date);
      TreandData.labels.push(Sid_Date);
      TreandData.datasets[0].data.push(numericResult);
      TreandData.datasets[0].dates.push(dateFormatted);
    });
  }

  useEffect(() => {
    // Animation for chart rendering
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const onSelectPatient = (item, fildName) => {
    if (fildName === 'PtCode') {
      console.log(item, 'item');
      fetchPatientTestList(item);
      // To reset Chart and table data as patient change.
      setTrendData([]);
      setReference([]);
      setTestCode('');
    }
    if (fildName === 'testCode') {
      fetchTrends(item);
    }
  };

  if (isLoading)
    {return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );}

  return (
    <SafeAreaView style={styles.container}>
      <Modal 
        visible={isLandscape} 
        animationType="none" 
        transparent={false}
        supportedOrientations={['landscape']}
        onRequestClose={toggleOrientation}>
        <View style={[
          styles.landscapeContainer,
          Platform.OS === 'ios' && {
            // In landscape mode, safe areas are on left/right sides for notched devices
            // Use the larger of top/left and bottom/right to handle both orientations
            paddingTop: 0,
            paddingBottom: 0,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          }
        ]}>
          <ScrollView 
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 70 }}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
            bounces={true}>
            {selectedView === 'chart' ? (
              TreandData &&
              TreandData.labels &&
              TreandData.labels.length > 0 &&
              TreandData.datasets &&
              TreandData.datasets[0]?.data?.length > 0 ? (
                <Treand data={TreandData} isLandscape={isLandscape} reference={null}/>
              ) : (
                <View style={styles.noDataContainer}>
                  <Text>{t('No data available')}</Text>
                </View>
              )
            ) : (
              <TableComponent tableData={trendData} reference={reference}  />
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.landscapeBackButton}
            onPress={toggleOrientation}>
            <Text style={styles.landscapeBackButtonText}>{t('Back')}</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <View style={styles.header}>
        <Header screenName={t('Trend')} />
      </View>

      <View style={styles.locationBadge}>
        {/* <Text style={styles.locationText}>BioLine</Text> */}
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} >
      <DynamicDropdown
          renderLabelTitle={t('Patient')}
          placeholder={t('Select a Patient')}
          isPatient={true}
          dropdownData={patientList}
          labelField={'Pt_Name'}
          valueField={'Pt_Code'}
          field={'PtCode'}
          onSelect={onSelectPatient}
          onSelectOption={setPtCode}
          selectedOption={PtCode}
          labelStyle={styles.dropdownPrimaryColor}
          focusedDropdownStyle={styles.dropdownContainerFocusedStyle}
          containerStyle={styles.dropdownContainerStyle}
          propContainerStyle={styles.trendDropdownInputStyle}
          propSelectedTextStyle={styles.trendDropdownTextStyle}
          propPlaceholderStyle={styles.trendDropdownTextStyle}
        />
      <DynamicDropdown
          renderLabelTitle={t('Test')}
          placeholder={t('Select a Test')}
          isPatient={false}
          dropdownData={PatienTestData}
          labelField={'Test_Name'}
          valueField={'Test_Code'}
          field={'testCode'}
          onSelect={onSelectPatient}
          onSelectOption={setTestCode}
          selectedOption={testCode}
          labelStyle={styles.dropdownPrimaryColor}
          focusedDropdownStyle={styles.dropdownContainerFocusedStyle}
          containerStyle={styles.dropdownContainerStyle}
          propContainerStyle={styles.trendDropdownInputStyle}
          propSelectedTextStyle={styles.trendDropdownTextStyle}
          propPlaceholderStyle={styles.trendDropdownTextStyle}
        />
      <View style={styles.actionButtons}>
        {/* Chart Button */}
        <TouchableOpacity
          style={[
            styles.actionButton,
            // selectedView === 'chart' && styles.activeButton
          ]}
          onPress={() => setSelectedView('chart')}>
          <View
            style={[
              styles.actionButtonInner,
              selectedView === 'chart' && styles.actionButtonSecondary,
            ]}>
            <Image
              source={IMAGES.chart}
              style={[
                styles.dropdownIcon,
                selectedView === 'chart' && {tintColor: 'white'},
              ]}
            />
          </View>
        </TouchableOpacity>

        {/* Table Button */}
        <TouchableOpacity
          style={[
            styles.actionButton,
          ]}
          onPress={() => setSelectedView('table')}>
          <View
            style={[
              styles.actionButtonInner,
              selectedView === 'table' && styles.actionButtonSecondary,
            ]}>
            <Image
              source={IMAGES.clipboard}
              style={[
                styles.dropdownIcon,
                selectedView === 'table' && {tintColor: 'white'},
              ]}
            />
          </View>
        </TouchableOpacity>

        {selectedView === 'chart' && <TouchableOpacity
          style={[styles.actionButton]}
          disabled={trendData.length > 0 ? false : true}
          // onPress={() => setSelectedView('table')}
          onPress={toggleOrientation}>
          <View
            style={[
              styles.actionButtonInner,
              isLandscape && styles.actionButtonSecondary,
            ]}>
            <Image
              source={IMAGES.orientation}
              style={[styles.dropdownIcon, isLandscape && {tintColor: 'white'}]}
            />
          </View>
        </TouchableOpacity>}
      </View>

      {selectedView === 'chart' ? (
        TreandData &&
        TreandData.labels &&
        TreandData.labels.length > 0 &&
        TreandData.datasets &&
        TreandData.datasets[0]?.data?.length > 0 ? (
          <Treand data={TreandData} isLandscape={isLandscape} reference={reference} />
        ) : (
           <NoDataComponent/>
        )
      ) : trendData.length > 0 ? (
        <TableComponent tableData={trendData} reference={reference} />
      ) : (
        <NoDataComponent/>
      )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
        // backgroundColor: 'green',
          // marginHorizontal:20,
  },
  dropdownContainer: {

  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between', // Puts Text on left, Image on right
  paddingHorizontal: 10,
  paddingVertical: 12,
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 5,
  marginHorizontal:20,
  marginBottom:20,
  borderStyle: 'dashed',
},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  locationBadge: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    marginLeft: 4,
    fontWeight: '600',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    // justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  activeButton: {
    backgroundColor: '#FFA500', // orange or any color to highlight selection
    borderColor: '#FF8C00',
    borderWidth: 1,
  },
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},

  dropdownIcon: {
    marginTop:5,
    width: 18,
    height: 18,
    tintColor: '#82869D',
    resizeMode: 'contain',
  },
  dropdownText: {
    fontSize: FONT_SIZE.M,
    fontFamily:FONT_FAMILY.fontFamilyAnekLatinMedium,
    color:'#3f4254',
  },
  actionButtons: {
    flexDirection: 'row',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  actionButton: {
    marginRight: 12,
  },
  actionButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  chartContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: 150,
  },
  tooltipValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tooltipDate: {
    color: '#fff',
    fontSize: 12,
  },
  verticalLine: {
    position: 'absolute',
    top: 30,
    width: 1,
    height: 240,
    backgroundColor: '#666',
    borderStyle: 'dashed',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  activeNavItem: {
    transform: [{translateY: -15}],
  },
  activeNavIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4834d4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  Trendcontainer: {
    //width: height, // because landscape width = portrait height
    // height: width,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{rotate: '90deg'}],
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dropdownPrimaryColor: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
  dropdownContainerFocusedStyle: {
    borderColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  dropdownContainerStyle: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  trendDropdownInputStyle: {
    minHeight: 56,
    paddingTop: 10,
    //paddingBottom: 4,
  },
  trendDropdownTextStyle: {
    lineHeight: 22,
    includeFontPadding: true,
  },
  landscapeContainer: {
    flex: 1,
    backgroundColor: '#fff',
    width: '100%',
    height: '100%',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  landscapeBackButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 100,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    zIndex: 1000,
  },
  landscapeBackButtonText: {
    textAlign: 'center',
    color: 'white',
  },
});

export default TrendScreen;
