import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

interface CartItem {
  id: string;
  productId: string;
  variantId?: string | null;
  productName: string;
  productSlug: string;
  variantName?: string | null;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  availableStock: number;
  isOutOfStock?: boolean;
  isStockExceeded?: boolean;
}

interface Cart {
  cartId: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  appliedCoupon: { code: string; description: string; discount: number } | null;
  couponError?: string | null;
  total: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  hasStockIssue?: boolean;
}

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (data: { productId: string; variantId?: string; quantity?: number }, options?: { openDrawer?: boolean }) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: (coupon?: string) => Promise<Cart | null>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const refreshCart = async (coupon?: string): Promise<Cart | null> => {
    try {
      const res = await api.getCart(coupon);
      setCart(res.cart);
      return res.cart;
    } catch (err) {
      console.error("Failed to load cart", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen((prev) => !prev);

  const addToCart = async (
    data: { productId: string; variantId?: string; quantity?: number },
    options?: { openDrawer?: boolean }
  ) => {
    const res = await api.addToCart(data);
    setCart(res.cart);
    if (options?.openDrawer) {
      setIsOpen(true);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    const res = await api.updateCartItem(itemId, quantity);
    setCart(res.cart);
  };

  const removeItem = async (itemId: string) => {
    const res = await api.removeCartItem(itemId);
    setCart(res.cart);
  };

  const clearCart = async () => {
    if (!cart?.items?.length) return;
    for (const item of cart.items) {
      await api.removeCartItem(item.id);
    }
    await refreshCart();
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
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
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
