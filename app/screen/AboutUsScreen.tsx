import React, {useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, THEME} from '../utils/Constants';
import {useAboutUsMutation} from '../redux/service/AboutUsService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import CustomImage from '../components/Common/CustomImage';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const {width} = Dimensions.get('window');

const AboutUsScreen = () => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const [aboutUsAPIReq, {data, error, isLoading}] = useAboutUsMutation();

  useEffect(() => {
    const fetchAboutUs = async () => {
      try {
        await aboutUsAPIReq({}).unwrap();
      } catch (err) {
        console.error('Failed to fetch About Us:', err);
      }
    };

    fetchAboutUs();
  }, []);

  const clientData = data?.Message?.[0];

  console.log("clientData", clientData);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        {isLoading && (
          <View style={styles.loaderContainer}>
            <SpinnerIndicator />
          </View>
        )}

        {!isLoading && clientData && (
          <>
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.headerContainer}>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{
                    flexDirection: 'row',
                    columnGap: 10,
                  }}>
                  {t('<') == '<' ? (
                    <ICONS.LeftIcon width={20} height={20} />
                  ) : (
                    <ICONS.RightIcon width={20} height={20} />
                  )}
                  <Text style={styles.headerText}>{t('About Us')}</Text>
                </TouchableOpacity>
              </View>

              {/* Logo */}
              <View style={styles.logoContainer}>
                {/* <CustomImage
                  //uri={clientData?.Client_Logo}
                  uri={IMAGES.FlashLogo}
                  style={styles.logo}
                  tintColor={"#00071A"}
                /> */}
                <Image source={IMAGES.FlashLogo} style={styles.logo} />
              </View>

              {/* Details */}
              <View style={styles.content}>
                <Text style={styles.name}>{clientData?.Client_Name}</Text>
                <Text style={styles.paragraph}>
                  {clientData?.Client_Description}
                </Text>

                {clientData?.Client_Location ? (
                  <Text style={styles.location}>
                    {clientData?.Client_Location}
                    {/* {t('123 Main St, Chennai, India')} */}
                  </Text>
                ) : null}

                {clientData.Client_Email_Id ? (
                  <Text style={styles.email}>
                    {clientData?.Client_Email_Id}
                  </Text>
                ) : null}
              </View>
            </ScrollView>

            {/* Website Button */}
            {clientData?.Client_Web_Address ? (
              <View style={styles.fixedButtonWrapper}>
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL(`https://${clientData?.Client_Web_Address}`)
                    // Linking.openURL(`https://www.biolinelab.com`)
                  }>
                  <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.button}>
                    <Text style={styles.buttonText}>
                      {t('Visit')} {clientData?.Client_Web_Address}
                      {/* {t('Visit')} www.biolinelab.com */}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : null}
          </>
        )}

        {!isLoading && !clientData && (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>{t('No data found')}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default AboutUsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.WHITE_COLOR,
  },
  scrollContent: {
    paddingHorizontal: width * 0.05,
    paddingBottom: 100,
  },
  headerContainer: {
    paddingVertical: 20,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backArrow: {
    width: 12,
    height: 16,
    resizeMode: 'contain',
    marginRight: 16,
  },
  headerText: {
    fontSize: wp('4%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    fontWeight: '600',
    alignSelf: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    width: wp('50%'),
    height: wp('50%'),
    resizeMode: 'contain',
    borderRadius: 10,
  },
  content: {
    paddingHorizontal: 10,
  },
  name: {
    fontSize: wp('4%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    marginBottom: 12,
    color: '#00071A',
    textAlign: 'center',
  },
  paragraph: {
    fontSize: wp('3%'),
    color: '#00071A',
    lineHeight: 22,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    marginBottom: 10,
  },
  location: {
    fontSize: wp('3%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
  },
  email: {
    fontSize: wp('3%'),
    fontWeight: '600',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    marginTop: 4,
  },
  fixedButtonWrapper: {
    position: 'absolute',
    bottom: 20,
    left: width * 0.05,
    right: width * 0.05,
  },
  button: {
    borderRadius: wp('100%'),
    alignContent: 'center',
    width: wp('90%'),
    height: wp('10%'),
    alignSelf:'center'
  },
  buttonText: {
    alignSelf: 'center',
    color: COLOR.WHITE_COLOR,
    fontSize: wp('4%'),
    fontWeight: '600',
    marginTop: wp('2.3%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 18,
    color: '#00071A',
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
});
