"use client";

import { useEffect } from "react";
import { cartActions } from "@/components/cart/cart-store";

/** Empties the cart once the order is confirmed as paid. */
export default function ClearCart() {
  useEffect(() => {
    cartActions.clear();
  }, []);

  return null;
}
