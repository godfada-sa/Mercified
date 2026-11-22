"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  imageUrl: string;
  quantity: number;
  maxQuantity: number;
};

type CartState = {
  items: CartItem[];
  hydrated: boolean;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};

export { FREE_SHIPPING_THRESHOLD };

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),
      addItem: (incoming) => {
        const key = `${incoming.productId}::${incoming.colorName}::${incoming.size}`;
        const existing = get().items.find((item) => item.key === key);
        if (existing) {
          set({
            items: get().items.map((item) =>
              item.key === key
                ? {
                    ...item,
                    quantity: Math.min(item.maxQuantity, item.quantity + incoming.quantity),
                  }
                : item
            ),
            isOpen: true,
          });
          return;
        }
        set({ items: [...get().items, { ...incoming, key }], isOpen: true });
      },
      removeItem: (key) => set({ items: get().items.filter((item) => item.key !== key) }),
      setQuantity: (key, quantity) =>
        set({
          items: get()
            .items.map((item) =>
              item.key === key
                ? { ...item, quantity: Math.max(1, Math.min(item.maxQuantity, quantity)) }
                : item
            )
            .filter((item) => item.quantity > 0),
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: "mercified-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const cartCount = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);
