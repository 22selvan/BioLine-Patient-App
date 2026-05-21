import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import Header from '../components/Common/Header';
import {useHealthIdeaMutation} from '../redux/service/HealthTips';
import {COLOR, FONT_FAMILY} from '../utils/Constants';
import NoDataComponent from '../components/Common/NoDataComponent';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
// import { Ionicons } from '@expo/vector-icons';

interface HealthTip {
  Health_Code: string;
  Health_Title: string;
  Health_Desc: string;
  Updated_Date: string;
}

interface HealthTipsListProps {
  navigation: any;
}

const HealthTipsList: React.FC<HealthTipsListProps> = ({navigation}) => {
  const [isLoading, setLoading] = useState(false);
  const [HeathTipData, setHealthTipsAPI] = useState<HealthTip[]>([]);
  const [healthTipsAPI] = useHealthIdeaMutation();
  const [expandedItems, setExpandedItems] = useState<{[key: string]: boolean}>(
    {},
  );
  const [textLinesCount, setTextLinesCount] = useState<{[key: string]: number}>(
    {},
  );

  useEffect(() => {
    fetchPatientTestList();
  }, []);

  const fetchPatientTestList = async () => {
    setLoading(true);
    try {
      const response = await healthTipsAPI({}).unwrap();
      setLoading(false);
      setHealthTipsAPI(response.Message);
    } catch (err) {
      console.log('Error fetching test patient list:', err);
      setLoading(false);
    }
  };

  const fetchHealthTips = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      fetchPatientTestList();
      setLoading(false);
    }, 1500);
  }, []);

  const toggleExpand = (code: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const handleTextLayout = useCallback((code: string, lineCount: number) => {
    if (lineCount > 2) {
      setTextLinesCount(prev => {
        if (prev[code] === lineCount) return prev;
        return {...prev, [code]: lineCount};
      });
    }
  }, []);

  const renderItem = ({item}: {item: HealthTip}) => {
    const isExpanded = expandedItems[item.Health_Code];
    const lineCount = textLinesCount[item.Health_Code] ?? 0;
    const shouldShowToggle = lineCount > 2;

    return (
      <>
        <View>
          <Text style={styles.tipTitle}>
            {item.Health_Title || 'Untitled Health Tip'}
          </Text>
          <Text style={styles.tipDate}>{item.Updated_Date}</Text>
        </View>
        <View style={styles.tipCard}>
          {/* Hidden text to measure actual line count */}
          <Text
            style={[styles.tipDescription, styles.measureText]}
            onTextLayout={e =>
              handleTextLayout(
                item.Health_Code,
                e.nativeEvent.lines?.length ?? 0,
              )
            }>
            {item.Health_Desc}
          </Text>
          <Text
            numberOfLines={isExpanded ? undefined : 2}
            style={styles.tipDescription}
            ellipsizeMode="tail">
            {item.Health_Desc}
          </Text>

          {shouldShowToggle && (
            <TouchableOpacity onPress={() => toggleExpand(item.Health_Code)}>
              <Text style={styles.viewMoreText}>
                {isExpanded ? 'View Less' : 'View More'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  };

  if (isLoading)
    return (
      <View style={styles.loadingContainer}>
        <SpinnerIndicator />
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Header screenName="HealthTips" />
      </View>

      <FlatList
        data={HeathTipData}
        renderItem={renderItem}
        refreshing={isLoading}
        onRefresh={fetchHealthTips}
        keyExtractor={item => item.Health_Code}
        contentContainerStyle={
          HeathTipData.length === 0
            ? styles.emptyListContainer
            : styles.listContainer
        }
        ListEmptyComponent={() => <NoDataComponent />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  viewMoreText: {
    marginTop: wp('1%'),
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    alignSelf:'flex-end'
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
  },
  tipCard: {
    borderWidth: 1,
    borderColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
    borderRadius: 8,
    padding: wp('4%'),
    marginBottom: wp('4%'),
    marginTop: wp('1%'),
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
  },
  tipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tipTitle: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: '#00071a',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    lineHeight: 20,
  },
  tipDate: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    lineHeight: 30,
    fontSize: wp('4%'),
    color: '#3f4254',
  },
  tipDescription: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: wp('4%'),
    color: '#00071a',
    lineHeight: 31,
  },
  measureText: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    zIndex: -1,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    // padding: 20,
  },
  noDataImage: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  noDataText: {
    fontSize: wp('3%'),
    color: '#888',
  },
});

export default HealthTipsList;
