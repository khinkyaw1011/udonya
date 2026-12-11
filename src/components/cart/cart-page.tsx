"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import CheckoutPanel from "@/components/cart/checkout-panel";
import { CART_MAX_QUANTITY, cartActions, useCartLines } from "@/components/cart/cart-store";
import { DELIVERY_FEE_YEN, type Fulfillment } from "@/lib/delivery-rules";
import { formatYen, type MenuItem } from "@/lib/menu-types";
import styles from "@/style/shop.module.css";

type CartPageProps = {
  menuItems: MenuItem[];
  clerkEnabled: boolean;
  paypalClientId: string | null;
  cancelled: boolean;
};

const noopSubscribe = () => () => {};

export type ResolvedLine = { item: MenuItem; quantity: number };

export default function CartPage({ menuItems, clerkEnabled, paypalClientId, cancelled }: CartPageProps) {
  const lines = useCartLines();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const byId = new Map(menuItems.map((item) => [item.id, item]));
  const resolved: ResolvedLine[] = lines.flatMap((line) => {
    const item = byId.get(line.menuItemId);
    return item ? [{ item, quantity: line.quantity }] : [];
  });
  const [fulfillment, setFulfillment] = useState<Fulfillment>("pickup");
  const subtotalYen = resolved.reduce((sum, line) => sum + line.item.priceYen * line.quantity, 0);
  // Display only: the server recomputes the fee and total at checkout.
  const deliveryFeeYen = fulfillment === "delivery" ? DELIVERY_FEE_YEN : 0;
  const totalYen = subtotalYen + deliveryFeeYen;

  // Remove dishes that are no longer on the menu (only when the menu actually loaded).
  useEffect(() => {
    if (menuItems.length > 0) cartActions.keepOnly(new Set(menuItems.map((item) => item.id)));
  }, [menuItems]);

  if (!hydrated) {
    return <p className={styles.emptyState}>カートを読み込んでいます…</p>;
  }

  if (resolved.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>カートは空です。</p>
        <Link className={styles.primaryButton} href="/menu">お品書きを見る</Link>
      </div>
    );
  }

  return (
    <div className={styles.cartLayout}>
      <ul className={styles.cartLines} aria-label="カートの中身">
        {resolved.map(({ item, quantity }) => (
          <li className={styles.cartLine} key={item.id}>
            <div className={styles.cartThumb}>
              <Image alt={item.name} fill sizes="88px" src={item.imageUrl} />
            </div>
            <div className={styles.cartLineInfo}>
              <h2>{item.name}</h2>
              <p>{formatYen(item.priceYen)} / 1点</p>
            </div>
            <div className={styles.cartLineActions}>
              <div className={styles.quantity}>
                <button
                  aria-label={`${item.name}を1つ減らす`}
                  onClick={() => cartActions.setQuantity(item.id, quantity - 1)}
                  type="button"
                >
                  −
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  aria-label={`${item.name}を1つ増やす`}
                  disabled={quantity >= CART_MAX_QUANTITY}
                  onClick={() => cartActions.setQuantity(item.id, quantity + 1)}
                  type="button"
                >
                  ＋
                </button>
              </div>
              <strong className={styles.lineTotal}>{formatYen(item.priceYen * quantity)}</strong>
              <button className={styles.removeButton} onClick={() => cartActions.remove(item.id)} type="button">
                削除
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside className={styles.summary} aria-label="ご注文内容">
        <h2>ご注文内容</h2>
        {fulfillment === "delivery" ? (
          <>
            <div className={styles.subtotalRow}>
              <span>小計</span>
              <span>{formatYen(subtotalYen)}</span>
            </div>
            <div className={styles.subtotalRow}>
              <span>配達料</span>
              <span>{formatYen(deliveryFeeYen)}</span>
            </div>
          </>
        ) : null}
        <div className={styles.totalRow}>
          <span>合計（税込）</span>
          <strong>{formatYen(totalYen)}</strong>
        </div>
        {cancelled ? <p className={styles.infoMessage}>お支払いはキャンセルされました。カートはそのまま残っています。</p> : null}
        {clerkEnabled ? (
          <CheckoutPanel
            fulfillment={fulfillment}
            lines={resolved}
            onFulfillmentChange={setFulfillment}
            paypalClientId={paypalClientId}
            subtotalYen={subtotalYen}
          />
        ) : (
          <p className={styles.infoMessage}>オンライン注文は準備中です。</p>
        )}
      </aside>
    </div>
  );
}
