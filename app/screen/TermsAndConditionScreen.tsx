import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import { useNavigation } from '@react-navigation/native';
import { useTermsMutation } from '../redux/service/TermsAndConditionsService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import { IMAGES } from '../utils/SharedImages';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';

const TermsAndConditionScreen = () => {
  const [termsAPIReq, { data, error, isLoading }] = useTermsMutation();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const { t } = useTranslation();

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        await termsAPIReq({}).unwrap();
      } catch (err) {
        console.error('Failed to fetch Terms:', err);
      }
    };

    fetchTerms();
  }, []);

  const termsHtml = data?.Message?.[0]?.Terms_And_Conditions || '';

  return (
  <SafeAreaView style={styles.container}>
    <View style={styles.container}>
      {isLoading && (
        <View style={styles.loaderContainer}>
          <SpinnerIndicator />
        </View>
      )}

      {error && (
        <Text style={styles.errorText}>
          Error: {JSON.stringify(error)}
        </Text>
      )}

      {!isLoading && termsHtml && (
        <View style={styles.contentWrapper}>
          <ScrollView style={styles.scroll}>
            <RenderHtml
              contentWidth={width}
              source={{ html: termsHtml }}
              tagsStyles={{
                p: { color: 'black', fontSize: 16, marginBottom: 10, textAlign: 'left' },
                span: { color: 'black' },
                h4: { color: 'black', fontSize: 18, fontWeight: 'bold', textAlign: 'left' },
                strong: { fontWeight: 'bold' },
                li: { marginBottom: 6 },
                div: { lineHeight: 22, textAlign: 'justify' },
              }}
            />
          </ScrollView>

          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Image source={IMAGES.LeftArrow} style={{tintColor: 'white'}}/>
            <Text style={styles.backText}>{t('Back')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {!isLoading && !termsHtml && !error && (
        <Text style={styles.title}>{t('Terms and Conditions Not Found')}</Text>
      )}
    </View>
    </SafeAreaView>
  );
};

export default TermsAndConditionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    flex: 1,
    padding: 20,
  },
  scroll: {
    flex: 1,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#007BFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
    flexDirection:'row',
    alignItems: "center",
    columnGap: 10
  },
  backText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
