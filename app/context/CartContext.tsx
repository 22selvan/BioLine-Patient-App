import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getAllSavedImages} from '../utils/fileHelper';

interface CartItem {
  Service_Code: string;
  Service_Name: string;
  T_Bill_Amount: number;
  Organ_Name: string;
  images: any; // or ImageSourcePropType
}

interface CartContextType {
  cartItems: CartItem[];
  prescriptions: any;
  addItem: (item: CartItem) => void;
  addPrescriptions: (image: {}) => void;
  removeContext: (id: string) => void;
  removePrescriptions: (index: number) => void;
  clearCart: () => void;
  clearPrescriptions: () => void;
  /** Replace cart state and persist to @cart_items (e.g. after price refresh). */
  replaceCart: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

const CART_KEY = '@cart_items';

export const CartProvider: React.FC<{children: ReactNode}> = ({children}) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const storedCart = await AsyncStorage.getItem(CART_KEY);
        if (storedCart) setCartItems(JSON.parse(storedCart));
      } catch (e) {
        console.error('Failed to load cart', e);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const allPrescription = await getAllSavedImages();
      setPrescriptions(allPrescription);
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addItem = (item: CartItem) => {
    setCartItems(prev => {
      const exists = prev.find(i => i.Service_Code === item.Service_Code);
      return exists ? prev : [...prev, item];
    });
  };
  const addPrescriptions = (image: {}) => {
    setPrescriptions(prev => [...prev, image]);
  };

  const removeContext = (id: string) => {
    setCartItems(prev => prev.filter(item => item.Service_Code !== id));
  };

  const removePrescriptions = (index: number) => {
    setPrescriptions(prev => prev.filter((_, i) => i !== index));
  };
  const clearCart = () => {
    setCartItems([]);
  };

  const replaceCart = useCallback((items: CartItem[]) => {
    setCartItems(items);
  }, []);

  const clearPrescriptions = () => {
    setPrescriptions([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        prescriptions,
        addItem,
        addPrescriptions,
        removeContext,
        removePrescriptions,
        clearCart,
        clearPrescriptions,
        replaceCart,
      }}>
      {children}
    </CartContext.Provider>
  );
};
