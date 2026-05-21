import React, { useState } from 'react';
import { View, Text, Image, ScrollView, Dimensions, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RenderHtml from 'react-native-render-html';
import { useNavigation } from '@react-navigation/native';
import { IMAGES } from '../utils/SharedImages';

const deviceWidth = Dimensions.get('window').width;

const CollectorDetailsScreen = ({ route }: any) => {
  const navigation = useNavigation();
  const [imageError, setImageError] = useState(false);
  const [headerImageError, setHeaderImageError] = useState(false);
  
  const { booking } = route.params || {};

  if (!booking) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No collector information available</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      {/* Header with Back Button and Collector Thumbnail */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Phlebotomist Details</Text>
        
        <View style={styles.headerImageContainer}>
          {(!booking?.Collector_Profile_Picture_Url || headerImageError) ? (
            <Image
              source={IMAGES.ProfileImage}
              style={styles.headerImage}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={{ uri: booking.Collector_Profile_Picture_Url }}
              style={styles.headerImage}
              resizeMode="cover"
              onError={() => setHeaderImageError(true)}
            />
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.imageContainer}>
          {(!booking?.Collector_Profile_Picture_Url || imageError) ? (
            <Image
              source={IMAGES.ProfileImage}
              style={styles.image}
            />
          ) : (
            <Image
              source={{ uri: booking.Collector_Profile_Picture_Url }}
              style={styles.image}
              onError={() => setImageError(true)}
            />
          )}
        </View>
        
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>
            Name: <Text style={styles.valueText}>{booking.Collector_Name}</Text>
          </Text>

          <Text style={[styles.labelText, styles.marginTop]}>
            Mobile Number: <Text style={styles.valueText}>{booking.Collector_Mobile_No}</Text>
          </Text>
        </View>
        
        <View style={styles.htmlContainer}>
          <RenderHtml 
            contentWidth={deviceWidth - 32} 
            source={{ html: booking.About_Collector || '' }} 
          />
        </View>
        
        {/* <TouchableOpacity
          style={styles.backButtonContainer}
          onPress={() => navigation.goBack()}
        >
          <View style={styles.backButton}>
            <Text style={styles.backButtonText}>Back</Text>
          </View>
        </TouchableOpacity> */}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backIconButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  headerImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  image: {
    width: deviceWidth - 32,
    height: 400,
    resizeMode: 'contain',
  },
  infoContainer: {
    marginBottom: 20,
  },
  labelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'left',
  },
  valueText: {
    fontWeight: '400',
  },
  marginTop: {
    marginTop: 8,
  },
  htmlContainer: {
    marginBottom: 20,
  },
  backButtonContainer: {
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  backButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#ccc',
    alignItems: 'center',
    borderRadius: 8,
  },
  backButtonText: {
    fontWeight: 'bold',
    color: 'black',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: 'black',
    marginBottom: 20,
  },
});

export default CollectorDetailsScreen;

