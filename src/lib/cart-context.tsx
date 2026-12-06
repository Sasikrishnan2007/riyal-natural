"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem } from "./types";

const CART_STORAGE_KEY = "riya_naturals_cart_v1";

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  totalQuantity: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  replaceItems: (nextItems: CartItem[]) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Hydrate from localStorage only on the client to prevent SSR mismatch.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const sanitized = parsed.filter(
            (entry): entry is CartItem =>
              Boolean(entry) &&
              typeof entry.productId === "string" &&
              typeof entry.variantId === "string" &&
              typeof entry.name === "string" &&
              typeof entry.packSize === "string" &&
              typeof entry.price === "number" &&
              typeof entry.quantity === "number" &&
              entry.quantity > 0
          );
          setItems(sanitized);
        }
      }
    } catch {
      // Ignore malformed storage entries.
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors.
    }
  }, [items, isHydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "quantity">, quantity = 1) => {
    if (!incoming.inStock || quantity <= 0) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.variantId === incoming.variantId);
      if (existing) {
        return prev.map((item) =>
          item.variantId === incoming.variantId
            ? {
                ...item,
                ...incoming,
                quantity: Math.min(item.quantity + quantity, 99),
              }
            : item
        );
      }
      return [...prev, { ...incoming, quantity: Math.min(quantity, 99) }];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variantId === variantId ? { ...item, quantity: Math.min(quantity, 99) } : item
      )
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const replaceItems = useCallback((nextItems: CartItem[]) => {
    setItems(nextItems);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      totalQuantity,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      replaceItems,
      clearCart,
    }),
    [
      items,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      totalQuantity,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      replaceItems,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
