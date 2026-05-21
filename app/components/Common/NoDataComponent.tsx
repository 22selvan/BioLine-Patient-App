import {View, Text, StyleSheet, Image} from 'react-native';
import React from 'react';
import { IMAGES } from '../../utils/SharedImages';
import {FONT_FAMILY, COLOR} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';


const NoDataComponent = () => {
   const {t} = useTranslation();
  return (
    <View style={styles.noDataContainer}>
      <Image
        source={IMAGES.NoData}
        style={styles.noDataImage}
        resizeMode="contain"
      />
      <Text style={styles.noDataText}>{t("No data available")}</Text>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataImage: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  noDataText: {
    fontSize: 16,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
});

export default NoDataComponent;
