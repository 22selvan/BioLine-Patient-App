/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {FONT_FAMILY, THEME} from '../../utils/Constants';
import {useTranslation} from 'react-i18next';
import { ARABIC_CODE } from '../../Entities/TrendsScreen';

interface PostReviewCardProps {
  booking: {
    Post_Review: string;
  };
  postReview: string;
  setPostReview: (text: string) => void;
  handleSubmitPost: () => void;
}

const PostReviewCard: React.FC<PostReviewCardProps> = ({
  booking,
  postReview,
  setPostReview,
  handleSubmitPost,
}) => {
  const {t, i18n} = useTranslation();
  const insets = useSafeAreaInsets();

     const [keyboardHeight, setKeyboardHeight] = useState(0);
      useEffect(() => {
        const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
          setKeyboardHeight(e.endCoordinates.height);
        });
        const hideSub = Keyboard.addListener('keyboardDidHide', () => {
          setKeyboardHeight(0);
        });
        return () => {
          showSub.remove();
          hideSub.remove();
        };
      }, []);
      const computedMarginBottom =
        Platform.OS === 'android' && Platform.Version === 35
          ? keyboardHeight + 20
          : 30;
      const bottomSpacer = Math.max(computedMarginBottom, 16 + insets.bottom);
      const isArabic = i18n.language === ARABIC_CODE;

  return (
    <>
      {booking.Post_Review === '' ? (
        <View style={[styles.ratingCard, {marginBottom: bottomSpacer}]}>
          <Text style={styles.ratingTitle}>{t('Post your Review')}</Text>
          <TextInput
            onChangeText={setPostReview}
            value={postReview}
            style={[ styles.textArea, isArabic ? { textAlign: 'right', writingDirection: 'rtl' } : null ]}
            placeholder={t('Write here...')}
            placeholderTextColor="#7E8299"
            multiline
            numberOfLines={4}
            maxLength={140}
          />
          <View style={styles.submitBtnRow}>
            <LinearGradient
              colors={THEME.BUTTON_GRADIENT_COLORS}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.submitBtnGradient}>
              <TouchableOpacity
                style={styles.gradientButtonTouch}
                onPress={handleSubmitPost}>
                <Text style={styles.submitText}>{t('Post')}</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      ) : (
        <View style={{marginVertical: 20}}>
          <Text style={styles.feedbackText}>
            <Text style={styles.feedbackLabel}>{t('Feed back')}: </Text>
            {booking.Post_Review}
          </Text>
        </View>
      )}
    </>
  );
};

export default PostReviewCard;

const styles = StyleSheet.create({
  ratingCard: {
    backgroundColor: '#FFF9F4',
    borderRadius: 8,
    padding: 16,
  },
  submitBtnRow: {
    width: '100%',
    alignItems: 'center',
  },
  submitBtnGradient: {
    width: '50%',
    maxWidth: 280,
    minWidth: 140,
    alignSelf: 'center',
    overflow: 'hidden',
    borderRadius: 20,
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    alignSelf:'center',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#e4e6ef',
    backgroundColor:'#fff',
    borderRadius: 8,
    padding: 10,
    textAlignVertical: 'top',
    marginBottom: 15,
    color: '#000',
  },
  gradientButtonTouch: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 18,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold
  },
  feedbackText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
    fontWeight:'bold',
    lineHeight: 18,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
  },
  feedbackLabel: {
    fontWeight: 'bold',
    color: '#000',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium
  },
});
