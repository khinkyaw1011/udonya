/** Delivery numbers shared by the checkout UI (display) and the server (enforcement). */

export type Fulfillment = "pickup" | "delivery";

export const DELIVERY_RADIUS_M = 3000;
export const DELIVERY_FEE_YEN = 300;
/** Minimum dish subtotal (before the delivery fee). */
export const DELIVERY_MIN_SUBTOTAL_YEN = 1500;

export const DELIVERY_ADDRESS_MIN_LENGTH = 5;
export const DELIVERY_ADDRESS_MAX_LENGTH = 200;
export const DELIVERY_NOTE_MAX_LENGTH = 100;

/** Accepts 5300012, 530-0012 and full-width ５３０－００１２. Returns 7 ASCII digits or null. */
export function normalizePostalCode(input: string): string | null {
  const ascii = input.replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));
  const digits = ascii.replace(/[\s\-－ー‐〒]/g, "");
  return /^\d{7}$/.test(digits) ? digits : null;
}

export function formatKm(meters: number): string {
  return `${(meters / 1000).toFixed(1)} km`;
}
