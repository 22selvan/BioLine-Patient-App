import React from 'react';
import {
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import {IMAGES} from '../../utils/SharedImages';
import {FONT_FAMILY} from '../../utils/Constants';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const {width: screenWidth,} = Dimensions.get('window');

const InputField = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  showPassword,
  setShowPassword,
  selectedLanguage,
  maxLength,
}: any) => {
  const isRTL = selectedLanguage === 'ar';
  return (
    <View style={styles.inputWrapper}>
      <Image source={icon} style={styles.inputIcon} />
      <TextInput
        style={[
          styles.input,
          isRTL && {textAlign: 'right', writingDirection: 'rtl',direction: 'ltr'}, // <-- DYNAMIC adjustment
        ]}
        placeholder={placeholder}
        placeholderTextColor="#B5B5C3"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={maxLength}
        multiline={false}
      />
      {setShowPassword && (
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Image source={showPassword ? IMAGES.Eye : IMAGES.EyeOff} style={styles.eyeIconImage} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 100,
    columnGap: 4,
    paddingHorizontal: screenWidth * 0.03,
    marginBottom: screenWidth * 0.02,
    width: screenWidth * 0.7,
    height:46,
    justifyContent: 'flex-start',
    alignSelf:'center'
  },
  inputIcon: {
    width: screenWidth * 0.05,
    height: screenWidth * 0.04,
    resizeMode: 'contain',
    tintColor: '#82869D',
  },
  input: {
    flex: 1,
    fontSize: wp('3%'),
    fontWeight:'500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#3f4254',
  },
  eyeIconImage: {
    width: screenWidth * 0.045, 
    height: screenWidth * 0.045, 
    resizeMode: 'contain',
  },
});

export default InputField;
