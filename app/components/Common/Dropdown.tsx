import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image } from 'react-native';
import { IMAGES } from '../../utils/SharedImages';
import { FONT_FAMILY } from '../../utils/Constants';


const CustomDropdown = ({ options, selectedValue, setValue, placeholder, dropdownKey, currentDropdown, setCurrentDropdown, setindexValue }: any) => {
  return (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setCurrentDropdown(currentDropdown === dropdownKey ? null : dropdownKey)}>
        <Text style={[styles.dropdownText, !selectedValue && styles.placeholderText]}>
          {selectedValue || placeholder}
        </Text>
        <Image source={IMAGES.DownArrow} style={styles.dropdownIcon} />
      </TouchableOpacity>
      {currentDropdown === dropdownKey && (
        <View style={styles.dropdownOptions}>
          <FlatList
            data={options}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  setindexValue(item.value); // Use the setindexValue function
                  setValue(item.label);
                  setCurrentDropdown(null);
                }}>
                <Text style={styles.dropdownItemText}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};



const styles = {
  dropdownContainer: {
    // marginBottom: 10,
  },
  dropdown: {
    borderRadius: 100,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  dropdownText: {
    fontSize: 16,
  },
  placeholderText: {
    color: '#7E8299',
  },
  dropdownIcon: {
    width: 10, height: 12, tintColor: '#82869D', resizeMode: 'contain',
  },
  dropdownOptions: {
    borderRadius: 20,
    marginTop: 5,
    maxHeight: 150,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: 'white',
  },
  dropdownItemText: {
    fontSize: 16,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#7E8299'
  },
};
export default CustomDropdown;
