// // PdfViewer.js
// import React, { useEffect, useState } from 'react';
// import { View, ActivityIndicator, PermissionsAndroid, Platform } from 'react-native';
// import RNFS from 'react-native-fs';
// import { WebView } from 'react-native-webview';

// const PdfViewer = ({ fileUrl, fileName }) => {
//   console.log(fileUrl,fileName,"fileName");

//   const [localFilePath, setLocalFilePath] = useState(null);

//     async function requestStoragePermission(): Promise<boolean> {
//       if (Platform.OS === 'android') {
//         try {
//           const sdkVersion = parseInt(Platform.Version as string, 10); // safer way

//           if (sdkVersion >= 33) {
//             // Android 13+
//             const granted = await PermissionsAndroid.requestMultiple([
//               PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
//               PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
//               PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
//             ]);

//             return (
//               granted['android.permission.READ_MEDIA_IMAGES'] ===
//                 PermissionsAndroid.RESULTS.GRANTED &&
//               granted['android.permission.READ_MEDIA_VIDEO'] ===
//                 PermissionsAndroid.RESULTS.GRANTED &&
//               granted['android.permission.READ_MEDIA_AUDIO'] ===
//                 PermissionsAndroid.RESULTS.GRANTED
//             );
//           } else {
//             // Android 12 and below
//             const granted = await PermissionsAndroid.requestMultiple([
//               PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//               PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//             ]);

//             return (
//               granted['android.permission.READ_EXTERNAL_STORAGE'] ===
//                 PermissionsAndroid.RESULTS.GRANTED &&
//               granted['android.permission.WRITE_EXTERNAL_STORAGE'] ===
//                 PermissionsAndroid.RESULTS.GRANTED
//             );
//           }
//         } catch (err) {
//           console.warn('Permission error:', err);
//           return false;
//         }
//       }

//       return true; // iOS
//     }

//   useEffect(() => {
//     const requestAndDownload = async () => {
//             const hasPermission = await requestStoragePermission();
//           if (!hasPermission) {
//             console.warn('Storage permission denied');
//             return;
//           }

//       const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

//       try {
//         const res = await RNFS.downloadFile({
//           fromUrl: fileUrl,
//           toFile: localPath,
//         }).promise;

//         if (res.statusCode === 200) {
//           setLocalFilePath(localPath);
//         } else {
//           console.error('Download failed with status:', res.statusCode);
//         }
//       } catch (err) {
//         console.error('Download error:', err);
//       }
//     };

//     requestAndDownload();
//   }, [fileUrl, fileName]);

//   // if (!localFilePath) {
//   //   return (
//   //     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//   //       <ActivityIndicator size="large" color="#000" />
//   //     </View>
//   //   );
//   // }

//   // const fileUri = Platform.OS === 'android' ? `file://${localFilePath}` : localFilePath;

//   return (
//     <WebView
//       source={{ uri: fileUrl }}
//       style={{ flex: 1 }}
//       originWhitelist={['*']}
//       useWebKit={true}
//       allowFileAccess={true}
//     />
//   );
// };

// export default PdfViewer;

// PdfViewer.js
import React, {useEffect, useState} from 'react';
import {
  View,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import RNFS from 'react-native-fs';
import {WebView} from 'react-native-webview';

const PdfViewer = ({fileUrl, fileName,PdfView}) => {
  console.log(fileUrl, fileName, 'fileName');

  const [localFilePath, setLocalFilePath] = useState(null);

  async function requestStoragePermission(): Promise<boolean> {
    return true;
  }

  // async function requestStoragePermission(): Promise<boolean> {
  //   if (Platform.OS === 'android') {
  //     try {
  //       const sdkVersion = parseInt(Platform.Version as string, 10); // safer way

  //       if (sdkVersion >= 33) {
  //         // Android 13+
  //         const granted = await PermissionsAndroid.requestMultiple([
  //           PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
  //         ]);

  //         return (
  //           granted['android.permission.READ_MEDIA_IMAGES'] ===
  //           PermissionsAndroid.RESULTS.GRANTED
  //         );
  //       } else {
  //         // Android 12 and below
  //         const granted = await PermissionsAndroid.requestMultiple([
  //           PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
  //           PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //         ]);

  //         return (
  //           granted['android.permission.READ_EXTERNAL_STORAGE'] ===
  //             PermissionsAndroid.RESULTS.GRANTED &&
  //           granted['android.permission.WRITE_EXTERNAL_STORAGE'] ===
  //             PermissionsAndroid.RESULTS.GRANTED
  //         );
  //       }
  //     } catch (err) {
  //       console.warn('Permission error:', err);
  //       return false;
  //     }
  //   }

  //   return true; // iOS
  // }

  useEffect(() => {
    const requestAndDownload = async () => {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        console.warn('Storage permission denied');
        return;
      }
          // PdfView(null)
      const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      try {
        const res = await RNFS.downloadFile({
          fromUrl: fileUrl,
          toFile: localPath,
        }).promise;

        if (res.statusCode === 200) {
          setLocalFilePath(localPath);
          PdfView(null)
        } else {
          console.error('Download failed with status:', res.statusCode);
            PdfView(null)
        }
      } catch (err) {
        console.error('Download error:', err);
          PdfView(null)
      }
    };

    requestAndDownload();
  }, [fileUrl, fileName]);

  // if (!localFilePath) {
  //   return (
  //     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
  //       <ActivityIndicator size="large" color="#000" />
  //     </View>
  //   );
  // }

  // const fileUri = Platform.OS === 'android' ? `file://${localFilePath}` : localFilePath;

  return (
    <WebView
      source={{uri: fileUrl}}
      style={{flex: 1}}
      originWhitelist={['*']}
      useWebKit={true}
      allowFileAccess={true}
    />
  );
};

export default PdfViewer;
