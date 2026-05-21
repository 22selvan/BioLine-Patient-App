// import React, { useState, useEffect } from 'react';
// import { View, TouchableOpacity, Image, Modal, ScrollView, useWindowDimensions, Text, SafeAreaView } from 'react-native';
// import RenderHtml from 'react-native-render-html';
// import { IMAGES } from '../../utils/SharedImages';


// type HtmlContentProps = {
//   booking: {
//     Collector_Profile_Picture_Url?: string;
//     Collector_Name?: string;
//     Collector_Mobile_No?: string;
//     About_Collector?: string;
//   };
// };

// const HtmlContent = ({ booking }: HtmlContentProps) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [imageError, setImageError] = useState(false);
//   const [modalImageError, setModalImageError] = useState(false);
//   const { width } = useWindowDimensions();
// console.log('booking', booking.Collector_Profile_Picture_Url);
  
//   // Reset modal image error when modal opens
//   useEffect(() => {
//     if (modalVisible) {
//       setModalImageError(false);
//     }
//   }, [modalVisible]);

//   const htmlContent = `
//     <p><span style="color: #333333; font-family: sans-serif;">Sukraa Software Solution, headquartered in Chennai ...</span></p>
//     <!-- full HTML string here -->
//   `;

//   return (
//     <View style={{ alignItems: 'center', justifyContent: 'center' }}>
//       <TouchableOpacity
//         style={{
//           width: 75,
//           height: 75,
//           borderRadius: 37.5,
//           overflow: 'hidden',
//           alignItems: 'center',
//           justifyContent: 'center',
//           backgroundColor: '#ccc',
//         }}
//         onPress={() => setModalVisible(true)}
//       >
//         {(!booking?.Collector_Profile_Picture_Url || imageError) ? (
//           <Image
//             source={IMAGES.ProfileImage}
//             style={{ width: 70, height: 70, borderRadius: 35 }}
//             resizeMode="cover"
//           />
//         ) : (
//           <Image
//             source={{ uri: booking.Collector_Profile_Picture_Url }}
//             style={{ width: 70, height: 70, borderRadius: 35 }}
//             resizeMode="cover"
//             onError={() => setImageError(true)}
//           />
//         )}
//       </TouchableOpacity>

//       <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
//         <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
//           <ScrollView
//             style={{ flex: 1 }}
//             contentContainerStyle={{ padding: 20, paddingBottom: 20 }}
//             showsVerticalScrollIndicator={true}
//             nestedScrollEnabled={true}
//             keyboardShouldPersistTaps="handled"
//             bounces={true}
//             scrollEnabled={true}
//             alwaysBounceVertical={false}
//           >
//             <View style={{ alignItems: 'center', marginBottom: 20 }}>
//               {(!booking?.Collector_Profile_Picture_Url || modalImageError) ? (
//                 <Image
//                   source={IMAGES.ProfileImage}
//                   style={{ width, height: 300 }}
//                   resizeMode="contain"
//                 />
//               ) : (
//                 <Image
//                   source={{ uri: booking.Collector_Profile_Picture_Url }}
//                   style={{ width, height: 300 }}
//                   resizeMode="contain"
//                   onError={() => setModalImageError(true)}
//                 />
//               )}
//             </View>
//             <View style={{ paddingHorizontal: 18, marginBottom: 20 }}>
//               <Text style={{ fontWeight: '700', textAlign: 'left' }}>
//                 Name: <Text style={{ fontWeight: '400' }}>{booking.Collector_Name}</Text>
//               </Text>

//               <Text style={{ fontWeight: '700', textAlign: 'left', marginTop: 8 }}>
//                 Mobile Number: <Text style={{ fontWeight: '400' }}>{booking.Collector_Mobile_No}</Text>
//               </Text>
//             </View>
//             <View style={{ marginBottom: 20 }}>
//               <RenderHtml 
//                 contentWidth={width - 40} 
//                 source={{ html: booking.About_Collector || '' }} 
//               />
//             </View>
//             <TouchableOpacity
//               onPress={() => setModalVisible(false)}
//               style={{
//                 marginTop: 10,
//                 paddingVertical: 14,
//                 paddingHorizontal: 20,
//                 backgroundColor: '#ccc',
//                 alignItems: 'center',
//               }}
//             >
//               <Text style={{ fontWeight: 'bold', color: 'black' }}>Back</Text>
//             </TouchableOpacity>
//           </ScrollView>
//         </SafeAreaView>
//       </Modal>

//     </View>
//   );
// };

// export default HtmlContent;


import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IMAGES } from '../../utils/SharedImages';

type HtmlContentProps = {
  booking: {
    Collector_Profile_Picture_Url?: string;
    Collector_Name?: string;
    Collector_Mobile_No?: string;
    About_Collector?: string;
  };
};

const HtmlContent = ({ booking }: HtmlContentProps) => {
  const navigation = useNavigation<any>();
  const [imageError, setImageError] = useState(false);

  const handlePress = () => {
    navigation.navigate('CollectorDetails', { booking });
  };

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <TouchableOpacity
        style={{
          width: 75,
          height: 75,
          borderRadius: 37.5,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ccc',
        }}
        onPress={handlePress}
      >
        {(!booking?.Collector_Profile_Picture_Url || imageError) ? (
          <Image
            source={IMAGES.ProfileImage}
            style={{ width: 70, height: 70, borderRadius: 35 }}
            resizeMode="cover"
          />
        ) : (
          <Image
            source={{ uri: booking.Collector_Profile_Picture_Url }}
            style={{ width: 70, height: 70, borderRadius: 35 }}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

export default HtmlContent;
