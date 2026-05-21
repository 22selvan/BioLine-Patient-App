import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageSourcePropType,
  Dimensions,
  FlatList,
  RefreshControl,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import IndividualtestsSection from './IndividualtestsSection';
import CustomImage from './CustomImage';
import {COLOR, FONT_FAMILY, THEME} from '../../utils/Constants';
import {useOrganMutation} from '../../redux/service/OrganListService';
import {usePackageMutation} from '../../redux/service/PackageListService';

import {useTranslation} from 'react-i18next';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import {createShimmerPlaceholder} from 'react-native-shimmer-placeholder';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
const PAGE_SIZE = 100;

const screenWidth = Dimensions.get('window').width;
const circleSize = wp('18%');
const circleRadius = circleSize / 2;
const gradientBorderWidth = 3;
const gradientWrapperRadius = circleRadius + gradientBorderWidth;

interface CategoryIconItem {
  Org_Desc: string;
  color: string;
  icon: ImageSourcePropType;
  Image_Path: string;
  Org_Code: string;
}

interface TestsComponentProps {
  searchText: string;
}

const TestsComponent: React.FC<TestsComponentProps> = ({
  searchText,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<CategoryIconItem[]>([]);
  const [organAPIReq] = useOrganMutation();
  const [packageAPIReq] = usePackageMutation();

  const [organList, setOrganList] = useState<CategoryIconItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [individualTestPackage, setIndividualTestPackage] = useState<{Organ_Code?: string}[]>([]);
  const [testLoading, setTestLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [organCodeString, setOrganCodeString] = useState('');
  const {t} = useTranslation();
  const [debouncedSearchText, setDebouncedSearchText] = useState(searchText);
  const isFetchingMoreRef = useRef(false);
  const requestVersionRef = useRef(0);

  console.log(organList,"individualTestPackage");

  const fetchOrganList = useCallback(async () => {
    try {
      const result = await organAPIReq({ServiceType: 'T'}).unwrap();
      console.log(result?.Message, 'fetch organ');
      setOrganList(result?.Message || []);
      const organCodeString = result?.Message?.map((item: any) => item?.Org_Code).join(',');
      //await fetchOrganList1(0, PAGE_SIZE, organCodeString, searchText, false);
      setOrganCodeString(organCodeString);
    } catch (err) {
      console.log('Failed to fetch organ list:', err);
      setOrganList([]);
    } finally {
      setLoading(false);
    }
  }, [organAPIReq]);

  useEffect(() => {
    fetchOrganList();
  }, [fetchOrganList]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 100);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchOrganList1 = useCallback(async (
    page: number,
    pageCount: number,
    orgCodeString: string,
    searchValue: string,
    append = false,
  ) => {
    const requestVersion = ++requestVersionRef.current;
    console.log(requestVersion,"requestVersion");
    if (append) {
      setLoadingMore(true);
      isFetchingMoreRef.current = true;
    } else {
      setTestLoading(true);
    }
    try {
      const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
      const parsedSelectedFirmNo = SelectedFirmNo
        ? JSON.parse(SelectedFirmNo)
        : null;

      const selectedUser: any = await AsyncStorage.getItem('selectedUser');
      
      const parsedUser = selectedUser ? JSON.parse(selectedUser) : null;
       console.log(parsedUser,"eeeeeeeeeeee")
      const request_body = {
              Firm_No: parsedSelectedFirmNo,
              Service_Type: 'T',
              Search_Text: searchValue,
              Client_Type: 'S',
              Ref_Type: 'S',
              Ref_Code: '00000000',
              Coverage_Percent: '0',
              Offer_Amount: '1',
              Organ_Code: orgCodeString,
              Start_Index: page * pageCount,
              Page_Count: pageCount,
              Gender_Code: parsedUser?.Pt_Gender_Code,
              ServiceFilter: 'T',
              Nationality: parsedUser?.Pt_Nationality,
              Discount_Percentage: parsedUser?.Discount_Percentage,
            };
            console.log(request_body,"request_body");
      const result = await packageAPIReq(request_body).unwrap();

      let fetchedData: any[] = [];
      if (
        result?.SuccessFlag === 'false' &&
        result?.Code === 404 &&
        result?.Message?.[0]?.Message === 'No data found.'
      ) {
        fetchedData = [];
      } else {
        fetchedData = result?.Message || [];
      }

      if (requestVersion !== requestVersionRef.current) {
        return;
      }

      setIndividualTestPackage(prev =>
        append ? [...prev, ...fetchedData] : fetchedData,
      );
      setCurrentPage(page);
      setHasMore(fetchedData.length > 0);
    } catch (err) {
      console.log('Failed to fetch organ list:', err);
      if (!append) {
        setIndividualTestPackage([]);
      }
    } finally {
      if (append) {
        setLoadingMore(false);
        isFetchingMoreRef.current = false;
      } else {
        setTestLoading(false);
      }
    }
  }, [packageAPIReq]);

  const resetAndFetchTests = useCallback(
    async (
      searchValue: string,
      categories: CategoryIconItem[],
    ) => {
      const activeOrgCodes = categories?.map((item: any) => item?.Org_Code);
      const orgCodeString =
        categories?.length > 0 ? activeOrgCodes?.join(',') : '';
      setHasMore(true);
      setCurrentPage(0);
      await fetchOrganList1(0, PAGE_SIZE, orgCodeString, searchValue, false);
    },
    [fetchOrganList1],
  );

  useFocusEffect(
    useCallback(() => {
      resetAndFetchTests(debouncedSearchText, selectedCategories);
    }, [debouncedSearchText, selectedCategories, resetAndFetchTests]),
  );

  const handleLoadMore = useCallback(async () => {
    if (isFetchingMoreRef.current || loadingMore || testLoading || !hasMore) {
      return;
    }
    const activeOrgCodes = selectedCategories?.map((item: any) => item?.Org_Code);
    const orgCodeString =
      selectedCategories?.length > 0 ? activeOrgCodes?.join(',') : '';
      console.log(currentPage + 1,"currentPage + 1");
      console.log(PAGE_SIZE,"PAGE_SIZE");
      console.log(orgCodeString,"orgCodeString");
      console.log(debouncedSearchText,"debouncedSearchText");
      console.log(true,"true");
    await fetchOrganList1(
      currentPage + 1,
      PAGE_SIZE,
      orgCodeString ,
      debouncedSearchText,
      true,
    );
  }, [
    currentPage,
    debouncedSearchText,
    fetchOrganList1,
    hasMore,
    loadingMore,
    selectedCategories,
    testLoading,
  ]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchOrganList(),
      resetAndFetchTests(debouncedSearchText, selectedCategories),
    ]);
    setRefreshing(false);
  }, [debouncedSearchText, fetchOrganList, resetAndFetchTests, selectedCategories]);

  const toggleCategorySelection = (item: CategoryIconItem) => {
    const isSelected = selectedCategories.some(
      (cat: any) => cat.Org_Desc === item.Org_Desc,
    );
    let updated;
    if (isSelected) {
      updated = selectedCategories.filter(
        (cat: any) => cat.Org_Desc !== item.Org_Desc,
      );
    } else {
      updated = [...selectedCategories, item];
    }
    setSelectedCategories(updated);
  };

  const filteredIndividualTestPackageList = useMemo(() => {
    const groupedByOrganTest: {
      [key: string]: {
        Organ_Code: string;
        Organ_Name: string;
        data: any;
      };
    } = {};
    const validOrganCodes = new Set(
      (organList || [])
        .map(item => item?.Org_Code)
        .filter((code): code is string => Boolean(code)),
    );
    for (let i = 0; i < organList?.length; i++) {
      groupedByOrganTest[organList?.[i]?.Org_Code] = {
        Organ_Code: organList?.[i]?.Org_Code,
        Organ_Name: organList?.[i]?.Org_Desc || 'Others',
        data: individualTestPackage?.filter(
          data => data?.Organ_Code === organList?.[i]?.Org_Code,
        ),
      };
    }
    const uncategorizedTests = (individualTestPackage || []).filter(
      data => !data?.Organ_Code || !validOrganCodes.has(data?.Organ_Code),
    );
    const sectionTestList = Object?.values(groupedByOrganTest || {}).map(
      (group: any) => ({
        title: group.Organ_Name,
        data: [group.data],
      }),
    );
    if (uncategorizedTests.length > 0) {
      sectionTestList.push({
        title: t('Non categorized'),
        data: [uncategorizedTests],
      });
    }
    return sectionTestList?.filter(data => data?.data?.[0]?.length > 0);
  }, [individualTestPackage, organList]);
  const renderOrganShimmer = () => (
    <ScrollView
      horizontal
      style={styles.iconRow}
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}>
      {Array.from({length: 6}).map((_, index) => (
        <View key={index} style={[styles.iconContainer, {marginBottom: 10}]}>
          <ShimmerPlaceholder
            style={[styles.iconCircle, {borderRadius: circleRadius}]}
            shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
            autoRun
          />
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View>
      {loading || organList.length === 0 ? (
        renderOrganShimmer()
      ) : (
        <FlatList
          keyExtractor={(item, index) => `organ-${item?.Org_Code}-${index}`}
          data={organList}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{padding: 10}}
          horizontal
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({item, index}) => {
            const isSelected = selectedCategories.some(
              (cat: any) => cat?.Org_Code === item?.Org_Code,
            );
            const circleContent = (
              <>
                <CustomImage
                  uri={item?.Image_Path}
                  style={{
                    width: screenWidth * 0.09,
                    height: screenWidth * 0.09,
                  }}
                  tintColor={COLOR.PRIMARY_BUTTON_COLOR}
                />
                <Text numberOfLines={1} style={styles.iconLabel}>
                  {t(item?.Org_Desc)}
                </Text>
              </>
            );
            return (
              <TouchableOpacity
                key={index}
                onPress={() => toggleCategorySelection(item)}
                activeOpacity={0.8}>
                {isSelected ? (
                  <View style={styles.gradientBorderWrapper}>
                    <LinearGradient
                      colors={THEME.BUTTON_GRADIENT_COLORS}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.gradientBorder}
                    />
                    <View style={[styles.iconContainer, styles.iconCircle, styles.iconCircleInner]}>
                      {circleContent}
                    </View>
                  </View>
                ) : (
                  <View style={[styles.iconContainer, styles.iconCircle, {backgroundColor: '#ffffff'}]}>
                    {circleContent}
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
      <IndividualtestsSection
        organList={organList}
        filteredIndividualTestPackageList={filteredIndividualTestPackageList}
        testLoading={testLoading}
        loadingMore={loadingMore}
        onEndReached={handleLoadMore}
      />
    </View>
  );
};
const {width} = Dimensions.get('window');

const styles = StyleSheet.create({
  iconRow: {
    marginTop: hp('1.5%'),
    paddingHorizontal: 12,
  },
  gradientBorderWrapper: {
    width: circleSize + gradientBorderWidth * 2,
    height: circleSize + gradientBorderWidth * 2,
    padding: gradientBorderWidth,
    borderRadius: gradientWrapperRadius,
    marginRight: wp('5%'),
    marginBottom: hp('1%'),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#50B7EB',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  gradientBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: gradientWrapperRadius,
  },
  iconLabel: {
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontSize: wp('2.8%'),
    overflow: 'hidden',
    color: '#696969',
  },
  iconContainer: {
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    alignItems: 'center',
    marginRight: wp('5%'),
    borderRadius: circleRadius,
  },
  iconCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    width: circleSize,
    height: circleSize,
    borderRadius: circleRadius,
    //overflow: 'hidden',
    paddingHorizontal: 5,
    // marginBottom: hp('1%'),
  },
  iconCircleInner: {
    backgroundColor: '#ffffff',
    marginBottom: 0,
    marginRight: 0,
  },

  sectionTitle: {
    color: '#00071A',
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
  },
  shimmerText: {
    width: wp('12%'),
    height: 12,
    borderRadius: 6,
    marginTop: 5,
  },
  shimmerButton: {
    width: width * 0.25,
    height: width * 0.07,
    borderRadius: 100,
  },
  shimmerPrice: {
    width: 60,
    height: 16,
    borderRadius: 4,
  },
  shimmerSectionTitle: {
    width: '40%',
    height: 16,
    borderRadius: 4,
    marginBottom: 10,
  },
  testContainer: {
    paddingHorizontal: 15,
    paddingVertical: 20,
    backgroundColor: '#E0F0FF',
    borderRadius: 7,
    marginTop: 15,
    marginRight: 20,
    width: 250,
  },
  testContainerButton: {
    flexDirection: 'row',
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export default TestsComponent;
