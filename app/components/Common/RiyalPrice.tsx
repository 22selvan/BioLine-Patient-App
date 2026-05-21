/* eslint-disable react-native/no-inline-styles */
// components/RiyalPrice.js

import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ImageStyle,
  TextStyle,
  ViewStyle,
  Dimensions,
} from 'react-native';
import {IMAGES} from '../../utils/SharedImages';
import {FONT_FAMILY} from '../../utils/Constants';

interface RiyalPriceProps {
  amount: string | number;
  containerStyle?: ViewStyle;
  iconStyle?: ImageStyle;
  textStyle?: TextStyle;
  dynamicHeight?: number;
  iconColor?: string;
  disableAutoFit?: boolean;
  truncate?: boolean;
}

const RiyalPrice: React.FC<RiyalPriceProps> = ({
  amount,
  containerStyle,
  iconStyle,
  textStyle,
  dynamicHeight = 0.03,
  iconColor,
  disableAutoFit = false,
  truncate = true,
}) => {
  const {width} = Dimensions.get('window');
  const baseUnit = width * dynamicHeight;

  return (
    <View style={[styles.price, containerStyle]}>
      <Image
        source={IMAGES.SaudiRiyal}
        style={[
          styles.riyalIcon,
          {
            height: baseUnit,
            width: baseUnit,
            tintColor: iconColor ? iconColor : '#000',
          },
          iconStyle,
        ]}
        resizeMode="contain"
      />
      <Text 
        style={[styles.pricetext, {fontSize: baseUnit * 1.3}, textStyle]}
        numberOfLines={truncate ? 1 : undefined}
        adjustsFontSizeToFit={!disableAutoFit}
        minimumFontScale={0.5}
        allowFontScaling={false}
      >
        {Number(amount)?.toFixed(2)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  price: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
    flexWrap: 'nowrap',
    maxWidth: '100%',
  },
  riyalIcon: {
    marginHorizontal: 4,
    flexShrink: 0,
  },
  pricetext: {
    fontWeight: 'bold',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    flexShrink: 1,
    flexWrap: 'nowrap',
  },
});

export default RiyalPrice;
