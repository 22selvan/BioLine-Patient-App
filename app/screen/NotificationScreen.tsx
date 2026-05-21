import React, {useEffect, useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
  RefreshControl,
  Platform,
  InteractionManager,
} from 'react-native';
import {ICONS, IMAGES} from '../utils/SharedImages';
import {COLOR, FONT_FAMILY, FONT_SIZE} from '../utils/Constants';
import {useNotificationListMutation} from '../redux/service/NotificationListService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNotificationUpdateMutation} from '../redux/service/NotificationUpdateService';
import SpinnerIndicator from '../components/Common/SpinnerIndicator';
import ConfirmGradientButton from '../components/Common/ConfirmGradientButton';
import {useTranslation} from 'react-i18next';
import {showToast} from '../utils/toastService';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ARABIC_CODE } from '../Entities/TrendsScreen';
const {width, height} = Dimensions.get('window');

// Memoized separator component
const ItemSeparator = React.memo(() => <View style={styles.separator} />);

// Memoized NotificationItem component - moved outside to prevent recreation
const NotificationItem = React.memo(
  ({ item, onToggleExpand, translateTimeAgo, t }: any) => {
    console.log(item,"item")
    const message = item?.message || '';

    return (
      <View
        style={[
          styles.notificationItem,
          !item.isRead && styles.unreadBackground,
        ]}>
        <TouchableOpacity activeOpacity={0.7}>
          <View style={styles.notificationContent}>
            <View style={styles.iconWrapper}>
              <Image
                source={
                  item.isRead
                    ? IMAGES.unselectedCalendar
                    : IMAGES.selectedCalendar
                }
                style={styles.notificationImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.textContainer}>
              <View style={styles.packageHeader}>
                <Text style={styles.title}>{t(item?.title || 'Notification')}</Text>
              </View>
              <View style={styles.messageRow}>
                <Text
                  style={styles.message}
                  numberOfLines={item.expanded ? 0 : 1}>
                  {message}
                </Text>
              </View>
            </View>

            <View style={styles.timeAndButton}>
              <Text style={styles.timeText}>
                {translateTimeAgo(item?.time || '')}
              </Text>
              <TouchableOpacity
                style={styles.viewMoreButton}
                onPress={() => onToggleExpand(item?.id)}
                activeOpacity={0.7}>
                <Text style={styles.viewMoreText}>
                  {item?.expanded ? t('View Less') : t('View More')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for better performance
    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.item.isRead === nextProps.item.isRead &&
      prevProps.item.expanded === nextProps.item.expanded &&
      prevProps.item.message === nextProps.item.message &&
      prevProps.item.time === nextProps.item.time
    );
  },
);

NotificationItem.displayName = 'NotificationItem';

const NotificationScreen = ({navigation}: any) => {
  // State
  const {t, i18n} = useTranslation();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [isConfirmMarkAllVisible, setConfirmMarkAllVisible] = useState(false);
  const [isConfirmClearAllVisible, setConfirmClearAllVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  // API
  const [notificationListAPIReq, {isLoading}] = useNotificationListMutation();
  const [notificationUpdateAPIReq] = useNotificationUpdateMutation();

  // Memoized function to get username
  const getUsername = useCallback(async (): Promise<string | null> => {
    try {
      const storedUserDetails: any = await AsyncStorage.getItem('userDetails');
      if (storedUserDetails) {
        const parsedDetails = JSON.parse(storedUserDetails);
        return parsedDetails?.UserName || null;
      }
      return null;
    } catch (error) {
      return null;
    }
  }, []);

  // Fetch username on mount
  useEffect(() => {
    const loadUsername = async () => {
      const user = await getUsername();
      setUsername(user);
    };
    loadUsername();
  }, [getUsername]);

  const fetchNotifications = useCallback(async () => {
    try {
      const currentUsername = username || await getUsername();
      if (!currentUsername) {
        setRefreshing(false);
        return;
      }

      const response: any = await notificationListAPIReq({
        Username: currentUsername,
      });
      
      // Use InteractionManager to defer heavy data processing
      InteractionManager.runAfterInteractions(() => {
        if (
          response?.data?.SuccessFlag === 'true' &&
          Array.isArray(response.data.Message)
        ) {
          // Use flatMap for better performance
          const allNotifications = response.data.Message.flatMap(
            (section: any) => {
              if (Array.isArray(section.Notification_List)) {
                return section.Notification_List.map((item: any) => ({
                  id: item.Notification_Id,
                  title: 'Notification',
                  message: item.Notify_Message,
                  time: item.Time_Diff_Desc,
                  isRead: item.IsRead !== '0',
                  expanded: false,
                }));
              }
              return [];
            },
          );

          setNotifications(allNotifications);
        } else {
          setNotifications([]);
        }
        setRefreshing(false);
      });
    } catch (error) {
      setRefreshing(false);
    }
  }, [username, getUsername, notificationListAPIReq]);

  useEffect(() => {
    if (username) {
      fetchNotifications();
    }
  }, [username, fetchNotifications]);

  const handleBack = useCallback(() => {
    navigation.pop(1);
  }, [navigation]);

  const handleMarkAllAsRead = useCallback(() => {
    setConfirmMarkAllVisible(true);
  }, []);

  const confirmMarkAllAsRead = useCallback(async () => {
    try {
      const currentUsername = username || await getUsername();
      if (!currentUsername) {
        showToast('error', 'User not found');
        setConfirmMarkAllVisible(false);
        return;
      }

      const unreadNotifications = notifications.filter(n => !n.isRead);
      if (unreadNotifications.length === 0) {
        showToast('info', 'All notifications are already read');
        setConfirmMarkAllVisible(false);
        return;
      }

      // Optimistically update UI
      setNotifications(prev =>
        prev.map(notification => ({...notification, isRead: true})),
      );

      // Update API calls in parallel
      await Promise.all(
        unreadNotifications.map(notification =>
          notificationUpdateAPIReq({
            Username: currentUsername,
            Notify_Id: notification.id,
            Notify_Status: 'R',
          }),
        ),
      );
      showToast('success', 'All notifications marked as read successfully');
    } catch (error) {
      // Revert on error
      showToast('error', 'Failed to mark notifications as read');
      fetchNotifications();
    } finally {
      setConfirmMarkAllVisible(false);
    }
  }, [username, notifications, getUsername, notificationUpdateAPIReq, fetchNotifications, t]);

  const handleClearAll = useCallback(() => {
    setConfirmClearAllVisible(true);
  }, []);

  const confirmClearAll = useCallback(async () => {
    try {
      const currentUsername = username || await getUsername();
      if (!currentUsername) {
        showToast('error', 'User not found');
        setConfirmClearAllVisible(false);
        return;
      }

      if (notifications.length === 0) {
        showToast('info', 'No notifications found');
        setConfirmClearAllVisible(false);
        return;
      }

      // Update API calls in parallel
      await Promise.all(
        notifications.map(notification =>
          notificationUpdateAPIReq({
            Username: currentUsername,
            Notify_Id: notification.id,
            Notify_Status: 'C',
          }),
        ),
      );
      setNotifications([]);
      showToast('success', 'All notifications cleared successfully');
    } catch (error) {
      showToast('error', 'Failed to clear notifications');
    } finally {
      setConfirmClearAllVisible(false);
    }
  }, [username, notifications, getUsername, notificationUpdateAPIReq, t]);

  const toggleExpand = useCallback(async (notificationId: string) => {
    // Optimistically update UI first for instant feedback
    setNotifications(prev => {
      const notification = prev.find(n => n.id === notificationId);
      if (!notification) return prev;
      
      return prev.map(n =>
        n.id === notificationId
          ? {...n, expanded: !n.expanded, isRead: true}
          : n,
      );
    });

    // Defer API call to avoid blocking UI
    InteractionManager.runAfterInteractions(async () => {
      try {
        const currentUsername = username || await getUsername();
        if (!currentUsername) return;

        const notification = notifications.find(n => n.id === notificationId);
        if (notification && !notification.isRead) {
          await notificationUpdateAPIReq({
            Username: currentUsername,
            Notify_Id: notificationId,
            Notify_Status: 'R',
          });
        }
      } catch (error) {
        // Revert on error
        fetchNotifications();
      }
    });
  }, [username, notifications, getUsername, notificationUpdateAPIReq, fetchNotifications]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, [fetchNotifications]);

  const translateTimeAgo = useCallback((timeStr: string) => {
    if (!timeStr) return '';
    
    // Remove any existing "ago" text to avoid duplication
    const cleanedStr = timeStr.replace(/\s*ago\s*/gi, '').trim();
    const parts = cleanedStr.split(/\s+/);
    if (parts.length < 2) return timeStr;

    // Extract count and unit (handle formats like "42 minutes" or "4 hours")
    const count = parts[0];
    const unit = parts[1].toLowerCase();

    let translatedUnit = '';
    switch (unit) {
      case 'minutes':
      case 'minute':
        translatedUnit = count === '1' ? t('minute') : t('minutes');
        break;
      case 'mins':
      case 'min':
        translatedUnit = count === '1' ? t('min') : t('mins');
        break;
      case 'secs':
      case 'sec':
        translatedUnit = count === '1' ? t('Sec') : t('Secs');
        break;
      case 'hours':
      case 'hour':
        translatedUnit = count === '1' ? t('hour') : t('hours');
        break;
      case 'days':
      case 'day':
        translatedUnit = count === '1' ? t('day') : t('days');
        break;
      default:
        translatedUnit = unit;
    }

    // Check if current language is Arabic (handle 'ar', 'ar-SA', etc.)
    const currentLang = i18n.language || '';
    const isArabic = currentLang === ARABIC_CODE || currentLang.startsWith('ar');
    
    // Get translated "ago" text, with fallback to Arabic if translation fails
    let agoText = t('ago');
    // If translation returns 'ago' (meaning translation not found) and we're in Arabic, use hardcoded Arabic
    if (isArabic && (agoText === 'ago' || !agoText)) {
      agoText = 'منذ';
    } else if (!agoText || agoText === 'ago') {
      agoText = 'ago';
    }
    
    // In Arabic, "ago" (منذ) comes before the number and unit
    if (isArabic) {
      return `${agoText} ${count} ${translatedUnit}`;
    }
    return `${count} ${translatedUnit} ${agoText}`;
  }, [t, i18n]);

  console.log(notifications,"notifications")

  // Memoized filtered notifications
  const filteredNotifications = useMemo(() => {
    return activeTab === 'unread'
      ? notifications.filter((item: any) => !item.isRead)
      : notifications;
  }, [notifications, activeTab]);

  const renderItem = useCallback(
    ({ item }: any) => (
      <NotificationItem
        item={item}
        onToggleExpand={toggleExpand}
        translateTimeAgo={translateTimeAgo}
        t={t}
      />
    ),
    [toggleExpand, translateTimeAgo, t],
  );

  const keyExtractor = useCallback((item: any) => item.id, []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: 120, // More accurate item height including padding and separator
      offset: 120 * index,
      index,
    }),
    [],
  );


  const handleTabChange = useCallback((tab: 'all' | 'unread') => {
    setActiveTab(tab);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          activeOpacity={0.7}>
          {t('<') === '<' ? (
            <ICONS.LeftIcon width={20} height={20} />
          ) : (
            <ICONS.RightIcon width={20} height={20} />
          )}
          <Text style={styles.header}>{t('Notifications')}</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => handleTabChange('all')}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'all' && styles.tabTextActive,
            ]}>
            {t('All')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => handleTabChange('unread')}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'unread' && styles.tabTextActive,
            ]}>
            {t('Unread')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.markAll}
          onPress={handleMarkAllAsRead}
          disabled={filteredNotifications.length === 0}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.markAllText,
              filteredNotifications.length === 0 && styles.disabledText,
            ]}>
            {t('Mark all as read')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.clearAll}
          onPress={handleClearAll}
          disabled={filteredNotifications.length === 0}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.clearAllText,
              filteredNotifications.length === 0 && styles.disabledText,
            ]}>
            {t('Clear All')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loader or Empty or List */}
      {isLoading ? (
        <SpinnerIndicator />
      ) : filteredNotifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('No notifications found.')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          removeClippedSubviews={Platform.OS === 'android'}
          maxToRenderPerBatch={15}
          updateCellsBatchingPeriod={100}
          initialNumToRender={15}
          windowSize={5}
          getItemLayout={getItemLayout}
          legacyImplementation={false}
        />
      )}

      {/* Confirm Mark All Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isConfirmMarkAllVisible}
        onRequestClose={() => setConfirmMarkAllVisible(false)}>
        <TouchableWithoutFeedback
          onPress={() => setConfirmMarkAllVisible(false)}>
          <View style={styles.centeredView}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalView}>
                <Text style={styles.modalText}>
                  {t('Are you sure you want to mark all as read?')}
                </Text>
                <View style={styles.modalButtonContainer}>
                  <ConfirmGradientButton
                    title={t('Cancel')}
                    onPress={() => setConfirmMarkAllVisible(false)}
                    style={styles.gradientButton1}
                    noGradient={false}
                  />
                  <ConfirmGradientButton
                    title={t('Confirm')}
                    onPress={confirmMarkAllAsRead}
                    style={styles.gradientButton1}
                    noGradient={true}
                  />
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Confirm Clear All Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isConfirmClearAllVisible}
        onRequestClose={() => setConfirmClearAllVisible(false)}>
        <TouchableWithoutFeedback
          onPress={() => setConfirmClearAllVisible(false)}>
          <View style={styles.centeredView}>
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.modalView}>
                <Text style={styles.modalText}>
                  {t('Are you sure you want to clear all notifications?')}
                </Text>
                <View style={styles.modalButtonContainer}>
                  <ConfirmGradientButton
                    title={t('Cancel')}
                    onPress={() => setConfirmClearAllVisible(false)}
                    style={styles.gradientButton1}
                    noGradient={false}
                  />
                  <ConfirmGradientButton
                    title={t('Confirm')}
                    onPress={confirmClearAll}
                    style={styles.gradientButton1}
                    noGradient={true}
                  />
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default NotificationScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.02,
  },
  backButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    columnGap: 10,
    alignItems: 'center',
    paddingLeft: wp('3%'),
  },
  header: {
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
    color: '#00071A',
    paddingVertical: hp('1.5%'),
    fontSize: wp('4.5%'),
    fontWeight: '600',
    marginLeft: wp('2%'),
  },
  tabContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: wp('4%'),
  },
  tabButton: {
    marginRight: 16,
  },
  disabledText: {
    color: '#A9A9A9',
  },
  tabTextActive: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '600',
    fontSize: wp('3.5%'),
    paddingBottom: 1,
    borderBottomWidth: 2,
    borderBottomColor: COLOR.PRIMARY_BUTTON_COLOR,
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinSemiBold,
  },
  tabText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontWeight: '500',
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  markAll: {
    marginLeft: 'auto',
    marginRight: 16,
  },
  clearAll: {
    marginLeft: 'auto',
  },
  markAllText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  clearAllText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('3.5%'),
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  notificationItem: {
    flexDirection: 'column',
    padding: 12,
    borderRadius: 8,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unreadBackground: {
    backgroundColor: COLOR.PRIMARY_BUTTON_LIGHT_COLOR,
  },
  iconWrapper: {
    backgroundColor: COLOR.WHITE_COLOR,
    padding: 2,
    borderRadius: 50,
    marginRight: 10,
    marginTop: 4,
  },
  notificationImage: {
    width: wp('8%'),
    height: wp('8%'),
    resizeMode: 'contain',
  },
  textContainer: {
    flex: 1,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontWeight: '500',
    marginBottom: 2,
    fontSize: wp('3.5%'),
    color: '#181C32',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  message: {
    color: '#666',
    fontSize: wp('3%'),
    fontWeight: '400',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinRegular,
    flex: 1,
  },
  timeAndButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    color: '#7E8299',
    fontSize: wp('2.5%'),
    marginLeft: 8,
    fontWeight: '400',
  },
  separator: {
    height: 1,
    backgroundColor: '#E4E6EF',
    marginVertical: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: wp('4%'),
    color: '#7E8299',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  listContent: {
    paddingBottom: 20,
    paddingHorizontal: wp('4%'),
  },
  viewMoreButton: {
    marginLeft: 8,
  },
  viewMoreText: {
    color: COLOR.PRIMARY_BUTTON_COLOR,
    fontSize: wp('2.5%'),
    fontWeight: '500',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
  },
  centeredView: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientButton1: {
    width: wp('20%'),
    height: wp('8%'),
    borderRadius: wp('100%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalView: {
    backgroundColor: COLOR.WHITE_COLOR,
    borderRadius: 10,
    paddingVertical: 20,
    paddingHorizontal: wp('3%'),
    width: '80%',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.fontFamilyAnekLatinMedium,
    fontSize: FONT_SIZE.M,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
