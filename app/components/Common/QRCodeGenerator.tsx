// QRCodeGenerator.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

const QRCodeGenerator = ({ value }) => {
    console.log(value);
    
  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>QR Code Generator</Text> */}
      <QRCode
        value={value}
        size={150}
        color="black"
        backgroundColor="white"
      />
    </View>
  );
};

export default QRCodeGenerator;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5fcff',
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
  },
});
