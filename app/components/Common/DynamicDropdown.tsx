import {t} from 'i18next';
import React, {useMemo, useState, useCallback} from 'react';
import {I18nManager, ImageStyle, Platform, StyleSheet, Text, TextStyle, View, ViewStyle} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import Icon from 'react-native-vector-icons/Ionicons';

interface DynamicDropdownProps {
  dropdownData: any[];
  labelField: string;
  valueField: string;
  isPatient?: boolean;
  renderLabelTitle?: string;
  placeholder?: string;
  field: string;
  onSelect?: any;
  onSelectOption?: any;
  selectedOption?: any;
  labelStyle?: TextStyle;
  focusedDropdownStyle?: TextStyle;
  containerStyle?: ViewStyle;
  propRenderItemContainerStyle?: ViewStyle;
  propContainerStyle?: ViewStyle;
  showLabel?: boolean;
  propSelectedTextStyle?: TextStyle;
  propPlaceholderStyle?: TextStyle;
  propOptionTextStyle?: TextStyle;
  propIconStyle?: ImageStyle;
  disabled?: boolean;
  enableSearch?: boolean;
}

const DynamicDropdown = (props: DynamicDropdownProps) => {
  const {
    dropdownData,
    labelField,
    valueField,
    isPatient = false,
    renderLabelTitle,
    placeholder,
    field,
    onSelect,
    onSelectOption,
    selectedOption,
    labelStyle,
    focusedDropdownStyle,
    containerStyle,
    propRenderItemContainerStyle,
    propContainerStyle,
    showLabel = true,
    propSelectedTextStyle,
    propPlaceholderStyle,
    propOptionTextStyle,
    propIconStyle,
    disabled = false,
    enableSearch = false,
  } = props;

  const [isFocus, setIsFocus] = useState(false);
  const isRTL = I18nManager.isRTL;

  const processedData = useMemo(() => {
    if (!dropdownData || dropdownData.length === 0) {
      return [];
    }

    return isPatient
      ? dropdownData.map(item => {
        console.log(item.RelationShip_Name, 'item');
          const dynamicSelectedField = I18nManager.isRTL
            ? `${t(item?.RelationShip_Name)} | ${`${item?.Pt_First_Age} | ${item?.Pt_Name}`}`
            : `${`${item?.Pt_Name} | ${item?.Pt_First_Age}`} | ${item?.RelationShip_Name}`;

          return {
            ...item,
            customDisplay: dynamicSelectedField,
            [`${labelField}_Display`]: t(item?.[labelField]),
          };
        })
      : dropdownData.map(item => {
          const translatedLabel = t(item?.[labelField]);
          const normalizedLabel =
            typeof translatedLabel === 'string'
              ? translatedLabel.replace(/,\s*/g, ', ')
              : translatedLabel;

          return {...item, [`${labelField}_Display`]: normalizedLabel};
        });
  }, [dropdownData, isPatient, labelField])

  const renderLabel = useCallback(() => {
    if (selectedOption || isFocus) {
      return <Text style={[styles.label, labelStyle]}>{renderLabelTitle}</Text>;
    }
    return null;
  }, [selectedOption, isFocus, renderLabelTitle, labelStyle]);

  const renderItem = useCallback((item: any) => {
    return (
      <View style={[styles.renderItemContainer, propRenderItemContainerStyle]}>
        <Text
          style={[
            styles.renderItemText,
            propOptionTextStyle,
            {
              textAlign:'left',
              writingDirection: isRTL ? 'rtl' : 'ltr',
            },
          ]}>
          {t(item?.[`${labelField}_Display`])}
        </Text>
      </View>
    );
  }, [propRenderItemContainerStyle, propOptionTextStyle, labelField, isRTL]);

  const renderLeftIcon = useCallback(() => {
    if (!isRTL) {
      return null;
    }
    return <Text style={styles.iconText}>
      <Icon
        name="chevron-down"
        size={16}
        color="#666666"
      />
    </Text>;
  }, [isRTL]);

  const renderRightIcon = useCallback(() => {
    return null;
  }, []);







  const handleChange = useCallback((item: any) => {
    if (field === 'testCode') {
      onSelect?.(item, field);
      onSelectOption?.(item?.[labelField]);
    } else if (selectedOption !== item?.[valueField]) {
      onSelect?.(item, field);
      onSelectOption?.(item?.[valueField]);
    }
    setIsFocus(false);
  }, [field, onSelect, onSelectOption, selectedOption, labelField, valueField]);

  const isDisabled = disabled || processedData?.length === 0;

  return (
    <View style={containerStyle}>
      {showLabel ? renderLabel() : null}
      <Dropdown
        disable={isDisabled}
        style={[
          styles.dropdown,
          isRTL ? styles.dropdownArabic : styles.dropdownDefault,
          propContainerStyle,
          isFocus && focusedDropdownStyle,
          isDisabled ? styles.disabledBackground : null,
          //IS_ARABIC ? {direction: 'rtl'} : {direction: 'ltr'},
        ]}
        placeholderStyle={[
          styles.placeholderStyle,
          propPlaceholderStyle,
          {
            textAlign:'left',
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
          },
        ]}
        selectedTextStyle={[
          styles.selectedTextStyle,
          propSelectedTextStyle,
          {
            textAlign:'left',
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
            //direction: Platform.OS === 'ios' ? I18nManager.isRTL ? 'rtl' : 'ltr' : 'ltr',
          },
        ]}
         inputSearchStyle={styles.inputSearchStyle}
        iconStyle={[
          styles.iconStyle,
          isRTL ? styles.iconStyleArabic : styles.iconStyleDefault,
          propIconStyle,
        ]}
        renderLeftIcon={isRTL ? renderLeftIcon : undefined}
        renderRightIcon={isRTL ? renderRightIcon : undefined}
        data={processedData}
        renderItem={renderItem}
        search={enableSearch}
        maxHeight={300}
        labelField={isPatient ? 'customDisplay' : `${labelField}_Display`}
        valueField={field === 'testCode' ? labelField : valueField}
        placeholder={placeholder}
        searchPlaceholder={`${t('Search')}...`}
        showsVerticalScrollIndicator={false}
        value={selectedOption}
        onFocus={() => setIsFocus(true)}
       // onBlur={() => setIsFocus(false)}
        onChange={handleChange}
      />
    </View>
  );
};

export default DynamicDropdown;

const styles = StyleSheet.create({
  dropdown: {
    minHeight: 50,
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 8,
    direction: Platform.OS === 'ios' ?I18nManager.isRTL ? 'rtl' : 'ltr' : I18nManager.isRTL ? 'rtl' : 'ltr',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    
  },
  dropdownDefault: {
    paddingLeft: 10,
    paddingRight: 35,
  },
  dropdownArabic: {
    paddingLeft: 10,
    paddingRight: 10,
  },
  icon: {
    marginRight: 5,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 10,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#666666',
    paddingHorizontal: 10,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#000000',
    paddingHorizontal: 10,
    paddingRight: 24,
    textAlignVertical: 'center',
    includeFontPadding: false,
    direction: I18nManager.isRTL ? 'rtl' : 'ltr',
    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
    flexShrink: 1,
  
  },
  iconStyle: {
    width: 20,
    height: 20,
    direction: I18nManager.isRTL ? 'rtl' : 'ltr',
    //transform: IS_ARABIC ? [{rotate: '180deg'}] : [{rotate: '0deg'}],
    //tintColor: 'red',
  },
  iconText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 10,
    marginRight: 8,
  },
  iconStyleDefault: {
    marginRight: 5,
  },
  iconStyleArabic: {
    marginLeft: 5,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
    color: '#000000',
  },
  renderItemContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    //direction: IS_ARABIC ? 'rtl' : 'ltr',
    backgroundColor: '#FFFFFF',
  },
  renderItemText: {
    color: '#000000',
    lineHeight: 20,
    flexShrink: 1,
  },
  disabledBackground: {
    backgroundColor: '#F2F2F2',
  },
});
