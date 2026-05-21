import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Dimensions,
  Platform,
  StyleSheet,
  Image,
  Alert,
  TouchableOpacity,
  Text,
  BackHandler,
} from 'react-native';
import {COLOR} from '../../utils/Constants';
import WebView from 'react-native-webview';
import Pdf from 'react-native-pdf';
import {useNavigation} from '@react-navigation/native';
import {IMAGES} from '../../utils/SharedImages';
import {AppState} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {BASE_URL} from '../../utils/URL';

const deviceHeight = Dimensions.get('window').height;

const PdfReport = ({route}: any) => {
  const {pdfURL, Pt_Name} = route.params;
  const [pdfviewenabled, setpdfviewenabled] = useState(false);
  const {t} = useTranslation();
  const navigation = useNavigation<any>();
  const webViewRef = useRef(null);
  const normalizeReportUrl = (rawUrl?: string): string => {
    if (!rawUrl) {
      return '';
    }
console.log('rawUrl', rawUrl);
    const cleaned = String(rawUrl).trim().replace(/\\/g, '/');

    // Accept already valid absolute URLs.
    if (/^https?:\/\//i.test(cleaned)) {
      return encodeURI(cleaned);
    }

    // Support protocol-relative paths like //domain.com/file.pdf
    if (cleaned.startsWith('//')) {
      return encodeURI(`https:${cleaned}`);
    }

    try {
      const baseOrigin = new URL(BASE_URL).origin;
      const absolute = new URL(
        cleaned.startsWith('/') ? cleaned : `/${cleaned}`,
        baseOrigin,
      ).toString();

      // Only allow http/https URIs for blob-util.
      if (!/^https?:\/\//i.test(absolute)) {
        return '';
      }

      return encodeURI(absolute);
    } catch (error) {
      return '';
    }
  };
  const normalizedPdfUrl = normalizeReportUrl(pdfURL);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      navigation.goBack();
      return true;
    });
    return () => backHandler.remove();
  }, [navigation]);

  const showSafeAlert = (title: string, message: string) => {
    if (AppState.currentState === 'active') {
      Alert.alert(title, message);
    } else {
      console.log(`[Alert skipped] ${title}: ${message}`);
    }
  };

  // Storage permission not needed - using Android DownloadManager which doesn't require permissions

  const handleDownloadClick = async () => {
    if (!normalizedPdfUrl) {
      showSafeAlert(t('error'), t('somethingWentWrong'));
      return;
    }
    downloadFile(normalizedPdfUrl);
  };

  const downloadFile = (fileUrl: string) => {
    const fileName = `${Pt_Name}.pdf`;
    let dirs = ReactNativeBlobUtil.fs.dirs;
    ReactNativeBlobUtil.config({
      fileCache: true,
      appendExt: 'pdf',
      path: `${dirs.DocumentDir}/${fileName}`,
      addAndroidDownloads: {
        useDownloadManager: true,
        notification: true,
        title: fileName,
        description: 'File downloaded by download manager.',
        mime: 'application/pdf',
      },
    })
      .fetch('GET', fileUrl)
      .then(res => {
        // in iOS, we want to save our files by opening up the saveToFiles bottom sheet action.
        // whereas in android, the download manager is handling the download for us.
        if (Platform.OS === 'ios') {
          const filePath = res.path();
          let options = {
            type: 'application/pdf',
            url: filePath,
            saveToFiles: true,
          };
          Share.open(options)
            .then(resp => console.log(resp))
            .catch(err => console.log(err));
        }
      })
      .catch(err => console.log('BLOB ERROR -> ', err));
  };

  return (
    <SafeAreaView
      style={{
        flexGrow: 1,
        backgroundColor: '#fff',
      }}>
      <View style={styles.mainContainer}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={handleDownloadClick}>
            <Image
              style={styles.closeImageStyle}
              source={IMAGES.download}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        <View style={{height: '85%'}}>
          {normalizedPdfUrl ? (
            <Pdf
              trustAllCerts={false}
              source={{uri: normalizedPdfUrl}}
              onLoadComplete={(numberOfPages, filePath) => {
                console.log(`number of pages: ${numberOfPages}`);
              }}
              onPageChanged={(page, numberOfPages) => {
                console.log(`current page: ${page}`);
              }}
              onError={error => {
                console.log(error);
              }}
              onPressLink={uri => {
                console.log(`Link pressed: ${uri}`);
              }}
              style={styles.subContainer}
            />
          ) : (
            <View style={styles.invalidUrlContainer}>
              <Text style={styles.invalidUrlText}>Report is missing or invalid ! </Text>
            </View>
          )}
        </View>

        {pdfviewenabled && normalizedPdfUrl && (
          <WebView
            ref={webViewRef}
            source={{uri: normalizedPdfUrl}}
            style={styles.subContainer}
            onShouldStartLoadWithRequest={event => {
              if (event.url.endsWith('.pdf')) {
                return false;
              }
              return true;
            }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            onError={error => {
              console.log(error);
            }}
            scalesPageToFit
          />
        )}

        <View style={styles.buttonBackView}>
          <TouchableOpacity
            style={styles.buttonView}
            onPress={() => navigation.goBack()}>
            <Text style={styles.buttonText}>{t('Back')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default PdfReport;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: 10,
  },
  subContainer: {
    flex: 1,

    backgroundColor: '#fff',
  },
  invalidUrlContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  invalidUrlText: {
    color: '#D32F2F',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  // buttonBackView: {
  //   alignSelf: 'flex-start',
  //   marginLeft: 30,
  //   marginBottom: 30,
  // }
  // ,
  // buttonView: {
  //   marginLeft: 10,
  //   marginBottom: 10,
  //   borderRadius:8
  // },
  closeImageStyle: {
    marginHorizontal: 20,
    width: deviceHeight / 35,
    height: deviceHeight / 35,
    tintColor: COLOR.PRIMARY_BUTTON_COLOR,
  },
  buttonBackView: {
    marginBottom: 20,
    paddingHorizontal: 30,
    alignItems: 'flex-start',
  },
  buttonView: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
