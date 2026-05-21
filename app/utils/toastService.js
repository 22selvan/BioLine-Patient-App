import { t } from 'i18next';
import Toast from 'react-native-toast-message';

export const showToast = (type, message) => {
  Toast.show({
    type: type,
    text1: t(message),
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: 50,
    swipeable:true,
  });
};
