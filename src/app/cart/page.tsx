import type { Metadata } from "next";
import CartPage from "@/components/cart/cart-page";
import ShopHeader from "@/components/shop-header";
import { getActiveMenuItemsSafe } from "@/lib/menu";
import styles from "@/style/shop.module.css";

export const metadata: Metadata = {
  title: "カート | おいしい うどん屋",
};

export const dynamic = "force-dynamic";

export default async function Cart({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const [menuItems, params] = await Promise.all([getActiveMenuItemsSafe(), searchParams]);
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

  return (
    <div className={styles.page}>
      <ShopHeader />
      <main className={styles.content}>
        <div className={styles.pageHeading}>
          <h1>カート</h1>
          <p>Cart · テイクアウト（梅田店受け取り）</p>
        </div>
        <CartPage
          cancelled={params.cancelled === "1"}
          clerkEnabled={clerkEnabled}
          menuItems={menuItems}
          paypalClientId={
            // The PayPal client ID is public by design; it is passed to the browser only when the secret is also configured.
            process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET ? process.env.PAYPAL_CLIENT_ID : null
          }
        />
      </main>
    </div>
  );
}
