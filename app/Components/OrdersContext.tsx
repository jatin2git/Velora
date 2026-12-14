
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { CartItem } from "./CartContext";
import { supabase } from "../lib/supabase";

type CustomerDetails = {
  firstName: string;
  lastName: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  email: string;
};

export type PaymentMethod = "Prepaid" | "COD";

export type Order = {
  id: string;
  items: CartItem[];
  customer: CustomerDetails;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  createdAt: string;
};

type OrdersContextType = {
  orders: Order[];
  createOrder: (
    items: CartItem[],
    customer: CustomerDetails,
    subtotal: number,
    shipping: number,
    total: number,
    paymentMethod: PaymentMethod
  ) => Promise<string>;
};

const OrdersContext = createContext<OrdersContextType | undefined>(
  undefined
);

export function OrdersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    try {
      const savedOrders = localStorage.getItem("MuskCrave-orders");

      if (savedOrders) {
        setOrders(JSON.parse(savedOrders));
      }
    } catch (error) {
      console.error("Local orders loading error:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("MuskCrave-orders", JSON.stringify(orders));
  }, [orders]);

  const createOrder = async (
    items: CartItem[],
    customer: CustomerDetails,
    subtotal: number,
    shipping: number,
    total: number,
    paymentMethod: PaymentMethod
  ): Promise<string> => {
    const orderId = `MuskCrave-${Date.now()}`;

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      throw new Error("Customer login check nahi ho paaya.");
    }

    const paymentStatus =
      paymentMethod === "COD"
        ? "Pay on Delivery"
        : "Pending Payment";

    const orderItems = items.map((item) => ({
      id: item.id,
      product: item.product,
      quantity: item.quantity,
      selectedSet: item.selectedSet ?? null,
      unitPrice: item.unitPrice,
      unitMrp: item.unitMrp,
    }));

    const { error } = await supabase.from("orders").insert({
      order_reference: orderId,
      user_id: session?.user.id ?? null,
      customer_name: `${customer.firstName} ${customer.lastName}`,
      mobile: customer.mobile,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      pin: customer.pin,
      email: customer.email,
      total,
      status: "Pending",
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      items: orderItems,
    });

    if (error) {
      console.error("Order save error:", error);
      throw new Error("Order could not be saved.");
    }

    const newOrder: Order = {
      id: orderId,
      items,
      customer,
      subtotal,
      shipping,
      total,
      status: "Pending",
      paymentMethod,
      paymentStatus,
      createdAt: new Date().toISOString(),
    };

    setOrders((currentOrders) => [newOrder, ...currentOrders]);

    return orderId;
  };

  return (
    <OrdersContext.Provider value={{ orders, createOrder }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders must be used inside OrdersProvider");
  }

  return context;
}
