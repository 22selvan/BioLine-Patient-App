import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  I18nManager,
  Modal,
  TouchableWithoutFeedback,
  Animated,
} from 'react-native';
import {FONT_FAMILY} from '../../utils/Constants';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

const {width, height} = Dimensions.get('window');

interface LanguageOption {
  label: string;
  code: string;
}

interface LoginLanguageDropdownProps {
  options: LanguageOption[];
  selectedValue: string;
  onSelect: (code: string) => void;
  placeholder?: string;
}

const LoginLanguageDropdown: React.FC<LoginLanguageDropdownProps> = ({
  options,
  selectedValue,
  onSelect,
  placeholder = 'Select Language',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<View>(null);
  const [dropdownLayout, setDropdownLayout] = useState({x: 0, y: 0, width: 0, height: 0});
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const selectedLabel = options.find(opt => opt.code === selectedValue)?.label || placeholder;

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: isOpen ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  const handleSelect = (code: string) => {
    onSelect(code);
    setIsOpen(false);
  };

  const handleDropdownPress = () => {
    if (dropdownRef.current) {
      dropdownRef.current.measureInWindow((x, y, w, h) => {
        setDropdownLayout({
          x: x,
          y: y + h + 5,
          width: w,
          height: h,
        });
        setIsOpen(true);
      });
    } else {
      setIsOpen(true);
    }
  };

  const isRTL = I18nManager.isRTL;

  return (
    <View 
      style={styles.container} 
      ref={dropdownRef}
      onLayout={() => {
        if (dropdownRef.current && !isOpen) {
          dropdownRef.current.measureInWindow((x, y, w, h) => {
            setDropdownLayout({
              x: x,
              y: y + h + 5,
              width: w,
              height: h,
            });
          });
        }
      }}>
      <TouchableOpacity
        style={[
          styles.dropdown,
          isOpen && styles.dropdownActive,
        ]}
        onPress={handleDropdownPress}
        activeOpacity={0.8}>
        <Text
          style={[
            styles.dropdownText,
            selectedValue ? styles.selectedText : styles.placeholderText,
          ]}>
          {selectedLabel}
        </Text>
        <Animated.View
          style={[
            styles.arrowContainer,
            {
              transform: [
                {
                  rotate: rotateAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            },
          ]}>
          <Text style={styles.arrow}>▼</Text>
        </Animated.View>
      </TouchableOpacity>
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}>
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.optionsContainer,
                {
                  top: dropdownLayout.y || 100,
                  left: dropdownLayout.x || 0,
                  width: dropdownLayout.width || width * 0.5,
                },
              ]}
              onStartShouldSetResponder={() => true}>
              <FlatList
                data={options}
                keyExtractor={item => item.code}
                renderItem={({item, index}) => (
                  <TouchableOpacity
                    style={[
                      styles.option,
                      selectedValue === item.code && styles.selectedOption,
                      index === options.length - 1 && styles.lastOption,
                    ]}
                    onPress={() => handleSelect(item.code)}
                    activeOpacity={0.6}>
                    <Text
                      style={[
                        styles.optionText,
                        selectedValue === item.code && styles.selectedOptionText,
                      ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )}
                nestedScrollEnabled={true}
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width * 0.5,
    marginTop: 10,
    zIndex: 10,
    alignSelf: 'flex-start',
  },
  dropdown: {
    height: height * 0.050,
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: '#E4E6EF',
    borderRadius: 100,
    paddingHorizontal: width * 0.04,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    direction: 'ltr',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dropdownActive: {
    borderColor: '#2376F9',
    shadowColor: '#2376F9',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  dropdownText: {
    fontSize: wp('3.2%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    flex: 1,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  selectedText: {
    color: '#00071A',
  },
  placeholderText: {
    color: '#7E8299',
  },
  arrowContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  arrow: {
    fontSize: wp('2.2%'),
    color: '#3F4254',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  optionsContainer: {
    position: 'absolute',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E4E6EF',
    backgroundColor: '#fff',
    maxHeight: 180,
    minWidth: width * 0.5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    direction: 'ltr',
    overflow: 'hidden',
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: width * 0.04,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F1F5',
    direction: 'ltr',
  },
  selectedOption: {
    backgroundColor: '#F0F4FF',
    borderLeftWidth: 3,
    borderLeftColor: '#2376F9',
  },
  optionText: {
    fontSize: wp('3.2%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    color: '#3F4254',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  selectedOptionText: {
    color: '#2376F9',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontWeight: '600',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
});

export default LoginLanguageDropdown;

