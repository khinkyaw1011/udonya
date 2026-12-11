import "server-only";
import { formatKm } from "@/lib/delivery-rules";
import { maskEmail, isEmailConfigured, sendEmail, type SendResult } from "@/lib/email/resend";
import { formatYen } from "@/lib/menu-types";
import { getOrderForEmail, type OrderForEmail } from "@/lib/orders";
import { formatPickupTime } from "@/lib/pickup";
import { STORE_ACCESS, STORE_NAME, STORE_PHONE } from "@/lib/store";

export type BuiltEmail = { subject: string; html: string; text: string };

const BRAND = "おいしい うどん屋";
const PRIMARY = "#ba2620";
const INK = "#2b211d";
const MUTED = "#7a6e68";
const BORDER = "#eadfd8";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function orderNumber(order: OrderForEmail): string {
  return order.id.slice(0, 8).toUpperCase();
}

function paymentLabel(order: OrderForEmail): string {
  return order.paymentProvider === "stripe" ? "カード（Stripe）" : "PayPal";
}

function fullAddress(order: OrderForEmail): string {
  return [order.deliveryAddress, order.deliveryAddressNote].filter(Boolean).join(" ");
}

// ---------- shared HTML pieces (inline styles: email clients ignore <style>) ----------

function row(label: string, value: string, strong = false): string {
  const weight = strong ? "700" : "400";
  return `<tr>
    <td style="padding:6px 0;color:${MUTED};font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td>
    <td style="padding:6px 0 6px 16px;color:${INK};font-size:14px;font-weight:${weight}">${escapeHtml(value)}</td>
  </tr>`;
}

function itemsTable(order: OrderForEmail): string {
  const lines = order.items
    .map(
      (item) => `<tr>
      <td style="padding:8px 0;border-bottom:1px solid ${BORDER};font-size:14px;color:${INK}">${escapeHtml(item.name)} × ${item.quantity}</td>
      <td style="padding:8px 0;border-bottom:1px solid ${BORDER};font-size:14px;color:${INK};text-align:right">${formatYen(item.unitPriceYen * item.quantity)}</td>
    </tr>`,
    )
    .join("");

  const amount = (label: string, value: number, strong = false) => `<tr>
      <td style="padding:6px 0;font-size:${strong ? 15 : 13}px;color:${INK};font-weight:${strong ? 700 : 400}">${label}</td>
      <td style="padding:6px 0;font-size:${strong ? 18 : 13}px;color:${strong ? PRIMARY : INK};font-weight:${strong ? 700 : 400};text-align:right">${formatYen(value)}</td>
    </tr>`;

  const delivery = order.fulfillment === "delivery";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 4px">
    ${lines}
    ${delivery ? amount("小計", order.subtotalYen) + amount("配達料", order.deliveryFeeYen) : ""}
    ${amount("合計（税込）", order.totalYen, true)}
  </table>`;
}

function layout(heading: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f2ee">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f2ee;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${BORDER};border-radius:16px;padding:28px 24px;font-family:'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans JP',Meiryo,sans-serif">
        <tr><td style="color:${PRIMARY};font-size:13px;font-weight:700;letter-spacing:0.08em">${BRAND}</td></tr>
        <tr><td style="padding:8px 0 16px;color:${INK};font-size:20px;font-weight:700">${escapeHtml(heading)}</td></tr>
        <tr><td>${body}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function textItems(order: OrderForEmail): string {
  const lines = order.items.map((item) => `・${item.name} × ${item.quantity}  ${formatYen(item.unitPriceYen * item.quantity)}`);
  if (order.fulfillment === "delivery") {
    lines.push(`小計 ${formatYen(order.subtotalYen)}`, `配達料 ${formatYen(order.deliveryFeeYen)}`);
  }
  lines.push(`合計（税込） ${formatYen(order.totalYen)}`);
  return lines.join("\n");
}

// ---------- customer confirmation ----------

export function buildCustomerEmail(order: OrderForEmail): BuiltEmail {
  const number = orderNumber(order);
  const delivery = order.fulfillment === "delivery";
  const time = formatPickupTime(order.pickupAt);
  const greeting = order.customerName ? `${order.customerName} 様` : "お客様";

  const details = [
    row("注文番号", number, true),
    delivery ? row("お届け予定", time, true) : row("受け取り", `${time}（梅田店）`, true),
    delivery ? row("お届け先", fullAddress(order)) : "",
    row("お支払い", paymentLabel(order)),
  ].join("");

  const html = layout(
    "ご注文ありがとうございます",
    `<p style="margin:0 0 16px;color:${INK};font-size:14px;line-height:1.8">
      ${escapeHtml(greeting)}<br>
      ご注文を承りました。${delivery ? "お届けまで今しばらくお待ちください。" : "受け取りの際に注文番号をお伝えください。"}
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">${details}</table>
    ${itemsTable(order)}
    <p style="margin:20px 0 0;padding-top:16px;border-top:1px solid ${BORDER};color:${MUTED};font-size:12px;line-height:1.8">
      ${escapeHtml(STORE_NAME)}・${escapeHtml(STORE_ACCESS)}<br>
      ご注文の変更・キャンセルはお電話でお願いします：${STORE_PHONE}
    </p>`,
  );

  const text = [
    greeting,
    "",
    "ご注文ありがとうございます。ご注文を承りました。",
    "",
    `注文番号：${number}`,
    delivery ? `お届け予定：${time}` : `受け取り：${time}（梅田店）`,
    delivery ? `お届け先：${fullAddress(order)}` : null,
    `お支払い：${paymentLabel(order)}`,
    "",
    textItems(order),
    "",
    `${STORE_NAME}・${STORE_ACCESS}`,
    `ご注文の変更・キャンセルはお電話でお願いします：${STORE_PHONE}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return { subject: `【${BRAND}】ご注文ありがとうございます（注文番号 ${number}）`, html, text };
}

// ---------- shop alert ----------

export function buildShopEmail(order: OrderForEmail): BuiltEmail {
  const number = orderNumber(order);
  const delivery = order.fulfillment === "delivery";
  const kind = delivery ? "デリバリー" : "店舗受け取り";
  const time = formatPickupTime(order.pickupAt);

  const details = [
    row("種別", kind, true),
    row(delivery ? "お届け時間" : "受け取り時間", time, true),
    row("お名前", order.customerName ?? "（未登録）"),
    row("電話番号", order.customerPhone),
    row("メール", order.customerEmail ?? "（未登録）"),
    delivery ? row("お届け先", fullAddress(order), true) : "",
    delivery && order.deliveryDistanceM !== null ? row("距離", `約${formatKm(order.deliveryDistanceM)}`) : "",
    row("お支払い", `${paymentLabel(order)}（支払い済み）`),
    row("注文ID", order.id),
  ].join("");

  const html = layout(
    `新規注文：${kind}`,
    `<p style="margin:0 0 12px;display:inline-block;padding:4px 12px;border-radius:9999px;background:${PRIMARY};color:#fff;font-size:13px;font-weight:700">${escapeHtml(kind)}・${escapeHtml(time)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">${details}</table>
    ${itemsTable(order)}`,
  );

  const text = [
    `新規注文：${kind}`,
    "",
    `注文番号：${number}`,
    `${delivery ? "お届け時間" : "受け取り時間"}：${time}`,
    `お名前：${order.customerName ?? "（未登録）"}`,
    `電話番号：${order.customerPhone}`,
    `メール：${order.customerEmail ?? "（未登録）"}`,
    delivery ? `お届け先：${fullAddress(order)}` : null,
    delivery && order.deliveryDistanceM !== null ? `距離：約${formatKm(order.deliveryDistanceM)}` : null,
    `お支払い：${paymentLabel(order)}（支払い済み）`,
    `注文ID：${order.id}`,
    "",
    textItems(order),
  ]
    .filter((line) => line !== null)
    .join("\n");

  return { subject: `【新規注文・${delivery ? "デリバリー" : "受け取り"}】${number} ${formatYen(order.totalYen)} ${time}`, html, text };
}

// ---------- send ----------

function describe(result: SendResult | null, what: string): string {
  if (!result) return `${what} skipped`;
  return result.ok ? `${what} sent` : `${what} FAILED (${result.error})`;
}

/** Call once, right after markOrderPaid() returned true. Never throws. */
export async function sendOrderPaidEmails(orderId: string): Promise<void> {
  const tag = `[email] order ${orderId.slice(0, 8).toUpperCase()}`;
  try {
    if (!isEmailConfigured()) {
      console.warn(`${tag}: RESEND_API_KEY not set — skipping`);
      return;
    }

    const order = await getOrderForEmail(orderId);
    if (!order) {
      console.error(`${tag}: order not found — skipping`);
      return;
    }

    const shopAddress = process.env.SHOP_ORDER_EMAIL?.trim() || null;

    const customerSend = order.customerEmail
      ? sendEmail({
          to: order.customerEmail,
          ...buildCustomerEmail(order),
          replyTo: shopAddress ?? undefined,
          idempotencyKey: `order-paid-customer/${order.id}`,
        })
      : Promise.resolve(null);

    const shopSend = shopAddress
      ? sendEmail({ to: shopAddress, ...buildShopEmail(order), idempotencyKey: `order-paid-shop/${order.id}` })
      : Promise.resolve(null);

    const [customer, shop] = await Promise.all([customerSend, shopSend]);
    const customerTo = order.customerEmail ? ` to ${maskEmail(order.customerEmail)}` : " (no customer email)";
    const shopTo = shopAddress ? ` to ${maskEmail(shopAddress)}` : " (SHOP_ORDER_EMAIL not set)";
    const message = `${tag}: ${describe(customer, "customer")}${customerTo}, ${describe(shop, "shop")}${shopTo}`;

    if (customer?.ok === false || shop?.ok === false) console.error(message);
    else console.log(message);
  } catch (error) {
    console.error(`${tag}: unexpected error`, error instanceof Error ? error.message : error);
  }
}
