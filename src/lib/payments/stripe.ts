import "server-only";
import Stripe from "stripe";
import type { PricedCart } from "@/lib/checkout";

let stripeClient: Stripe | undefined;

export function getStripe(): Stripe {
  if (stripeClient) return stripeClient;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error("Stripe is not configured: set STRIPE_SECRET_KEY.");
  stripeClient = new Stripe(secretKey);
  return stripeClient;
}

export async function createStripeCheckoutSession(input: {
  orderId: string;
  cart: PricedCart;
  customerEmail: string | null;
  siteUrl: string;
}): Promise<{ id: string; url: string }> {
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    locale: "ja",
    client_reference_id: input.orderId,
    metadata: { order_id: input.orderId },
    payment_intent_data: { metadata: { order_id: input.orderId } },
    customer_email: input.customerEmail ?? undefined,
    line_items: [
      ...input.cart.lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "jpy",
          unit_amount: line.unitPriceYen, // JPY is zero-decimal: amount is in yen
          product_data: { name: line.name },
        },
      })),
      ...(input.cart.deliveryFeeYen > 0
        ? [
            {
              quantity: 1,
              price_data: {
                currency: "jpy",
                unit_amount: input.cart.deliveryFeeYen,
                product_data: { name: "配達料" },
              },
            },
          ]
        : []),
    ],
    success_url: `${input.siteUrl}/checkout/success?order=${input.orderId}`,
    cancel_url: `${input.siteUrl}/cart?cancelled=1`,
  });

  if (!session.url) throw new Error("Stripe did not return a Checkout URL.");
  return { id: session.id, url: session.url };
}

export function constructStripeEvent(rawBody: string, signature: string): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) throw new Error("Stripe webhook is not configured: set STRIPE_WEBHOOK_SECRET.");
  return getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
}
