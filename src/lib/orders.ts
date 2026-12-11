import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { DeliveryDetails, PricedCart } from "@/lib/checkout";
import type { Fulfillment } from "@/lib/delivery-rules";

export type PaymentProvider = "stripe" | "paypal";
export type OrderStatus = "pending" | "paid" | "cancelled";

export type OrderCustomer = {
  clerkUserId: string;
  name: string | null;
  email: string | null;
  phone: string;
};

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  totalYen: number;
  /** Scheduled time: pickup or delivery, depending on fulfillment. */
  pickupAt: string;
  fulfillment: Fulfillment;
  deliveryAddress: string | null;
  deliveryAddressNote: string | null;
  deliveryFeeYen: number;
  subtotalYen: number;
  paymentProvider: PaymentProvider;
  paypalOrderId: string | null;
  items: { name: string; unitPriceYen: number; quantity: number }[];
};

type OrderRow = {
  id: string;
  clerk_user_id: string;
  status: OrderStatus;
  total_yen: number;
  pickup_at: string;
  fulfillment: Fulfillment;
  delivery_address: string | null;
  delivery_address_note: string | null;
  delivery_fee_yen: number;
  payment_provider: PaymentProvider;
  paypal_order_id: string | null;
  order_items: { name: string; unit_price_yen: number; quantity: number }[];
};

export async function createPendingOrder(input: {
  customer: OrderCustomer;
  cart: PricedCart;
  pickupAt: string;
  delivery: DeliveryDetails | null;
  provider: PaymentProvider;
}): Promise<string> {
  const supabase = getSupabaseAdmin();

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      clerk_user_id: input.customer.clerkUserId,
      customer_name: input.customer.name,
      customer_email: input.customer.email,
      customer_phone: input.customer.phone,
      pickup_at: input.pickupAt,
      fulfillment: input.delivery ? "delivery" : "pickup",
      delivery_address: input.delivery?.address ?? null,
      delivery_address_note: input.delivery?.addressNote ?? null,
      delivery_distance_m: input.delivery?.distanceM ?? null,
      delivery_fee_yen: input.cart.deliveryFeeYen,
      total_yen: input.cart.totalYen,
      payment_provider: input.provider,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !order) throw new Error(`Failed to create order: ${error?.message ?? "no row"}`);

  const { error: itemsError } = await supabase.from("order_items").insert(
    input.cart.lines.map((line) => ({
      order_id: order.id,
      menu_item_id: line.menuItemId,
      name: line.name,
      unit_price_yen: line.unitPriceYen,
      quantity: line.quantity,
    })),
  );

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", order.id);
    throw new Error(`Failed to create order items: ${itemsError.message}`);
  }

  return order.id;
}

export async function attachStripeSession(orderId: string, sessionId: string): Promise<void> {
  const { error } = await getSupabaseAdmin().from("orders").update({ stripe_session_id: sessionId }).eq("id", orderId);
  if (error) throw new Error(`Failed to save Stripe session: ${error.message}`);
}

export async function attachPaypalOrder(orderId: string, paypalOrderId: string): Promise<void> {
  const { error } = await getSupabaseAdmin().from("orders").update({ paypal_order_id: paypalOrderId }).eq("id", orderId);
  if (error) throw new Error(`Failed to save PayPal order: ${error.message}`);
}

/**
 * Idempotent: only a pending order becomes paid.
 * Returns true only for the call that actually moved it to paid (use it to send emails exactly once).
 */
export async function markOrderPaid(orderId: string): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("id");
  if (error) throw new Error(`Failed to mark order paid: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

export type OrderForEmail = {
  id: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string;
  pickupAt: string;
  fulfillment: Fulfillment;
  deliveryAddress: string | null;
  deliveryAddressNote: string | null;
  deliveryDistanceM: number | null;
  deliveryFeeYen: number;
  subtotalYen: number;
  totalYen: number;
  paymentProvider: PaymentProvider;
  items: { name: string; unitPriceYen: number; quantity: number }[];
};

type OrderEmailRow = {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string;
  pickup_at: string;
  fulfillment: Fulfillment;
  delivery_address: string | null;
  delivery_address_note: string | null;
  delivery_distance_m: number | null;
  delivery_fee_yen: number;
  total_yen: number;
  payment_provider: PaymentProvider;
  order_items: { name: string; unit_price_yen: number; quantity: number }[];
};

/** Server-only, no ownership check: call only after payment has been verified. */
export async function getOrderForEmail(orderId: string): Promise<OrderForEmail | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select(
      "id, customer_name, customer_email, customer_phone, pickup_at, fulfillment, delivery_address, delivery_address_note, delivery_distance_m, delivery_fee_yen, total_yen, payment_provider, order_items(name, unit_price_yen, quantity)",
    )
    .eq("id", orderId)
    .maybeSingle<OrderEmailRow>();

  if (error) throw new Error(`Failed to load order for email: ${error.message}`);
  if (!data) return null;

  return {
    id: data.id,
    customerName: data.customer_name,
    customerEmail: data.customer_email,
    customerPhone: data.customer_phone,
    pickupAt: data.pickup_at,
    fulfillment: data.fulfillment,
    deliveryAddress: data.delivery_address,
    deliveryAddressNote: data.delivery_address_note,
    deliveryDistanceM: data.delivery_distance_m,
    deliveryFeeYen: data.delivery_fee_yen,
    subtotalYen: data.total_yen - data.delivery_fee_yen,
    totalYen: data.total_yen,
    paymentProvider: data.payment_provider,
    items: data.order_items.map((item) => ({
      name: item.name,
      unitPriceYen: item.unit_price_yen,
      quantity: item.quantity,
    })),
  };
}

/** Idempotent: only a pending order becomes cancelled. */
export async function markOrderCancelled(orderId: string): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("status", "pending");
  if (error) throw new Error(`Failed to cancel order: ${error.message}`);
}

/** Returns the order only if it belongs to this Clerk user. */
export async function getOrderForUser(orderId: string, clerkUserId: string): Promise<OrderSummary | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select(
      "id, clerk_user_id, status, total_yen, pickup_at, fulfillment, delivery_address, delivery_address_note, delivery_fee_yen, payment_provider, paypal_order_id, order_items(name, unit_price_yen, quantity)",
    )
    .eq("id", orderId)
    .maybeSingle<OrderRow>();

  if (error) throw new Error(`Failed to load order: ${error.message}`);
  if (!data || data.clerk_user_id !== clerkUserId) return null;

  return {
    id: data.id,
    status: data.status,
    totalYen: data.total_yen,
    pickupAt: data.pickup_at,
    fulfillment: data.fulfillment,
    deliveryAddress: data.delivery_address,
    deliveryAddressNote: data.delivery_address_note,
    deliveryFeeYen: data.delivery_fee_yen,
    subtotalYen: data.total_yen - data.delivery_fee_yen,
    paymentProvider: data.payment_provider,
    paypalOrderId: data.paypal_order_id,
    items: data.order_items.map((item) => ({
      name: item.name,
      unitPriceYen: item.unit_price_yen,
      quantity: item.quantity,
    })),
  };
}
