import React from 'react';
import { Image, View, StyleSheet, Dimensions } from 'react-native';
import SvgUri from 'react-native-svg-uri';

const screenWidth = Dimensions.get('window').width;

const CustomImage = ({ uri, style, tintColor}) => {
    let normalizedUri = uri?.replace(/\\/g, '/');
  const extension = normalizedUri.split('.').pop()?.toLowerCase();
  if (extension === 'svg') {
    return (
      <SvgUri
        width={screenWidth * 0.5}
        height={screenWidth * 0.6}
        source={{ uri: normalizedUri }}
      />
    );
  }

  return (
    <Image
      tintColor={tintColor}
      source={{ uri: normalizedUri }}
      style={style}
      resizeMode="contain"
    />
  );
};

export default CustomImage;
