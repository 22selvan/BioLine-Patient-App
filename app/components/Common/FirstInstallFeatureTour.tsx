import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  I18nManager,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import Animated, {FadeIn, FadeOut, SlideInRight} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLOR, FONT_FAMILY, THEME} from '../../utils/Constants';
import {
  MapPin,
  ShoppingCart,
  Bell,
  Users,
  LayoutGrid,
  Sparkles,
  MessageCircle,
} from 'lucide-react-native';

/** Same key as legacy copilot tour so users who already completed it are not prompted again. */
export const HAS_SEEN_FEATURE_TOUR = 'hasSeenHomeTour';

const STEP_ICON_COLORS = [
  '#EF4444',
  COLOR.PRIMARY_BUTTON_COLOR,
  '#6366F1',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
];

type FirstInstallFeatureTourProps = {
  visible: boolean;
  onComplete: () => void;
};

const FirstInstallFeatureTour = ({
  visible,
  onComplete,
}: FirstInstallFeatureTourProps) => {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const [stepIndex, setStepIndex] = useState(0);

  const steps = useMemo(
    () => [
      {bodyKey: 'tour.step1.body' as const, Icon: MapPin},
      {bodyKey: 'tour.step2.body' as const, Icon: ShoppingCart},
      {bodyKey: 'tour.step3.body' as const, Icon: Bell},
      {bodyKey: 'tour.step4.body' as const, Icon: Users},
      {bodyKey: 'tour.step5.body' as const, Icon: LayoutGrid},
      {bodyKey: 'tour.step6.body' as const, Icon: Sparkles},
      {bodyKey: 'tour.step7.body' as const, Icon: MessageCircle},
    ],
    [],
  );

  const total = steps.length;
  const isLast = stepIndex >= total - 1;
  const StepIcon = steps[stepIndex]?.Icon ?? MapPin;
  const iconColor = STEP_ICON_COLORS[stepIndex] ?? COLOR.PRIMARY_BUTTON_COLOR;

  useEffect(() => {
    if (visible) {
      setStepIndex(0);
    }
  }, [visible]);

  const goNext = useCallback(() => {
    if (isLast) {
      onComplete();
      return;
    }
    setStepIndex(i => Math.min(i + 1, total - 1));
  }, [isLast, onComplete, total]);

  const goSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={goSkip}>
      <Pressable style={styles.backdrop} onPress={goSkip}>
        <Pressable
          style={[
            styles.cardWrap,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 8,
              paddingTop: Math.max(insets.top, 12) + 8,
            },
          ]}
          onPress={e => e.stopPropagation()}>
          <Animated.View
            key={stepIndex}
            entering={
              I18nManager.isRTL
                ? FadeIn.duration(320)
                : SlideInRight.duration(350)
            }
            exiting={FadeOut.duration(160)}
            style={styles.card}>
            <View style={styles.stepRow}>
              <Text style={styles.stepLabel}>
                {t('tour.stepProgress', {current: stepIndex + 1, total})}
              </Text>
            </View>

            <Animated.View
              key={`icon-${stepIndex}`}
              entering={FadeIn.delay(40).duration(280)}
              style={styles.iconRing}>
              <LinearGradient
                colors={[`${iconColor}22`, `${iconColor}08`]}
                style={styles.iconGradient}>
                <StepIcon size={44} color={iconColor} strokeWidth={2} />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              key={`body-${stepIndex}`}
              entering={
                I18nManager.isRTL
                  ? FadeIn.duration(280)
                  : SlideInRight.delay(50).duration(280)
              }
              exiting={FadeOut.duration(120)}>
              <Text style={styles.body}>{t(steps[stepIndex].bodyKey)}</Text>
            </Animated.View>

            <View style={styles.dotsRow}>
              {steps.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, i === stepIndex && styles.dotActive]}
                />
              ))}
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={goSkip} hitSlop={12}>
                <Text style={styles.skip}>{t('tour.skip')}</Text>
              </TouchableOpacity>
              <LinearGradient
                colors={THEME.BUTTON_GRADIENT_COLORS}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.nextGrad}>
                <TouchableOpacity
                  style={styles.nextTouch}
                  onPress={goNext}
                  activeOpacity={0.85}>
                  <Text style={styles.nextText}>
                    {isLast ? t('tour.finish') : t('tour.next')}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </Animated.View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'flex-end',
  },
  cardWrap: {
    paddingHorizontal: wp('5%'),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('5%'),
    paddingHorizontal: wp('6%'),
    paddingVertical: hp('2.8%'),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  },
  stepRow: {
    marginBottom: hp('1.2%'),
  },
  stepLabel: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontSize: wp('3.4%'),
    color: '#64748B',
    letterSpacing: 0.3,
  },
  iconRing: {
    alignSelf: 'center',
    marginVertical: hp('1.6%'),
  },
  iconGradient: {
    width: wp('26%'),
    height: wp('26%'),
    borderRadius: wp('13%'),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  body: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    fontSize: wp('4.1%'),
    lineHeight: wp('5.8%'),
    color: '#0F172A',
    textAlign: 'center',
    minHeight: hp('14%'),
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: hp('1.4%'),
    marginBottom: hp('2%'),
    paddingHorizontal: wp('2%'),
  },
  dot: {
    flex: 1,
    maxWidth: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
  },
  dotActive: {
    backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    maxWidth: 48,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp('0.5%'),
  },
  skip: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: wp('3.6%'),
    color: '#64748B',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  nextGrad: {
    borderRadius: wp('8%'),
    overflow: 'hidden',
    minWidth: wp('32%'),
  },
  nextTouch: {
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('8%'),
    alignItems: 'center',
  },
  nextText: {
    color: '#FFF',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    fontSize: wp('3.7%'),
  },
});

export default FirstInstallFeatureTour;
