// utils/cartStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_KEY = 'cart';

export const checkCartDuplicate = async (cart, newItem, checkDuplicateFn) => {
  const SelectedFirmNo: any = await AsyncStorage.getItem('FirmNo');
  const payload = {
    Firm_No: SelectedFirmNo,
    Service_Reg_Data: cart,
    New_Service_Code: newItem.Service_Code,
  };

  try {
    const result = await checkDuplicateFn(payload).unwrap();
    return result?.Message?.[0]?.Message; // Adjust according to API response structure
  } catch (error) {
    console.error('Failed to check cart duplicate:', error);
    return false;
  }
};

export const getCart = async () => {
  const json = await AsyncStorage.getItem(CART_KEY);
  return json ? JSON.parse(json) : [];
};

export const addToCart = async (item) => {
  const cart = await getCart();
  // if (cart.length >= 1){
  //   const duplicateCartItem = await checkCartDuplicate(cart, item, checkDuplicateFn)
  //   return duplicateCartItem
  // }
  const exists = cart.find(i => i.Service_Code === item.Service_Code);
  if (!exists) {
    cart.push(item);
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  }
};

export const removeFromCart = async (serviceCode) => {
  const cart = await getCart();
  const updatedCart = cart.filter(item => item.Service_Code !== serviceCode);
  await AsyncStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
};

/** Replace entire cart JSON (e.g. after reconciling prices with the server). */
export const saveCart = async cart => {
  await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
};
