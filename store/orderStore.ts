"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./cartStore";

export type OrderReservation = {
  id: string;
  createdAt: string;
  status: "Confirmed Preview Reservation";
  customer: {
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: {
    id: string;
    name: string;
    size: string;
    quantity: number;
    price: number;
    cardImageUrl: string;
  }[];
  total: number;
};

type OrderState = {
  orders: OrderReservation[];
  createOrder: (
    customer: OrderReservation["customer"],
    items: CartItem[],
    total: number
  ) => OrderReservation;
  clearOrders: () => void;
};

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      createOrder: (customer, items, total) => {
        const order: OrderReservation = {
          id: `VRN-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: "Confirmed Preview Reservation",
          customer,
          items: items.map((i) => ({
            id: i.product.id,
            name: i.product.name,
            size: i.size || i.product.sizes[0] || "M",
            quantity: i.quantity,
            price: i.product.price,
            cardImageUrl: i.product.cardImageUrl,
          })),
          total,
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },
      clearOrders: () => set({ orders: [] }),
    }),
    { name: "veron-orders-v1" }
  )
);
