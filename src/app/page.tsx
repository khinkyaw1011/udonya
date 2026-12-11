import type { Metadata } from "next";
import OishiiHomePage from "@/components/oishii-home-page";
import { getActiveMenuItemsSafe } from "@/lib/menu";

export const metadata: Metadata = {
  title: "おいしい うどん屋 | Oishii Udon-ya",
  description: "毎朝打つ自家製麺と、丁寧に引いた出汁。おいしい うどん屋のメニューと店舗をご案内します。",
};

// Menu comes from Supabase on each request so price changes show immediately.
export const dynamic = "force-dynamic";

export default async function Home() {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
  const menuItems = await getActiveMenuItemsSafe();

  return <OishiiHomePage clerkEnabled={clerkEnabled} menuItems={menuItems} />;
}
