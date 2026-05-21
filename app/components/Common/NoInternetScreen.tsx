import React from 'react';
import {useTranslation} from 'react-i18next';
import { View, Text, StyleSheet } from 'react-native';

const NoInternetScreen = () => {
    const {t} = useTranslation();
    
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{t(("No Internet Connectio"))}n</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 20,
    color: 'red',
  },
});

export default NoInternetScreen;
