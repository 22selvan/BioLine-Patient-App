import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLOR, FONT_FAMILY, THEME} from '../../utils/Constants';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const { width: screenWidth } = Dimensions.get('window');

const GradientButton = ({ onPress, title }: any) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={THEME.BUTTON_GRADIENT_COLORS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: screenWidth * 0.7,
    height: screenWidth * 0.10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp('60%'),
    marginTop: screenWidth * 0.05, 
  },
  buttonText: {
    color: COLOR.PRIMARY_BUTTON_TEXT_COLOR,
    fontSize:wp('3.5%'), 
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
});

export default GradientButton;
