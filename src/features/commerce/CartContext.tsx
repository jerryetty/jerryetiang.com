import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Cart } from '../../types';
import { apiClient } from '../../lib/api/client';

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, variantId?: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue>({
  cart: null,
  loading: false,
  drawerOpen: false,
  setDrawerOpen: () => {},
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
  clearCart: async () => {},
  refreshCart: async () => {},
});

const CART_TOKEN_KEY = 'je_cart_token';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const getToken = () => {
    try {
      let token = sessionStorage.getItem(CART_TOKEN_KEY);
      if (!token) {
        token = `cart_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        sessionStorage.setItem(CART_TOKEN_KEY, token);
      }
      return token;
    } catch {
      return 'cart_session_default';
    }
  };

  const refreshCart = useCallback(async () => {
    const token = getToken();
    const data = await apiClient.getCart(token);
    setCart(data);
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(async (productId: string, variantId?: string, quantity = 1) => {
    setLoading(true);
    try {
      const updated = await apiClient.mutateCart({
        token: getToken(),
        action: 'add',
        product_id: productId,
        variant_id: variantId,
        quantity,
      });
      setCart(updated);
      setDrawerOpen(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    setLoading(true);
    try {
      const updated = await apiClient.mutateCart({
        token: getToken(),
        action: 'update',
        item_id: itemId,
        quantity,
      });
      setCart(updated);
    } finally {
      setLoading(false);
    }
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    setLoading(true);
    try {
      const updated = await apiClient.mutateCart({
        token: getToken(),
        action: 'remove',
        item_id: itemId,
      });
      setCart(updated);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearCart = useCallback(async () => {
    setLoading(true);
    try {
      const updated = await apiClient.mutateCart({
        token: getToken(),
        action: 'clear',
      });
      setCart(updated);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  return useContext(CartContext);
}
