import { NextResponse } from "next/server";
import { z } from "zod";
import { getSignedInCustomer, handleRouteError, jsonError, readJson } from "@/lib/api";
import { CheckoutError } from "@/lib/checkout";
import { sendOrderPaidEmails } from "@/lib/email/order-emails";
import { getOrderForUser, markOrderPaid } from "@/lib/orders";
import { capturePaypalOrder } from "@/lib/payments/paypal";

const captureRequestSchema = z.object({
  orderId: z.uuid(),
  paypalOrderId: z.string().min(1).max(64),
});

export async function POST(request: Request) {
  const customer = await getSignedInCustomer();
  if (!customer) return jsonError("ご注文にはログインが必要です。", 401);

  try {
    const parsed = captureRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new CheckoutError("リクエストの形式が正しくありません。", 400);
    const { orderId, paypalOrderId } = parsed.data;

    // Ownership + the PayPal order must be the one we created for this order.
    const order = await getOrderForUser(orderId, customer.clerkUserId);
    if (!order || order.paymentProvider !== "paypal" || order.paypalOrderId !== paypalOrderId) {
      return jsonError("注文が見つかりません。", 404);
    }
    if (order.status === "paid") return NextResponse.json({ orderId, status: "paid" });
    if (order.status === "cancelled") return jsonError("この注文はキャンセルされています。", 409);

    const capture = await capturePaypalOrder(paypalOrderId);
    const matches =
      capture.completed &&
      capture.customId === orderId &&
      capture.currency === "JPY" &&
      capture.amount === order.totalYen;

    if (!matches) {
      console.error(`[checkout:paypal:capture] mismatch for order ${orderId}`, capture);
      return jsonError("お支払いを確認できませんでした。", 402);
    }

    if (await markOrderPaid(orderId)) {
      console.log(`[checkout:paypal] order ${orderId} paid`);
      await sendOrderPaidEmails(orderId);
    }
    return NextResponse.json({ orderId, status: "paid" });
  } catch (error) {
    return handleRouteError("checkout:paypal:capture", error);
  }
}
