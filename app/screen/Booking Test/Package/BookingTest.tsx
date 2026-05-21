

import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  I18nManager,
  InteractionManager,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { IMAGES } from '../../../utils/SharedImages';
import PackagesComponent from '../../../components/Common/PackagesComponent';
import TestsComponent from '../../../components/Common/IndividualtestsComponent';
import UploadComponent from '../../../components/Common/UploadComponent';
import {useTranslation} from 'react-i18next';
import Header from '../../../components/Common/Header';
import { ICONS } from '../../../utils/SharedImages';
import { useOrganMutation } from '../../../redux/service/OrganListService';
import {FONT_FAMILY, COLOR} from '../../../utils/Constants';
import SpinnerIndicator from '../../../components/Common/SpinnerIndicator';
import { CrossOutlined } from './CloseCircle';

const screenWidth = Dimensions.get('window').width;

const CategoryButton = ({
  label,
  index,
  activeCategoryIndex,
  handleCategorySelect,
}) => (
  <TouchableOpacity
    onPress={() => handleCategorySelect(index)}
    style={[
      styles.categoryButton,
      activeCategoryIndex && styles.activeCategory,
    ]}>
    <Text
      style={[
        styles.categoryText,
        activeCategoryIndex && styles.activeCategoryText,
        
      ]}>
      {label}
    </Text>
  </TouchableOpacity>
);

export default function BookingTest({ navigation }: any) {
  const { t } = useTranslation();
  const [organAPIReq, { data, error, isLoading }] = useOrganMutation();
  const route = useRoute();
  const index = route?.params?.index ?? 0;
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(index);
  const [organList, setOrganList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
   const [selectedType, setSelectedType] = useState('P');
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (route.params?.focusSearch) {
      InteractionManager.runAfterInteractions(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [route.params?.focusSearch]);

  const categories = [
    { label: t('Packages') },
    { label: t('Individual tests') },
    { label: t('Upload prescription') },
  ];

  const renderComponent = () => {
    switch (activeCategoryIndex) {
      case 0:
        return <PackagesComponent searchText={searchText} />;
      case 1:
        return <TestsComponent searchText={searchText} />;
      case 2:
        return <UploadComponent />;
      default:
        return null;
    }
  };

  if (loading) {
    return <SpinnerIndicator />;
  }

  if (error) {
    return <Text style={styles.errorText}>{t('Error loading data')}</Text>;
  }

  const handleCategorySelect = (index) => {
    if (index === 0) {
      setActiveCategoryIndex(index);
      // fetchOrganList("P");
    } else if (index === 1) {
      setActiveCategoryIndex(index);
      // fetchOrganList("T");
    } else {
      setSelectedType('');
        setActiveCategoryIndex(index);
    }
  };

 

    const handleSearchNavigate = () => {
    navigation.navigate('SearchComponent', { searchText });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header screenName={t('Lab Tests')} />
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}>
          <View style={[styles.searchContainer, { width: screenWidth * 0.9 }]}>
            <Image
              source={IMAGES.Search}
              resizeMode="contain"
              style={[styles.icon, {tintColor: COLOR.PRIMARY_BUTTON_COLOR}]}
              tintColor={COLOR.PRIMARY_BUTTON_COLOR}
         
            />
            <TextInput
              ref={searchInputRef}
              style={[styles.searchInput,  { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
              placeholder={t('Search for tests or health packages')}
              placeholderTextColor="#7E8299"
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity style={{marginRight: 15, alignItems:'center', backgroundColor: 'white', justifyContent: 'center'}} onPress={() => setSearchText('')}>
                <CrossOutlined color="lightgrey" size={20} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setActiveCategoryIndex(2)}>
              <Image source={IMAGES.GoogleLenIcon} style={{width: 25, height: 25}} />
            </TouchableOpacity>
          </View>
           {/* <TouchableOpacity
            activeOpacity={1}
            onPress={handleSearchNavigate}
            style={[styles.searchContainer, { width: screenWidth * 0.9 }]}
          >
            <Image
              source={IMAGES.Search}
              resizeMode="contain"
              style={styles.icon}
            />
            <TextInput
              pointerEvents="none" // prevent typing here
              editable={false}
              style={[styles.searchInput, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
              placeholder={t('Search for tests or health packages')}
              placeholderTextColor="#7E8299"
              value={searchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity style={{marginRight: 15, alignItems:'center', backgroundColor: 'white', justifyContent: 'center'}} onPress={() => setSearchText('')}>
                <CrossOutlined color="lightgrey" size={20} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setActiveCategoryIndex(2)}>
              <Image source={IMAGES.GoogleLenIcon} style={{width: 25, height: 25}} />
            </TouchableOpacity>
          </TouchableOpacity> */}
        </View>
      </View>

      <View style={styles.categories}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={I18nManager.isRTL ? {flexGrow: 1, justifyContent: 'flex-start'} : undefined}
        >
          {categories.map((item, index) => (
            <CategoryButton
              key={index}
              label={item?.label as string || ''}
              index={index as number || 0}
              activeCategoryIndex={activeCategoryIndex === index || 0}
              handleCategorySelect={handleCategorySelect as (index: number) => void}
            />
          ))}
        </ScrollView>
      </View>
     {renderComponent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: wp('2%'),
  },
  categories: {
    paddingBottom: hp('1%'),
    paddingHorizontal: hp('1%'),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EFF2F5',
    borderRadius: wp('8%'),
    marginRight: wp('2.5%'),
    paddingHorizontal: wp('2%'),
    // padding: hp('1%'),
  },
  searchInput: {
    flex: 1,
    justifyContent: 'space-around',
    color: '#000',
    marginLeft: wp('2%'),
    paddingVertical: Platform.OS === 'ios' ? hp('2%') : hp('2%'),
    paddingRight: Platform.OS === 'ios' ? wp('2%') : 0,
    fontSize: wp('3%'),
  },
  icon: {
    width: wp('6%'),
    height: wp('6%'),
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: hp('1.5%'),
    borderRadius: wp('8%'),
    backgroundColor: COLOR.WHITE_COLOR,
    borderWidth: 1,
    borderColor: COLOR.BORDER_COLOR,
    marginRight: wp('2.5%'),
  },
  categoryText: {
    fontSize: wp('3%'),
    color: '#3F4254',
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    lineHeight: 18,
  },
  activeCategory: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  activeCategoryText: {
    color: '#fff',
    fontSize: wp('3%'),
    fontWeight: 'bold',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    lineHeight: 18,
  },
  clearButton: {
    fontSize: 35,
    color: '#999',
    paddingBottom: 10,
    marginRight: 5,
  },
});

