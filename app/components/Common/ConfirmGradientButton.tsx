import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLOR, FONT_FAMILY, FONT_SIZE, THEME} from '../../utils/Constants';

interface GradientButtonProps {
    title: string;
    onPress: () => void;
    style?: object;
    textStyle?: object;
    noGradient?: boolean
}

const ConfirmGradientButton: React.FC<GradientButtonProps> = ({ title, onPress, style, textStyle, noGradient }) => {
    return (
        <TouchableOpacity onPress={onPress}>
            <LinearGradient
                colors={
                    noGradient
                        ? [COLOR.WHITE_COLOR, COLOR.WHITE_COLOR]
                        : THEME.BUTTON_GRADIENT_COLORS
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.gradientButton, style, noGradient && {borderWidth: 0.5, borderColor: COLOR.PRIMARY_BUTTON_COLOR}]}
            >
                <Text style={[styles.modalButtonText, textStyle, noGradient && {color: COLOR.PRIMARY_BUTTON_COLOR}]}>{title}</Text>
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    gradientButton: {
        // paddingVertical: 10,
        // paddingHorizontal: 30,
        borderRadius: 100,
        alignItems: 'center',
    },
    modalButtonText: {
        color: COLOR.PRIMARY_BUTTON_TEXT_COLOR,
        fontFamily: FONT_FAMILY.fontFamilyWixMedium,
        fontSize: FONT_SIZE.SM,
    },
});

export default ConfirmGradientButton;
