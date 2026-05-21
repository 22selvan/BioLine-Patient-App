import React from 'react';
import {View, Image, StyleSheet, Dimensions} from 'react-native';
import {IMAGES} from '../../utils/SharedImages';

const {height: deviceHeight} = Dimensions.get('window');

const LogoHeader = ({keyboardVisible = false}) => {

  const screenHeight = Dimensions.get('window').height;
  const marginTop = screenHeight * 0.12;
  return (
    <View style={[styles.header, { marginTop: keyboardVisible ? marginTop : null }]}>
      <Image source={IMAGES.NEWLogo} style={styles.logo} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
  },
  logo: {
    width: deviceHeight * 0.25,
    height: deviceHeight * 0.15,
    resizeMode: 'contain',
  },
});

export default LogoHeader;
