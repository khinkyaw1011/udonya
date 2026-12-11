"use client";

import { useSyncExternalStore } from "react";

/** Cart kept in localStorage. Stores ids + quantities only; prices always come from the server. */

export type CartLine = { menuItemId: string; quantity: number };

const STORAGE_KEY = "oishii-cart-v1";
const MAX_QUANTITY = 20;
const EMPTY: CartLine[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedLines: CartLine[] = EMPTY;

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.menuItemId === "string" &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
}

function parse(raw: string | null): CartLine[] {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter(isCartLine).map((line) => ({ ...line, quantity: Math.min(line.quantity, MAX_QUANTITY) }))
      : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartLine[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLines = parse(raw);
  }
  return cachedLines;
}

function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(lines: CartLine[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  listeners.forEach((listener) => listener());
}

export const cartActions = {
  add(menuItemId: string, quantity = 1): void {
    const lines = getSnapshot();
    const existing = lines.find((line) => line.menuItemId === menuItemId);
    write(
      existing
        ? lines.map((line) =>
            line.menuItemId === menuItemId
              ? { ...line, quantity: Math.min(line.quantity + quantity, MAX_QUANTITY) }
              : line,
          )
        : [...lines, { menuItemId, quantity: Math.min(quantity, MAX_QUANTITY) }],
    );
  },
  setQuantity(menuItemId: string, quantity: number): void {
    const lines = getSnapshot();
    write(
      quantity <= 0
        ? lines.filter((line) => line.menuItemId !== menuItemId)
        : lines.map((line) =>
            line.menuItemId === menuItemId ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line,
          ),
    );
  },
  remove(menuItemId: string): void {
    write(getSnapshot().filter((line) => line.menuItemId !== menuItemId));
  },
  /** Drops lines whose dish is no longer on the menu. */
  keepOnly(menuItemIds: ReadonlySet<string>): void {
    const lines = getSnapshot();
    const kept = lines.filter((line) => menuItemIds.has(line.menuItemId));
    if (kept.length !== lines.length) write(kept);
  },
  clear(): void {
    write(EMPTY);
  },
};

export const CART_MAX_QUANTITY = MAX_QUANTITY;

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useCartCount(): number {
  return useCartLines().reduce((sum, line) => sum + line.quantity, 0);
}
