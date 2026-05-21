import React, {useCallback, useMemo, useState} from 'react';
import {
  BottomTabBar,
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {Image, StyleSheet, Text, View} from 'react-native';
import {useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {RootState} from '../redux/Store';
import HomeScreen from '../screen/HomeScreen';
import TrendScreen from '../screen/TrendScreen';
import ProfileScreen from '../screen/ProfileScreen';
import BookingsScreen from '../screen/BookingScreen';
import {FONT_FAMILY, FONT_SIZE, COLOR} from '../utils/Constants';
import {IMAGES} from '../utils/SharedImages';
import ContactFAB from '../components/Common/ContactFAB';
import ContactUsModal, {ContactDetails} from '../components/Common/ContactUsModal';
import {useContactUsMutation} from '../redux/service/ContactUsService';
import {getLangData} from '../utils/ConfigStorage';
import {useFirstInstallTour} from '../context/FirstInstallTourContext';

const Bottom = createBottomTabNavigator();
const FAB_SIZE = 36;
const TAB_BAR_BASE_HEIGHT = 55;

interface MenuItem {
  Main_Menu_Code: string;
  Menu_Desc: string;
  component: React.ComponentType<any>;
  Selected_Tab_Icon_Url?: string;
  Tab_Icon_url?: string;
  ImageURL: any;
}

interface AppSettingDetails {
  Menu_Items: MenuItem[];
}

interface CustomTabBarProps extends BottomTabBarProps {
  onFABPress: () => void;
  isTourActive: boolean;
}

const CustomTabBar = ({
  onFABPress,
  isTourActive,
  ...props
}: CustomTabBarProps) => {
  return (
    <View style={styles.tabBarWrapper} pointerEvents="box-none">
      <BottomTabBar {...props} />
      {isTourActive ? (
        <View style={styles.tabBarTouchBlocker} pointerEvents="auto" />
      ) : null}
      <View style={styles.fabOverlay} pointerEvents="box-none">
        <ContactFAB
          onPress={() => {
            if (isTourActive) {
              return;
            }
            onFABPress();
          }}
        />
      </View>
    </View>
  );
};

const BottomNavigation = () => {
  const {t} = useTranslation();
  const {isTourBlocking: isTourActive} = useFirstInstallTour();
  const insets = useSafeAreaInsets();
  const bottomImages = useSelector(
    (state: RootState) => state.appsettings.appSettings as AppSettingDetails[],
  );
  const [contactUsAPIReq] = useContactUsMutation();
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [contactDetails, setContactDetails] = useState<ContactDetails | null>(
    null,
  );

  const fallbackMenuItems: MenuItem[] = useMemo(
    () => [
      {
        Main_Menu_Code: 'BK',
        Menu_Desc: 'Bookings',
        component: HomeScreen,
        ImageURL: IMAGES.BottomHome,
      },
      {
        Main_Menu_Code: 'LT',
        Menu_Desc: 'Lab Service',
        component: BookingsScreen,
        ImageURL: IMAGES.BottomCalender,
      },
      {
        Main_Menu_Code: 'TT',
        Menu_Desc: 'Test Trends',
        component: TrendScreen,
        ImageURL: IMAGES.BottomTrend,
      },
      {
        Main_Menu_Code: 'ST',
        Menu_Desc: 'Settings',
        component: ProfileScreen,
        ImageURL: IMAGES.ProfileImage,
      },
    ],
    [],
  );

  const menuItems: MenuItem[] = bottomImages?.[0]?.Menu_Items?.length
    ? bottomImages[0].Menu_Items
    : fallbackMenuItems;

  const componentMap: {[key: string]: React.ComponentType<any>} = {
    BK: HomeScreen,
    LT: BookingsScreen,
    TT: TrendScreen,
    ST: ProfileScreen,
  };

  const firstRenderedItem = menuItems.find(
    item => componentMap[item.Main_Menu_Code],
  );
  const initialScreen =
    firstRenderedItem?.Menu_Desc ?? menuItems[0]?.Menu_Desc ?? 'Bookings';

  const openContactUsModal = useCallback(async () => {
    setIsContactLoading(true);
    try {
      const userLang = await getLangData();
      const response: any = await contactUsAPIReq({Language: userLang}).unwrap();

      if (response?.SuccessFlag === 'true') {
        setContactDetails(response?.Message?.[0] ?? null);
        setIsContactModalVisible(true);
      }
    } catch (error: unknown) {
      console.log('Contact Us API Error', error);
    } finally {
      setIsContactLoading(false);
    }
  }, [contactUsAPIReq]);

  if (!menuItems.length) {
    return null;
  }

  return (
    <>
      <Bottom.Navigator
        initialRouteName={initialScreen}
        tabBar={props => (
          <CustomTabBar
            {...props}
            onFABPress={openContactUsModal}
            isTourActive={isTourActive}
          />
        )}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            borderTopWidth: 0.3,
            borderTopColor: '#778899',
            height: TAB_BAR_BASE_HEIGHT + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 4),
            paddingTop: 4,
          },
          tabBarLabelStyle: {
            fontSize: FONT_SIZE.S,
            fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
          },
        }}>
        {menuItems.map((item, index) => {
          const Component = componentMap[item.Main_Menu_Code];
          if (!Component) return null;

          const centerGapStyle =
            index === 1
              ? {marginRight: 24}
              : index === 2
                ? {marginLeft: 24}
                : undefined;

          return (
            <Bottom.Screen
              key={index}
              name={item.Menu_Desc}
              component={Component}
              listeners={{
                tabPress: e => {
                  if (isTourActive) {
                    e.preventDefault();
                  }
                },
              }}
              options={{
                tabBarItemStyle: centerGapStyle,
                tabBarIcon: ({focused}) => {
                  const isSettingsTab = item.Main_Menu_Code === 'ST';
                  const imageUri = focused
                    ? item.Selected_Tab_Icon_Url || ''
                    : item.Tab_Icon_url || '';
                  const iconSource = imageUri
                    ? {uri: imageUri}
                    : item.ImageURL;

                  return (
                    <Image
                      source={iconSource}
                      style={{
                        tintColor: focused
                          ? COLOR.PRIMARY_BUTTON_COLOR
                          : 'black',
                        width: 25,
                        height: 25,
                        resizeMode: 'contain',
                        borderRadius: isSettingsTab ? 20 : 0,
                        borderWidth: 0,
                      }}
                      onError={e =>
                        console.log('Image load error:', e.nativeEvent.error)
                      }
                    />
                  );
                },
                tabBarLabel: ({focused}) => (
                  <Text
                    style={{
                      color: focused ? COLOR.PRIMARY_BUTTON_COLOR : 'black',
                      fontSize: FONT_SIZE.S,
                      fontFamily: FONT_FAMILY.fontFamilyPoppinsRegular,
                    }}>
                    {t(item.Menu_Desc)}
                  </Text>
                ),
              }}
            />
          );
        })}
      </Bottom.Navigator>

      <ContactUsModal
        visible={isContactModalVisible}
        loading={isContactLoading}
        contactDetails={contactDetails}
        onClose={() => setIsContactModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'relative',
  },
  tabBarTouchBlocker: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 25,
    elevation: 25,
  },
  fabOverlay: {
    position: 'absolute',
    alignSelf: 'center',
    top: -(FAB_SIZE / 2),
    zIndex: 10,
    elevation: 10,
  },
});

export default BottomNavigation;
