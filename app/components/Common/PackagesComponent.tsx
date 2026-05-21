/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  View,
  ScrollView,
  RefreshControl,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import CustomImage from '../Common/CustomImage';
import {COLOR, FONT_FAMILY, THEME} from '../../utils/Constants';
import {useOrganMutation} from '../../redux/service/OrganListService';
import SpinnerIndicator from './SpinnerIndicator';
import {useTranslation} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {usePackageMutation} from '../../redux/service/PackageListService';
import PackageSection from './PackageSection';
import LinearGradient from 'react-native-linear-gradient';
import {createShimmerPlaceholder} from 'react-native-shimmer-placeholder';
import { useFocusEffect } from '@react-navigation/native';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
const screenWidth = Dimensions.get('window').width;
const circleSize = wp('18%');
const circleRadius = circleSize / 2;
const gradientBorderWidth = 3;
const gradientWrapperRadius = circleRadius + gradientBorderWidth;
interface PackagesComponentProps {
  searchText: string;
}

const PackagesComponent: React.FC<PackagesComponentProps> = ({
  searchText,
}) => {
  const {t} = useTranslation();
  const [organList, setOrganList] = useState<any[]>([]);
  const [packageObj, setPackageObj] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ packageLoading,setPackageLoading ] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<any[]>([]);

  const [organAPIReq] = useOrganMutation();
  const [packageAPIReq] = usePackageMutation();

  const fetchOrganList = useCallback(async () => {
    try {
      const result = await organAPIReq({ServiceType: 'P'}).unwrap();
      setOrganList(result?.Message || []);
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

  const fetchOrganList1 = useCallback(async (
    page: number,
    pageCount: number,
    orgCodeString: string,
  ) => {
    setPackageLoading(true)
    try {
      const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
      const parsedSelectedFirmNo = SelectedFirmNo
        ? JSON.parse(SelectedFirmNo)
        : null;

      const selectedUser: any = await AsyncStorage.getItem('selectedUser');
      const parsedUser = selectedUser ? JSON.parse(selectedUser) : null;

      const obj: any = {
        Firm_No: parsedSelectedFirmNo,
        Service_Type: 'P',
        Search_Text: searchText,
        Client_Type: 'S',
        Ref_Type: 'S',
        Ref_Code: '00000000',
        Coverage_Percent: '0',
        Offer_Amount: '1',
        Organ_Code: orgCodeString,
        Start_Index: page,
        Page_Count: pageCount,
        ServiceFilter: 'P',
      };
      if (parsedUser) {
        obj.Gender_Code = parsedUser?.Pt_Gender_Code;
        obj.Pt_Code = parsedUser?.Pt_Code;
        obj.Nationality = parsedUser?.Pt_Nationality;
        obj.Discount_Percentage = parsedUser?.Discount_Percentage;
      }
      console.log(obj, 'obj');
      const result = await packageAPIReq(obj).unwrap();

      if (
        result?.SuccessFlag === 'false' &&
        result?.Code === 404 &&
        result?.Message?.[0]?.Message === 'No data found.'
      ) {
      } else {
        setPackageObj(result.Message);
      }
    } catch (err) {
      setPackageLoading(false);
      console.log('Failed to fetch organ list:', err);
      setPackageObj([]);
    } finally {
      setPackageLoading(false);
    }
  }, [packageAPIReq, searchText]);

  useFocusEffect(
    useCallback(() => {
      const activeOrgCodes = selectedCategories?.map((item: any)=> item?.Org_Code);
      const orgCodeString =
        selectedCategories?.length > 0 ? activeOrgCodes?.join(',') : '';

      fetchOrganList1(0, 1000, orgCodeString);
    }, [selectedCategories, fetchOrganList1]),
  );

  useEffect(() => {
    const activeOrgCodes = selectedCategories?.map((item: any) => item?.Org_Code);
    const orgCodeString =
      selectedCategories?.length > 0 ? activeOrgCodes?.join(',') : '';

    fetchOrganList1(0, 1000, orgCodeString);
  }, [searchText, selectedCategories, fetchOrganList1]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const activeOrgCodes = selectedCategories?.map((item: any) => item?.Org_Code);
    const orgCodeString =
      selectedCategories?.length > 0 ? activeOrgCodes?.join(',') : '';
    await Promise.all([
      fetchOrganList(),
      fetchOrganList1(0, 1000, orgCodeString),
    ]);
    setRefreshing(false);
  }, [fetchOrganList, fetchOrganList1, selectedCategories]);

  const toggleCategorySelection = (item: any) => {
    const isSelected = selectedCategories.some(
      (cat: any) => cat.Org_Code === item.Org_Code,
    );
    let updated;
    if (isSelected) {
      updated = selectedCategories.filter(
        (cat: any) => cat.Org_Code !== item.Org_Code,
      );
    } else {
      updated = [...selectedCategories, item];
    }
    setSelectedCategories(updated);
  };

  const groupedByOrganTest: {
    [key: string]: {
      Organ_Code: string;
      Organ_Name: string;
      data: any;
    };
  } = {};

  for(let i = 0; i < organList?.length; i++){
    groupedByOrganTest[organList?.[i]?.Org_Code] = {
      Organ_Code: organList?.[i]?.Org_Code,
      Organ_Name: organList?.[i]?.Org_Desc || 'Others',
      data: packageObj?.filter(data=>data?.Organ_Code === organList?.[i]?.Org_Code),
    };
  }

  let sectionTestList = Object?.values(groupedByOrganTest || {}).map(
    (group: any) => ({
      title: group.Organ_Name,
      data: [group.data],
    }),
  );
  const filteredpackageList = sectionTestList?.filter(data=>data?.data?.[0]?.length > 0);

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

  const renderPackageCardShimmer = () => (
    <View style={styles.shimmerCardContainer}>
      <ShimmerPlaceholder
        style={styles.shimmerImageBlock}
        shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
        autoRun
      />
      <View style={styles.shimmerCardContent}>
        <ShimmerPlaceholder
          style={styles.shimmerTitle}
          shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
          autoRun
        />
        <ShimmerPlaceholder
          style={styles.shimmerDetail}
          shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
          autoRun
        />
        <ShimmerPlaceholder
          style={styles.shimmerBadge}
          shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
          autoRun
        />
        <View style={styles.shimmerPriceRow}>
          <ShimmerPlaceholder
            style={styles.shimmerPrice}
            shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
            autoRun
          />
        </View>
        <ShimmerPlaceholder
          style={styles.shimmerButton}
          shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
          autoRun
        />
      </View>
    </View>
  );

  const renderPackageShimmer = () => (
    <FlatList
      data={Array.from({length: 4})}
      scrollEnabled={false}
      renderItem={({item, index}) => (
        <View key={index} style={{marginTop: 20, marginHorizontal: 10}}>
          <ShimmerPlaceholder
            style={styles.shimmerSectionTitle}
            shimmerColors={['#f0f0f0', '#e0e0e0', '#f0f0f0']}
          />
          <ScrollView scrollEnabled={false} horizontal showsHorizontalScrollIndicator={false}>
            {Array.from({length: 3}).map((_, cardIndex) => (
              <View key={cardIndex}>
                {renderPackageCardShimmer()}
              </View>
            ))}
          </ScrollView>
        </View>
      )}
      keyExtractor={(item, index) => `shimmer-${index}`}
      contentContainerStyle={{paddingBottom: 300}}
      showsVerticalScrollIndicator={false}
    />
  );

  return (
    <View>
      {loading ? (
        renderOrganShimmer()
      ) : <FlatList
        keyExtractor={(item, index) => `organ-${index}`}
        data={organList}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          padding: 10
        }}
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
              <Text
                numberOfLines={1}
                style={styles.iconLabel}>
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
      />}
      {packageLoading ? 
      (renderPackageShimmer()) :
        <PackageSection 
          filteredpackageList={filteredpackageList} 
          packageLoading={packageLoading}
          /> }
    </View>
  );
};
export default PackagesComponent;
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
    shadowOffset: { width: 0, height: 0 },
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
    shadowOffset: { width: 0, height: 2 },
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
    // overflow: 'hidden',
    paddingHorizontal: 5,
    marginBottom: hp('1%'),
  },
  iconCircleInner: {
    backgroundColor: '#ffffff',
    marginBottom: 0,
    marginRight: 0,
  },
  icon: {
    width: wp('5%'),
    height: wp('5%'),
    marginRight: wp('1.5%'),
  },
  addButton: {
    borderRadius: 100,
    width: width * 0.25,
    height: width * 0.07,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: wp('3%'),
    fontWeight: 600,
  },
  shimmerCardContainer: {
    width: 250,
    marginTop: 15,
    marginRight: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  shimmerImageBlock: {
    width: '100%',
    height: 140,
  },
  shimmerCardContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  shimmerText: {
    width: wp('12%'),
    height: 12,
    borderRadius: 6,
    marginTop: 5,
  },
  shimmerTitle: {
    width: '85%',
    height: 16,
    borderRadius: 4,
    marginBottom: 6,
  },
  shimmerDetail: {
    width: '60%',
    height: 12,
    borderRadius: 4,
    marginBottom: 8,
  },
  shimmerBadge: {
    width: 48,
    height: 22,
    borderRadius: 12,
    marginBottom: 8,
  },
  shimmerPriceRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  shimmerButton: {
    width: '100%',
    height: 40,
    borderRadius: 8,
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
});
