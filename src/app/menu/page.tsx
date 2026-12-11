import type { Metadata } from "next";
import MenuPage from "@/components/menu/menu-page";
import ShopHeader from "@/components/shop-header";
import { getActiveMenuItemsSafe } from "@/lib/menu";
import styles from "@/style/shop.module.css";

export const metadata: Metadata = {
  title: "お品書き | おいしい うどん屋",
  description: "おいしい うどん屋のお品書き。テイクアウトのご注文はこちらから。",
};

// Menu comes from Supabase on each request so price changes show immediately.
export const dynamic = "force-dynamic";

export default async function Menu() {
  const items = await getActiveMenuItemsSafe();

  return (
    <div className={styles.page}>
      <ShopHeader />
      <main className={styles.content}>
        <div className={styles.pageHeading}>
          <h1>お品書き</h1>
          <p>Menu · テイクアウトのご注文</p>
        </div>
        <MenuPage items={items} />
      </main>
    </div>
  );
}
