"use client";

import Link from "next/link";
import { useCartCount } from "@/components/cart/cart-store";
import styles from "@/style/shop.module.css";

export default function ShopHeader() {
  const count = useCartCount();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="おいしい うどん屋 ホーム">
          <svg className={styles.brandMark} viewBox="0 0 64 64" aria-hidden="true">
            <path d="M9 33h46c-2 16-10 23-23 23S12 49 9 33Z" fill="currentColor" />
            <path d="M16 30c10 4 22 4 32 0m-29-6c8 3 18 3 26 0m-20-5c5 2 10 2 15 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M25 14c4-3 8-4 12-4m-10 8c5-3 10-4 14-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className={styles.brandCopy}>
            <strong>おいしい うどん屋</strong>
            <span>Oishii Udon-ya</span>
          </span>
        </Link>
        <nav className={styles.headerNav} aria-label="ショップナビゲーション">
          <Link href="/menu">お品書き</Link>
          <Link className={styles.cartLink} href="/cart" aria-label={`カート ${count} 点`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 8H6.1" />
              <circle cx="10" cy="20" r="1.3" />
              <circle cx="17" cy="20" r="1.3" />
            </svg>
            <span className={styles.cartBadge}>{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
