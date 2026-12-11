import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { jsonError } from "@/lib/api";
import { sendOrderPaidEmails } from "@/lib/email/order-emails";
import { markOrderCancelled, markOrderPaid } from "@/lib/orders";
import { constructStripeEvent } from "@/lib/payments/stripe";

function orderIdFrom(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.order_id ?? session.client_reference_id ?? null;
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return jsonError("Missing signature", 400);

  let event: Stripe.Event;
  try {
    event = constructStripeEvent(await request.text(), signature);
  } catch (error) {
    console.error("[webhook:stripe] bad signature", error instanceof Error ? error.message : error);
    return jsonError("Invalid signature", 400);
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object;
      const orderId = orderIdFrom(session);
      if (orderId && session.payment_status === "paid") {
        if (await markOrderPaid(orderId)) {
          console.log(`[webhook:stripe] order ${orderId} paid`);
          await sendOrderPaidEmails(orderId);
        }
      }
    } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      const orderId = orderIdFrom(event.data.object);
      if (orderId) {
        await markOrderCancelled(orderId);
        console.log(`[webhook:stripe] order ${orderId} cancelled`);
      }
    }
  } catch (error) {
    // 500 makes Stripe retry the event later.
    console.error("[webhook:stripe]", error instanceof Error ? error.message : error);
    return jsonError("Webhook handling failed", 500);
  }

  return NextResponse.json({ received: true });
}
