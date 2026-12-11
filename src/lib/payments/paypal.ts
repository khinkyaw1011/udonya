import "server-only";
import { z } from "zod";
import type { PricedCart } from "@/lib/checkout";

const CURRENCY = "JPY"; // zero-decimal: values are whole yen

function getConfig(): { base: string; clientId: string; secret: string } {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  const base = process.env.PAYPAL_API_BASE ?? "https://api-m.sandbox.paypal.com";
  if (!clientId || !secret) {
    throw new Error("PayPal is not configured: set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.");
  }
  return { base, clientId, secret };
}

const tokenSchema = z.object({ access_token: z.string() });

async function getAccessToken(): Promise<string> {
  const { base, clientId, secret } = getConfig();
  const response = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`PayPal auth failed: ${response.status}`);
  return tokenSchema.parse(await response.json()).access_token;
}

async function paypalRequest(path: string, body: unknown, requestId: string): Promise<unknown> {
  const { base } = getConfig();
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await getAccessToken()}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": requestId, // idempotency
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json: unknown = await response.json();
  if (!response.ok) {
    throw new Error(`PayPal ${path} failed: ${response.status} ${JSON.stringify(json).slice(0, 300)}`);
  }
  return json;
}

const createdOrderSchema = z.object({ id: z.string() });

export async function createPaypalOrder(orderId: string, cart: PricedCart): Promise<string> {
  const money = (value: number) => ({ currency_code: CURRENCY, value: String(value) });

  const json = await paypalRequest(
    "/v2/checkout/orders",
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderId,
          custom_id: orderId,
          description: cart.deliveryFeeYen > 0 ? "おいしい うどん屋 デリバリー" : "おいしい うどん屋 テイクアウト",
          amount: {
            ...money(cart.totalYen),
            breakdown: {
              item_total: money(cart.subtotalYen),
              ...(cart.deliveryFeeYen > 0 ? { shipping: money(cart.deliveryFeeYen) } : {}),
            },
          },
          items: cart.lines.map((line) => ({
            name: line.name.slice(0, 127),
            quantity: String(line.quantity),
            unit_amount: money(line.unitPriceYen),
            category: "PHYSICAL_GOODS",
          })),
        },
      ],
      // No PayPal shipping address: the delivery address is collected and checked by the shop.
      // Works for every funding source the JS SDK buttons offer.
      application_context: { shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW", locale: "ja-JP" },
    },
    `create-${orderId}`,
  );
  return createdOrderSchema.parse(json).id;
}

const captureSchema = z.object({
  status: z.string(),
  purchase_units: z
    .array(
      z.object({
        payments: z.object({
          captures: z
            .array(
              z.object({
                status: z.string(),
                custom_id: z.string().optional(),
                amount: z.object({ currency_code: z.string(), value: z.string() }),
              }),
            )
            .min(1),
        }),
      }),
    )
    .min(1),
});

export type PaypalCapture = {
  completed: boolean;
  customId: string | undefined;
  currency: string;
  amount: number;
};

export async function capturePaypalOrder(paypalOrderId: string): Promise<PaypalCapture> {
  const json = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {}, `capture-${paypalOrderId}`);
  const parsed = captureSchema.parse(json);
  const capture = parsed.purchase_units[0].payments.captures[0];

  return {
    completed: parsed.status === "COMPLETED" && capture.status === "COMPLETED",
    customId: capture.custom_id,
    currency: capture.amount.currency_code,
    amount: Number(capture.amount.value),
  };
}
