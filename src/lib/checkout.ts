import "server-only";
import { z } from "zod";
import { deliveryErrorMessage, quoteDelivery } from "@/lib/delivery";
import {
  DELIVERY_ADDRESS_MAX_LENGTH,
  DELIVERY_ADDRESS_MIN_LENGTH,
  DELIVERY_MIN_SUBTOTAL_YEN,
  DELIVERY_NOTE_MAX_LENGTH,
} from "@/lib/delivery-rules";
import { getActiveMenuItemsByIds } from "@/lib/menu";
import { isValidSlot } from "@/lib/pickup";

export const MAX_QUANTITY_PER_ITEM = 20;
export const MAX_ITEMS_PER_ORDER = 50;

const baseCheckoutSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.uuid(),
        quantity: z.int().min(1).max(MAX_QUANTITY_PER_ITEM),
      }),
    )
    .min(1, "カートが空です。")
    .max(MAX_ITEMS_PER_ORDER),
  pickupAt: z.string().min(1, "受け取り時間を選択してください。"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{10,16}$/, "電話番号を正しく入力してください。"),
});

export const deliveryAddressSchema = z
  .string()
  .trim()
  .min(DELIVERY_ADDRESS_MIN_LENGTH, "お届け先の住所を番地まで入力してください。")
  .max(DELIVERY_ADDRESS_MAX_LENGTH, "住所が長すぎます。");

export const checkoutRequestSchema = z.discriminatedUnion("fulfillment", [
  baseCheckoutSchema.extend({ fulfillment: z.literal("pickup") }),
  baseCheckoutSchema.extend({
    fulfillment: z.literal("delivery"),
    address: deliveryAddressSchema,
    addressNote: z.string().trim().max(DELIVERY_NOTE_MAX_LENGTH, "建物名・部屋番号が長すぎます。").optional(),
  }),
]);

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export type PricedLine = {
  menuItemId: string;
  name: string;
  unitPriceYen: number;
  quantity: number;
};

export type PricedCart = {
  lines: PricedLine[];
  subtotalYen: number;
  deliveryFeeYen: number;
  /** subtotalYen + deliveryFeeYen: the amount charged. */
  totalYen: number;
};

export type DeliveryDetails = {
  address: string;
  addressNote: string | null;
  distanceM: number;
  feeYen: number;
};

export type PreparedCheckout = {
  request: CheckoutRequest;
  cart: PricedCart;
  delivery: DeliveryDetails | null;
};

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 409 | 502,
  ) {
    super(message);
  }
}

export function parseCheckoutRequest(body: unknown): CheckoutRequest {
  const result = checkoutRequestSchema.safeParse(body);
  if (!result.success) {
    throw new CheckoutError(result.error.issues[0]?.message ?? "入力内容を確認してください。", 400);
  }

  const totalQuantity = result.data.items.reduce((sum, item) => sum + item.quantity, 0);
  if (totalQuantity > MAX_ITEMS_PER_ORDER) {
    throw new CheckoutError(`一度にご注文いただけるのは${MAX_ITEMS_PER_ORDER}点までです。`, 400);
  }
  if (!isValidSlot(result.data.pickupAt, new Date(), result.data.fulfillment)) {
    const what = result.data.fulfillment === "delivery" ? "お届け時間" : "受け取り時間";
    throw new CheckoutError(`選択した${what}は締め切られました。別の時間を選んでください。`, 400);
  }
  return result.data;
}

/** Prices always come from Supabase, never from the browser. */
async function priceLines(items: CheckoutRequest["items"]): Promise<PricedLine[]> {
  const merged = new Map<string, number>();
  for (const item of items) {
    merged.set(item.menuItemId, (merged.get(item.menuItemId) ?? 0) + item.quantity);
  }

  const menuItems = await getActiveMenuItemsByIds([...merged.keys()]);
  const byId = new Map(menuItems.map((item) => [item.id, item]));

  const lines: PricedLine[] = [];
  for (const [menuItemId, quantity] of merged) {
    const menuItem = byId.get(menuItemId);
    if (!menuItem) {
      throw new CheckoutError("販売終了のメニューがカートに含まれています。カートを確認してください。", 409);
    }
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      throw new CheckoutError(`1品につき${MAX_QUANTITY_PER_ITEM}点までご注文いただけます。`, 400);
    }
    lines.push({ menuItemId, name: menuItem.name, unitPriceYen: menuItem.priceYen, quantity });
  }
  return lines;
}

async function resolveDelivery(request: CheckoutRequest, subtotalYen: number): Promise<DeliveryDetails | null> {
  if (request.fulfillment !== "delivery") return null;

  if (subtotalYen < DELIVERY_MIN_SUBTOTAL_YEN) {
    throw new CheckoutError(`デリバリーは¥${DELIVERY_MIN_SUBTOTAL_YEN.toLocaleString("ja-JP")}以上から承ります。`, 400);
  }

  const quote = await quoteDelivery(request.address);
  if (!quote.ok) {
    throw new CheckoutError(deliveryErrorMessage(quote.reason), quote.reason === "unavailable" ? 502 : 400);
  }

  return {
    address: request.address,
    addressNote: request.addressNote || null,
    distanceM: quote.distanceM,
    feeYen: quote.feeYen,
  };
}

/** One path for every payment provider: validate, price, and (for delivery) check area + minimum on the server. */
export async function prepareCheckout(body: unknown): Promise<PreparedCheckout> {
  const request = parseCheckoutRequest(body);
  const lines = await priceLines(request.items);
  const subtotalYen = lines.reduce((sum, line) => sum + line.unitPriceYen * line.quantity, 0);
  const delivery = await resolveDelivery(request, subtotalYen);
  const deliveryFeeYen = delivery?.feeYen ?? 0;

  return {
    request,
    cart: { lines, subtotalYen, deliveryFeeYen, totalYen: subtotalYen + deliveryFeeYen },
    delivery,
  };
}
