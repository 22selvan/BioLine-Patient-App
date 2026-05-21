import React, { useState } from 'react';
import {
View,
Text,
TouchableOpacity,
FlatList,
Modal,
StyleSheet
} from 'react-native';
import {FONT_FAMILY, COLOR} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';

const data = [
{ label: 'Option 1', value: 'option1' },
{ label: 'Option 2', value: 'option2' },
{ label: 'Option 3', value: 'option3' }
];

const CustomDropdown = ({
  dataSelect,
  onSelectList,
  fildName,
  stateSelection,
  setDropdownVisible,
  isDropdownVisible,
  setPtCode
}) => {

    const { t } = useTranslation();

  const getKey = (item) => {
    if (fildName === "PtCode") return item.Pt_Code;
      if (fildName === "testCode") return `${item.Test_Name} ${item.Test_Sub_Code}`;
    return item.id || item.key; // fallback
  };

  const getLabel = (item) => {
    if (fildName === "PtCode") return item.Pt_Name;
    if (fildName === "testCode") return item.Test_Name+item.Test_Sub_Code;
    return item.label || item.name || "Unknown";
  };

  const onSelect = (item) => {
    onSelectList(item, fildName);
    stateSelection(item);
    if(fildName === "PtCode")
    {
        setPtCode(item.Pt_Code)
    }
    setDropdownVisible(false);
  };

  return (
<Modal
  visible={isDropdownVisible}
  transparent
  animationType="fade"
  onRequestClose={() => setDropdownVisible(false)}
>
  <TouchableOpacity
    style={styles.modalOverlay}
    onPress={() => setDropdownVisible(false)}
    activeOpacity={1}
  >
    <View style={styles.dropdownList}>
      <FlatList
        data={dataSelect}
        keyExtractor={(item) => getKey(item)?.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => onSelect(item)}
          >
            <Text>{getLabel(item)}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('No data available')}</Text>
          </View>
        }
      />
    </View>
  </TouchableOpacity>
</Modal>

  );
};

export default CustomDropdown;

const styles = StyleSheet.create({
container: {
margin: 20
},
label: {
fontSize: 16,
marginBottom: 8
},
dropdown: {
borderWidth: 1,
borderColor: '#ccc',
padding: 10,
borderRadius: 5
},
dropdownText: {
fontSize: 16
},
modalOverlay: {
flex: 1,
justifyContent: 'center',
backgroundColor: 'rgba(0,0,0,0.3)'
},
dropdownList: {
backgroundColor: '#fff',
marginHorizontal: 40,
borderRadius: 5,
paddingVertical: 10
},
dropdownItem: {
padding: 12,
borderBottomWidth: 0.5,
borderBottomColor: '#ccc'
},
selectedText: {
marginTop: 20,
fontSize: 16,
fontFamily:FONT_FAMILY.fontFamilyAnekLatinMedium
},
  emptyContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLOR.PRIMARY_BUTTON_COLOR,
  },
});