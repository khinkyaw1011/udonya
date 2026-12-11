/** Shared (client + server) menu types and helpers. No secrets here. */

export type MenuCategory = "udon" | "tempura" | "set";

export type MenuItem = {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  description: string;
  priceYen: number;
  category: MenuCategory;
  imageUrl: string;
};

export const MENU_CATEGORIES = [
  { label: "すべて", value: "all" },
  { label: "うどん", value: "udon" },
  { label: "天ぷら", value: "tempura" },
  { label: "セット・定食", value: "set" },
] as const;

export type MenuCategoryFilter = (typeof MENU_CATEGORIES)[number]["value"];

const yenFormatter = new Intl.NumberFormat("ja-JP");

export function formatYen(amount: number): string {
  return `¥${yenFormatter.format(amount)}`;
}
