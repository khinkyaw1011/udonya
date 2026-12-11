import { NextResponse } from "next/server";
import { getSignedInCustomer, getSiteUrl, handleRouteError, jsonError, readJson } from "@/lib/api";
import { prepareCheckout } from "@/lib/checkout";
import { attachStripeSession, createPendingOrder } from "@/lib/orders";
import { createStripeCheckoutSession } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const customer = await getSignedInCustomer();
  if (!customer) return jsonError("ご注文にはログインが必要です。", 401);

  try {
    const { request: checkout, cart, delivery } = await prepareCheckout(await readJson(request));
    const orderId = await createPendingOrder({
      customer: { ...customer, phone: checkout.phone },
      cart,
      pickupAt: checkout.pickupAt,
      delivery,
      provider: "stripe",
    });

    const session = await createStripeCheckoutSession({
      orderId,
      cart,
      customerEmail: customer.email,
      siteUrl: getSiteUrl(request),
    });
    await attachStripeSession(orderId, session.id);

    console.log(`[checkout:stripe] ${checkout.fulfillment} order ${orderId} created, total ¥${cart.totalYen}`);
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return handleRouteError("checkout:stripe", error);
  }
}
