"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

export type CartItem = {
  product: Product;
  quantity: number;
  size: string;
};

type CartState = {
  items: CartItem[];
  lastAddedAt: number | null;
  addItem: (product: Product, size?: string) => void;
  removeItem: (id: string, size?: string) => void;
  increaseQuantity: (id: string, size?: string) => void;
  decreaseQuantity: (id: string, size?: string) => void;
  clearCart: () => void;
};

function defaultSizeFor(product: Product): string {
  if (!product.sizes || product.sizes.length === 0) return "One Size";
  return product.sizes[1] || product.sizes[0];
}

function sameLine(item: CartItem, id: string, size?: string): boolean {
  if (item.product.id !== id) return false;
  if (!size) return true;
  return (item.size || defaultSizeFor(item.product)) === size;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      lastAddedAt: null,
      addItem: (product, size) =>
        set((state) => {
          const chosenSize = size || defaultSizeFor(product);
          const exists = state.items.some((i) => sameLine(i, product.id, chosenSize));
          return {
            lastAddedAt: Date.now(),
            items: exists
              ? state.items.map((i) =>
                  sameLine(i, product.id, chosenSize)
                    ? { ...i, quantity: i.quantity + 1, size: chosenSize }
                    : i
                )
              : [...state.items, { product, quantity: 1, size: chosenSize }],
          };
        }),
      removeItem: (id, size) =>
        set((state) => ({
          items: state.items.filter((i) => !sameLine(i, id, size)),
        })),
      increaseQuantity: (id, size) =>
        set((state) => ({
          items: state.items.map((i) =>
            sameLine(i, id, size) ? { ...i, quantity: i.quantity + 1 } : i
          ),
        })),
      decreaseQuantity: (id, size) =>
        set((state) => ({
          items: state.items.flatMap((i) => {
            if (!sameLine(i, id, size)) return [i];
            if (i.quantity <= 1) return [];
            return [{ ...i, quantity: i.quantity - 1 }];
          }),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "veron-cart-v1",
    }
  )
);
