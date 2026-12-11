import { NextResponse } from "next/server";
import { getSignedInCustomer, handleRouteError, jsonError, readJson } from "@/lib/api";
import { prepareCheckout } from "@/lib/checkout";
import { attachPaypalOrder, createPendingOrder } from "@/lib/orders";
import { createPaypalOrder } from "@/lib/payments/paypal";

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
      provider: "paypal",
    });

    const paypalOrderId = await createPaypalOrder(orderId, cart);
    await attachPaypalOrder(orderId, paypalOrderId);

    console.log(`[checkout:paypal] ${checkout.fulfillment} order ${orderId} created, total ¥${cart.totalYen}`);
    return NextResponse.json({ paypalOrderId, orderId });
  } catch (error) {
    return handleRouteError("checkout:paypal:create", error);
  }
}
