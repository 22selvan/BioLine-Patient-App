import i18next from 'i18next';
import { ARABIC_CODE } from '../Entities/TrendsScreen';
import { I18nManager, TextStyle } from 'react-native';

export const IS_ARABIC = i18next?.language === ARABIC_CODE;

export const textAlignLeftToRight = (): TextStyle => ({
    textAlign: IS_ARABIC ? 'left' : 'right',
  });

export const textAlignRightToLeft = (): TextStyle => ({
    textAlign: IS_ARABIC ? 'right' : 'left',

  });

const LRM = '\u200E'; // Left-to-Right Mark
// const RLM = '\u200F'; // Right-to-Left Mark

export const formatNegativeValue = (value: number) => {
  console.log('value', value,I18nManager.isRTL,IS_ARABIC);
  const numValue = Number(value);
  //const absValue = Math.abs(numValue).toFixed(2);
  const absValue = numValue.toFixed(2);
  const sign = numValue > 0 ? '-' : '';

  if (I18nManager.isRTL) {
    // Remove trailing zeros for Arabic
    console.log('absValue', absValue);
    const formattedValue = absValue
    return `${LRM}${formattedValue}${sign}`;
  }
  
  return `${sign}${absValue}`;
 
};
