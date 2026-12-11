import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { MenuCategory, MenuItem } from "@/lib/menu-types";

type MenuItemRow = {
  id: string;
  slug: string;
  name: string;
  english_name: string;
  description: string;
  price_yen: number;
  category: MenuCategory;
  image_url: string;
};

const MENU_COLUMNS = "id, slug, name, english_name, description, price_yen, category, image_url";

function toMenuItem(row: MenuItemRow): MenuItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    description: row.description,
    priceYen: row.price_yen,
    category: row.category,
    imageUrl: row.image_url,
  };
}

export async function getActiveMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("menu_items")
    .select(MENU_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .returns<MenuItemRow[]>();

  if (error) throw new Error(`Failed to load menu: ${error.message}`);
  return (data ?? []).map(toMenuItem);
}

/** For pages: never crash the page if the menu cannot be loaded. */
export async function getActiveMenuItemsSafe(): Promise<MenuItem[]> {
  try {
    return await getActiveMenuItems();
  } catch (error) {
    console.error("[menu]", error instanceof Error ? error.message : error);
    return [];
  }
}

export async function getActiveMenuItemsByIds(ids: string[]): Promise<MenuItem[]> {
  if (ids.length === 0) return [];

  const { data, error } = await getSupabaseAdmin()
    .from("menu_items")
    .select(MENU_COLUMNS)
    .eq("is_active", true)
    .in("id", ids)
    .returns<MenuItemRow[]>();

  if (error) throw new Error(`Failed to load menu items: ${error.message}`);
  return (data ?? []).map(toMenuItem);
}
