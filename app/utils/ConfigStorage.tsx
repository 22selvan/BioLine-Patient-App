import AsyncStorage from '@react-native-async-storage/async-storage';

export const getConfigData = async () => {
  try {
    const configString = await AsyncStorage.getItem('configData');
    // console.log(configString);
    
    if (configString) {
      return JSON.parse(configString);
    }
    return null;
  } catch (error) {
    console.error('Error reading config from AsyncStorage:', error);
    return null;
  }
};

export const getLangData = async () => {
  try {
    const langData = await AsyncStorage.getItem('APP_LANGUAGE');
      return langData === 'ar' ? 'ar-SA' : 'en-US';
  } catch (error) {
    console.error('Error reading lang from AsyncStorage:', error);
    return null;
  }
};


