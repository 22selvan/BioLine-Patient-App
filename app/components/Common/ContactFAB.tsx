import React from 'react';
import { TouchableOpacity, Image, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { IMAGES } from '../../utils/SharedImages';
import {THEME} from '../../utils/Constants';

interface ContactFABProps {
  onPress: () => void;
}

const FAB_SIZE = 46;
const ICON_SIZE = 24;

const ContactFAB: React.FC<ContactFABProps> = ({ onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel="Contact"
      accessibilityRole="button"
    >
      <LinearGradient
        colors={THEME.BUTTON_GRADIENT_COLORS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        <Image
          source={IMAGES.ContactUs}
          style={styles.icon}
          resizeMode="contain"
        />
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gradient: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    tintColor: '#FFFFFF',
  },
});

export default ContactFAB;
