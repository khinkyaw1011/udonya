"use client";

import { useEffect, useState } from "react";
import { cartActions } from "@/components/cart/cart-store";

type AddToCartButtonProps = {
  menuItemId: string;
  name: string;
  className?: string;
  addedClassName?: string;
};

export default function AddToCartButton({ menuItemId, name, className, addedClassName }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [added]);

  return (
    <button
      aria-label={`${name}をカートに入れる`}
      className={`${className ?? ""} ${added ? (addedClassName ?? "") : ""}`}
      onClick={() => {
        cartActions.add(menuItemId);
        setAdded(true);
      }}
      type="button"
    >
      {added ? "追加しました ✓" : "カートに入れる"}
    </button>
  );
}
