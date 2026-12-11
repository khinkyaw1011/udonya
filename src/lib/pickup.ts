/** Pickup and delivery time slots, Asia/Tokyo (UTC+9, no daylight saving). Shared by client and server. */

import type { Fulfillment } from "@/lib/delivery-rules";

const TOKYO_OFFSET_MS = 9 * 60 * 60 * 1000;
const FIRST_SLOT_MINUTES = 11 * 60 + 30; // 11:30
const LAST_SLOT_MINUTES = 21 * 60; // 21:00 (last order)
const SLOT_STEP_MINUTES = 30;

/** Lead time shown to customers when picking a slot. */
export const CLIENT_LEAD_MINUTES = 30;
/** Server accepts a little less, so a slot picked a few minutes before paying is still valid. */
export const SERVER_LEAD_MINUTES = 15;

/** Delivery needs cooking plus travel time; same 15-minute server grace as pickup. */
export const DELIVERY_CLIENT_LEAD_MINUTES = 60;
export const DELIVERY_SERVER_LEAD_MINUTES = 45;

export function clientLeadMinutes(fulfillment: Fulfillment): number {
  return fulfillment === "delivery" ? DELIVERY_CLIENT_LEAD_MINUTES : CLIENT_LEAD_MINUTES;
}

function serverLeadMinutes(fulfillment: Fulfillment): number {
  return fulfillment === "delivery" ? DELIVERY_SERVER_LEAD_MINUTES : SERVER_LEAD_MINUTES;
}

export type PickupSlot = {
  /** ISO 8601 with +09:00 offset, e.g. 2026-12-11T12:30:00+09:00 */
  value: string;
  /** e.g. 12:30 */
  label: string;
};

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function tokyoDateString(now: Date): string {
  return new Date(now.getTime() + TOKYO_OFFSET_MS).toISOString().slice(0, 10);
}

export function getPickupSlots(now: Date, leadMinutes: number): PickupSlot[] {
  const date = tokyoDateString(now);
  const earliest = now.getTime() + leadMinutes * 60 * 1000;
  const slots: PickupSlot[] = [];

  for (let minutes = FIRST_SLOT_MINUTES; minutes <= LAST_SLOT_MINUTES; minutes += SLOT_STEP_MINUTES) {
    const label = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
    const value = `${date}T${label}:00+09:00`;
    if (new Date(value).getTime() >= earliest) {
      slots.push({ value, label });
    }
  }

  return slots;
}

export function isValidSlot(value: string, now: Date, fulfillment: Fulfillment): boolean {
  return getPickupSlots(now, serverLeadMinutes(fulfillment)).some((slot) => slot.value === value);
}

export function formatPickupTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
