import "server-only";
import { z } from "zod";
import { DELIVERY_FEE_YEN, DELIVERY_RADIUS_M } from "@/lib/delivery-rules";
import { STORE_LOCATION } from "@/lib/store";

const GEOCODE_URL = "https://api.mapbox.com/search/geocode/v6/forward";
const GEOCODE_TIMEOUT_MS = 5000;
/** Results precise enough to deliver to. `block` is Mapbox's Japanese 番地 level. */
const PRECISE_FEATURE_TYPES = new Set(["address", "secondary_address", "block", "street"]);

export type DeliveryQuote =
  | { ok: true; distanceM: number; feeYen: number }
  | { ok: false; reason: "not_found" | "out_of_area" | "unavailable" };

export function deliveryErrorMessage(reason: Exclude<DeliveryQuote, { ok: true }>["reason"]): string {
  switch (reason) {
    case "not_found":
      return "住所を特定できませんでした。番地まで入力してください。";
    case "out_of_area":
      return `配達エリア外です（梅田店から${DELIVERY_RADIUS_M / 1000} km以内）。`;
    case "unavailable":
      return "住所の確認に失敗しました。時間をおいて再度お試しください。";
  }
}

const geocodeSchema = z.object({
  features: z.array(
    z.object({
      geometry: z.object({ coordinates: z.array(z.number()).min(2) }),
      properties: z.object({ feature_type: z.string() }),
    }),
  ),
});

type LngLat = [lng: number, lat: number];

/** Returns coordinates for an address-level match, null when nothing precise was found. Throws on API failure. */
async function geocodeAddress(address: string): Promise<LngLat | null> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) throw new Error("Mapbox is not configured: set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN.");

  const params = new URLSearchParams({
    q: address,
    country: "jp",
    language: "ja",
    limit: "1",
    autocomplete: "false",
    proximity: STORE_LOCATION.join(","),
    access_token: token,
  });

  const response = await fetch(`${GEOCODE_URL}?${params}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(GEOCODE_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Mapbox geocoding failed: ${response.status}`);

  const feature = geocodeSchema.parse(await response.json()).features[0];
  if (!feature || !PRECISE_FEATURE_TYPES.has(feature.properties.feature_type)) return null;
  const [lng, lat] = feature.geometry.coordinates;
  return [lng, lat];
}

const EARTH_RADIUS_M = 6_371_000;

export function haversineMeters([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

/** Server-side source of truth for delivery area and fee. Coordinates are used, never stored. */
export async function quoteDelivery(address: string): Promise<DeliveryQuote> {
  let location: LngLat | null;
  try {
    location = await geocodeAddress(address);
  } catch (error) {
    console.error("[delivery:geocode]", error instanceof Error ? error.message : error);
    return { ok: false, reason: "unavailable" };
  }
  if (!location) return { ok: false, reason: "not_found" };

  const distanceM = Math.round(haversineMeters(STORE_LOCATION, location));
  if (distanceM > DELIVERY_RADIUS_M) return { ok: false, reason: "out_of_area" };
  return { ok: true, distanceM, feeYen: DELIVERY_FEE_YEN };
}
