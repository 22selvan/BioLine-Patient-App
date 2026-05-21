import React from 'react';
import {useTranslation} from 'react-i18next';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLOR, THEME} from '../../utils/Constants';

interface TableComponentProps {
  tableData?: Array<{Sid_Date: string; Result: string}>;
  reference?: string;
}

const TableComponent = ({ tableData, reference }: TableComponentProps) => {
const { t } = useTranslation();
  const renderHeader = () => (
<LinearGradient
  colors={THEME.BUTTON_GRADIENT_COLORS} // You can customize these
  style={[styles.tableRow, styles.headerRow]}
                    start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
>
  <Text style={[styles.tableCell, styles.headerCell]}>{t("Sid Date")}</Text>
  <Text style={[styles.tableCell, styles.headerCell]}>{t("Result")}</Text>
</LinearGradient>
  );

  return (
    <ScrollView 
      style={styles.scrollView}
      contentContainerStyle={styles.tableContainer}
      showsVerticalScrollIndicator={true}
      nestedScrollEnabled={true}
      bounces={true}>
      {renderHeader()}

      {tableData && tableData.length > 0 ? (
        tableData.map((item: {Sid_Date: string; Result: string}, index: number) => (
          <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}>
            <Text style={styles.tableCell}>{item.Sid_Date}</Text>
            <Text style={styles.tableCell}>{item.Result}</Text>
          </View>
        ))
      ) : null}

      {reference ? (
        <Text style={[styles.referenceText, {textAlign: 'left', marginLeft: 5}]}>{reference}</Text>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  tableContainer: {
    marginTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ccc',
   
  },
  headerRow: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    
  },
  tableCell: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderColor: '#ccc',
    fontSize: 14,
    color: '#333',
  },
  headerCell: {
    fontWeight: 'bold',
    color: '#fff',
  },
  rowEven: {
    backgroundColor: '#ffffff',
  },
  rowOdd: {
    backgroundColor: '#f9f9f9',
  },
  referenceText: {
    marginTop: 10,
    fontStyle: 'italic',
    fontSize: 12,
    color: '#666',
  },
});

export default TableComponent;
