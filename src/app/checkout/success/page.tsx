import type { Metadata } from "next";
import Link from "next/link";
import ClearCart from "@/components/cart/clear-cart";
import ShopHeader from "@/components/shop-header";
import { getSignedInCustomer } from "@/lib/api";
import { formatYen } from "@/lib/menu-types";
import { getOrderForUser, type OrderSummary } from "@/lib/orders";
import { formatPickupTime } from "@/lib/pickup";
import styles from "@/style/shop.module.css";

export const metadata: Metadata = {
  title: "ご注文の確認 | おいしい うどん屋",
};

export const dynamic = "force-dynamic";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadOrder(orderId: string | undefined): Promise<OrderSummary | "signed-out" | null> {
  const customer = await getSignedInCustomer();
  if (!customer) return "signed-out";
  if (!orderId || !UUID_PATTERN.test(orderId)) return null;
  try {
    return await getOrderForUser(orderId, customer.clerkUserId);
  } catch (error) {
    console.error("[checkout:success]", error instanceof Error ? error.message : error);
    return null;
  }
}

function Receipt({ order }: { order: OrderSummary }) {
  const orderNumber = order.id.slice(0, 8).toUpperCase();
  const isDelivery = order.fulfillment === "delivery";

  if (order.status === "cancelled") {
    return (
      <div className={styles.receipt}>
        <h2>この注文はキャンセルされました</h2>
        <p className={styles.note}>注文番号 {orderNumber}</p>
        <div className={styles.receiptActions}>
          <Link className={styles.primaryButton} href="/cart">カートに戻る</Link>
        </div>
      </div>
    );
  }

  if (order.status === "pending") {
    return (
      <div className={styles.receipt}>
        <h2>お支払いを確認しています…</h2>
        <p className={styles.note}>数秒後にこのページを再読み込みしてください。注文番号 {orderNumber}</p>
        <div className={styles.receiptActions}>
          <Link className={styles.primaryButton} href={`/checkout/success?order=${order.id}`}>再読み込み</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.receipt}>
      <ClearCart />
      <h2>ご注文ありがとうございます</h2>
      <div className={styles.receiptMeta}>
        <span>注文番号：<strong>{orderNumber}</strong></span>
        {isDelivery ? (
          <>
            <span>お届け予定：<strong>{formatPickupTime(order.pickupAt)}</strong></span>
            <span>
              お届け先：{order.deliveryAddress}
              {order.deliveryAddressNote ? ` ${order.deliveryAddressNote}` : ""}
            </span>
          </>
        ) : (
          <span>受け取り：<strong>{formatPickupTime(order.pickupAt)}</strong>（梅田店）</span>
        )}
        <span>お支払い：{order.paymentProvider === "stripe" ? "カード（Stripe）" : "PayPal"}</span>
      </div>
      <ul className={styles.receiptItems}>
        {order.items.map((item) => (
          <li key={item.name}>
            <span>{item.name} × {item.quantity}</span>
            <span>{formatYen(item.unitPriceYen * item.quantity)}</span>
          </li>
        ))}
        {isDelivery ? (
          <>
            <li>
              <span>小計</span>
              <span>{formatYen(order.subtotalYen)}</span>
            </li>
            <li>
              <span>配達料</span>
              <span>{formatYen(order.deliveryFeeYen)}</span>
            </li>
          </>
        ) : null}
        <li>
          <strong>合計（税込）</strong>
          <strong>{formatYen(order.totalYen)}</strong>
        </li>
      </ul>
      <p className={styles.note}>
        {isDelivery
          ? "お届けの際にお店のスタッフからご連絡することがあります。"
          : "受け取りの際に注文番号をお伝えください。"}
      </p>
      <div className={styles.receiptActions}>
        <Link className={styles.outlineButton} href="/menu">お品書きに戻る</Link>
        <Link className={styles.primaryButton} href="/">ホームへ</Link>
      </div>
    </div>
  );
}

export default async function CheckoutSuccess({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: orderId } = await searchParams;
  const result = await loadOrder(orderId);

  return (
    <div className={styles.page}>
      <ShopHeader />
      <main className={styles.content}>
        <div className={styles.pageHeading}>
          <h1>ご注文の確認</h1>
          <p>Order confirmation</p>
        </div>
        {result === "signed-out" ? (
          <div className={styles.receipt}>
            <h2>ログインしてください</h2>
            <p className={styles.note}>ご注文内容の確認にはログインが必要です。</p>
            <div className={styles.receiptActions}>
              <Link className={styles.primaryButton} href={`/sign-in?redirect_url=${encodeURIComponent(`/checkout/success?order=${orderId ?? ""}`)}`}>
                ログイン
              </Link>
            </div>
          </div>
        ) : result === null ? (
          <div className={styles.receipt}>
            <h2>注文が見つかりません</h2>
            <div className={styles.receiptActions}>
              <Link className={styles.primaryButton} href="/menu">お品書きへ</Link>
            </div>
          </div>
        ) : (
          <Receipt order={result} />
        )}
      </main>
    </div>
  );
}
