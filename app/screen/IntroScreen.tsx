import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useRef, useState } from 'react'
import {useTranslation} from 'react-i18next';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {FONT_FAMILY, COLOR, THEME} from '../utils/Constants';
import LinearGradient from 'react-native-linear-gradient';
import { TestTube, Home, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const DATA = [
    {
        id: '1',
        icon: TestTube,
        title: 'Book Lab Tests Easily',
        description:
            'Choose from hundreds of lab tests and packages with just a few taps',
    },
    {
        id: '2',
        icon: Home,
        title: 'Choose Home or Lab Visit',
        description:
            'Get your sample collected at home or visit any of our labs at your convenience',
    },
    {
        id: '3',
        icon: Users,
        title: 'Manage Family Members',
        description:
            'Add family members and book tests for them with ease',
    },
];

const IntroScreen = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const flatListRef = useRef(null);
    const [currentIndex, setCurrentIndex] = useState(0);

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
        setCurrentIndex(viewableItems[0]?.index);
    }).current;

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    const handleNext = async () => {
        if (currentIndex < DATA.length - 1) {
            flatListRef.current.scrollToIndex({
                index: currentIndex + 1,
            });
        } else {
            await finishIntro()
            console.log('Finish onboarding');
        }
    };

    const finishIntro = async () => {
        await AsyncStorage.setItem('notFirstTimeUser', 'true');
        navigation.replace('Login');
    }
    const renderItem = ({ item }) => (
        <View style={styles.slide}>
            <View style={styles.iconCircle}>
                <item.icon size={60} color={COLOR.PRIMARY_BUTTON_COLOR} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#fff', height: hp('100%'), width: wp('100%'), marginVertical: wp('10%') }}>
            <View style={{ height: hp('5%'), width: wp('100%'), justifyContent: 'center', alignItems: 'flex-end' }}>
                {currentIndex < 2 &&
                <TouchableOpacity style={{ width: wp('20%'), height: '80%', justifyContent: 'center', alignItems: 'center' }}
                    onPress={async () => await finishIntro()}>
                    <Text style={styles.skipTextStyle}>{t('Skip')}</Text>
                </TouchableOpacity>
                }
            </View>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', }}>
                <FlatList
                    ref={flatListRef}
                    data={DATA}
                    renderItem={renderItem}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    onViewableItemsChanged={onViewableItemsChanged}
                    viewabilityConfig={viewConfig}
                />

                {/* Pagination Dots */}
                <View style={styles.pagination}>
                    {DATA.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                currentIndex === index && styles.activeDot,
                            ]}
                        />
                    ))}
                </View>
            </View>
            <View style={{ height: hp('10%'), width: wp('100%'), justifyContent: 'center', }}>
                <LinearGradient
                    colors={THEME.BUTTON_GRADIENT_COLORS}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.proceedButton}>
                    <TouchableOpacity
                        style={styles.proceedButtonTouch}
                        onPress={() => handleNext()}>
                        <Text style={styles.proceedButtonText}>
                            {currentIndex < 2 ? t('Next') : t('Get Started')}
                        </Text>
                    </TouchableOpacity>
                </LinearGradient>
            </View>
        </View>
    )
}

export default IntroScreen

const styles = StyleSheet.create({
    skipTextStyle: {
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
        fontWeight: '500',
        fontStyle: 'normal',
        fontSize: wp('3.3%'),
        lineHeight: 21,
        letterSpacing: 0,
        textAlign: 'center',
    },

    slide: {
        width: wp('100%'),
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    image: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
        marginBottom: 30,
    },
    iconCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
        fontWeight: '600',
        fontStyle: 'normal',
        fontSize: wp('4.7%'),
        lineHeight: 30,
        letterSpacing: 0,
        textAlign: 'center',
        marginBottom: 10,
        color: '#111827',
    },
    description: {
        fontSize: wp('4.1%'),
        textAlign: 'center',
        color: '#6B7280',
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
        fontWeight: '400',
        fontStyle: 'normal',
        lineHeight: 21,
        letterSpacing: 0,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 20,
    },
    dot: {
        height: 6,
        width: 6,
        borderRadius: 3,
        backgroundColor: '#D1D5DB',
        marginHorizontal: 4,
    },
    activeDot: {
        width: 20,
        backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    },
    proceedButton: {
        marginHorizontal: wp('17%'),
        borderRadius: wp('6%'),
        backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
    },
    proceedButtonTouch: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    proceedButtonText: {
        color: '#fff',
        fontSize: wp('3.7%'),
        fontWeight: '500',
        fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
        fontStyle: 'normal',
        lineHeight: 16,
        letterSpacing: 0,
    },
})
