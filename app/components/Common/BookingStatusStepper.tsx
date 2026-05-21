import React from 'react';
import {View, Text, FlatList, StyleSheet} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {FONT_FAMILY, COLOR} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';

interface StepItem {
  key: string;
  title: string;
  statusKey: string;
  timeKey: string;
}

interface BookingStatus {
  [key: string]: any;
}

interface BookingStatusStepperProps {
  steps: StepItem[];
  bookingStatus: BookingStatus;
  getCurrentStatus: (status: any) => string;
}

const BookingStatusStepper: React.FC<BookingStatusStepperProps> = ({
  steps,
  bookingStatus,
  getCurrentStatus,
}) => {
  const {t, i18n} = useTranslation();

  return (
    <View>
        <View style={[
            styles.packageHeader,
          ]}>
      <Text style={styles.currentStatus}>
        {`${t('Current Status')} : `}
        <Text style={styles.currentStatusValue}>
          {t(getCurrentStatus(bookingStatus))}
        </Text>
      </Text>
      </View>

      <FlatList
        data={steps}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={item => item.key}
        renderItem={({item, index}) => {

          const isCompleted = bookingStatus[item.statusKey] === 'Y';
          const isLast = index === steps.length - 1;

          return (
            <View style={styles.rowstep}>
              <View style={styles.iconContainer}>
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor: isCompleted ? COLOR.PRIMARY_BUTTON_COLOR : '#EFF2F5',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.circleText,
                      {
                        color: isCompleted ? '#fff' : '#000',
                        fontWeight: '600',
                      },
                    ]}>
                    {item.key}
                  </Text>
                </View>
                {!isLast && <View style={styles.verticalLine} />}
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.titlestep}>{t(item.title)}</Text>
                <Text style={styles.time}>{bookingStatus[item.timeKey]}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

export default BookingStatusStepper;

const styles = StyleSheet.create({
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentStatus: {
    fontSize: 16,
    marginBottom: 16,
    fontWeight: 'medium',
    lineHeight: 27,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  currentStatusValue: {
    fontSize: 16,
    marginBottom: 16,
    lineHeight: 27,
    color: '#F5851E',
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  rowstep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    // marginBottom: hp('2%'),
  },
  iconContainer: {
    alignItems: 'center',
    marginRight: wp('3%'),
    flexShrink: 0,
  },
  circle: {
    width: wp('8%'),
    height: wp('8%'),
    borderRadius: wp('4%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleText: {
    fontSize: 14,
  },
  verticalLine: {
    width: 3,
    flex: 1,
    minHeight: 20,
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  textContainer: {
    flex: 1,
    marginLeft: 10,
  },
  titlestep: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 16,
    fontWeight: 'medium',
    color: '#000000',
    lineHeight: 27,
    flexShrink: 1,
  },
  time: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: 12,
    fontWeight: 'medium',
    color: '#7e8299',
    lineHeight: 27,
    flexShrink: 1,
  },
});
