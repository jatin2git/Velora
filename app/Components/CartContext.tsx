
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Product, SetOption } from "../data/products";

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
  selectedSet?: SetOption;
  unitPrice: number;
  unitMrp: number;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product, selectedSet?: SetOption) => void;
  removeFromCart: (cartItemId: string) => void;
  increaseQuantity: (cartItemId: string) => void;
  decreaseQuantity: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("MuskCrave-cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const normalizedCart: CartItem[] = parsedCart.map((item: any) => {
            const selectedSet = item.selectedSet;

            return {
              id:
                item.id ??
                `${item.product.id}:${selectedSet?.id ?? "default"}`,
              product: item.product,
              quantity: Number(item.quantity) || 1,
              selectedSet,
              unitPrice: Number(
                item.unitPrice ?? selectedSet?.price ?? item.product.price
              ),
              unitMrp: Number(
                item.unitMrp ?? selectedSet?.mrp ?? item.product.mrp ?? item.product.price
              ),
            };
          });

          setCartItems(normalizedCart);
        }
      }
    } catch (error) {
      console.error("Cart loading error:", error);
    }

    setCartLoaded(true);
  }, []);

  useEffect(() => {
    if (cartLoaded) {
      localStorage.setItem("MuskCrave-cart", JSON.stringify(cartItems));
    }
  }, [cartItems, cartLoaded]);

  const addToCart = (product: Product, selectedSet?: SetOption) => {
    const cartItemId = `${product.id}:${selectedSet?.id ?? "default"}`;

    const unitPrice = selectedSet?.price ?? product.price;
    const unitMrp = selectedSet?.mrp ?? product.mrp ?? product.price;

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === cartItemId
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentItems,
        {
          id: cartItemId,
          product,
          quantity: 1,
          selectedSet,
          unitPrice,
          unitMrp,
        },
      ];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems((items) =>
      items.filter((item) => item.id !== cartItemId)
    );
  };

  const increaseQuantity = (cartItemId: string) => {
    setCartItems((items) =>
      items.map((item) =>
        item.id === cartItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (cartItemId: string) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
