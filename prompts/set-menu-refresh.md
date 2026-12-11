# Replace the set menu with 4 new 御膳 (new tray photos)

## Goal
Replace the 2 current sets with 4 new sets built on the shop's 4 udon dishes, using the 4 tray photos you provided. The
sets appear in the menu's セット category (homepage carousel + `/menu`), can be added to the cart and ordered, and are shown
in the homepage 御膳 section.

## Decisions confirmed with you
- **Replace** the 2 old sets (季節の天ぷら御膳, 釜揚げうどんと天ぷらセット) with 4 new ones. The single udon dishes stay
  unchanged.
- **Price = single dish + ¥250.**

| slug | name | English | price | photo |
|---|---|---|---|---|
| `kitsune-udon-set` | きつねうどん御膳 | Kitsune Udon Set | ¥930 | kitsune tray |
| `kamatama-mentaiko-set` | 釜玉明太うどん御膳 | Kamatama Mentaiko Set | ¥1,100 | mentai kamatama tray |
| `special-beef-udon-set` | 特製肉うどん御膳 | Special Beef Udon Set | ¥1,230 | beef udon tray |
| `tempura-udon-set` | 海老天ぷらうどん御膳 | Tempura Udon Set | ¥1,350 | shrimp tempura tray |

Descriptions (from what is in each photo):
- きつね: 「甘辛いお揚げとかまぼこのうどんに、大根おろし・七味と温かいお茶を添えて。」
- 釜玉明太: 「卵黄・明太子・バターをからめる釜玉に、刻み海苔と温かいお茶を添えて。」
- 特製肉: 「やわらかな牛肉に半熟卵とかまぼこをのせて。七味と温かいお茶付き。」
- 海老天: 「海老天二本とお揚げ、野菜天を添えて。すだちと大根おろし、温かいお茶付き。」

## Skills / docs read
- `.agents/skills/supabase/SKILL.md`: data change via SQL. `supabase/seed.sql` stays the source of truth and is re-runnable.
- `next/image` usage already in the project (local images in `public/`).

## Existing code inspected
- `supabase/seed.sql`: 6 items. The 2 `set` items use `seasonal-tempura-set.jpg` / `seasonal-udon-set.jpg`. Upsert on `slug`
  does **not** touch `is_active`.
- Database (checked via `DATABASE_URL`): the 2 old sets have **0** order lines. `order_items.menu_item_id` references
  `menu_items`, so rows must not be deleted once ordered.
- `src/components/oishii-home-page.tsx`: the carousel reads `menuItems` from Supabase (セット tab included). The
  **御膳 section uses a hard-coded `seasonalSets` array** whose names and prices don't match the database (「名物
  天ぷらうどん御膳 ¥1,480」).
- `src/style/oishii-home-page.module.css`: `.seasonalCards` is a 2-column grid (1 column on mobile), so 4 cards form a
  tidy 2×2.
- `/menu` and the cart read active items from Supabase and need no code change.

## Other decisions / assumptions
- **Old sets are deactivated (`is_active = false`), not deleted.** They disappear from the site and the cart's
  "no longer on the menu" cleanup removes them from saved carts. Order history stays intact.
- **The homepage 御膳 section reads the `set` items from Supabase** (same `menuItems` prop) instead of the hard-coded
  array. Names, prices and photos then always match the menu and the cart. Each card gets the same cart button as the
  menu cards.
- Heading: 「今季限定・お薦め御膳 / Seasonal Set Menus」 becomes 「お薦め御膳 / Set Menus」, since these sets are not
  seasonal.
- Photos are copied into `public/foods/oishii-home/` as `set-kitsune-udon.jpg`, `set-kamatama-mentaiko.jpg`,
  `set-beef-udon.jpg` and `set-tempura-udon.jpg` (~0.7–0.8 MB each, 1152×864). `next/image` serves resized versions.
  The old `seasonal-*.jpg` files are left in place (unused).
- Sort order: sets after the single dishes, cheapest first (50, 60, 70, 80).
- I apply the seed to the live database myself with `DATABASE_URL`.

## Files likely to change
- `public/foods/oishii-home/set-*.jpg` (4 new).
- `supabase/seed.sql`: 4 new set rows, plus `update … set is_active = false where slug in (old sets)`.
- `src/components/oishii-home-page.tsx`: remove `seasonalSets`, render `menuItems.filter(category === "set")` with
  `formatYen`, alt text from the name, and a cart button.
- `src/style/oishii-home-page.module.css`: only if the cart button needs positioning in `.seasonalCard`.

## Implementation requirements
1. Seed stays re-runnable: upsert on `slug` and set `is_active = true` for the new sets in the upsert.
2. Homepage section hides itself when there are no active sets.
3. The cart button behaves like the carousel's (cart icon → check for 1.2 s, same `cartActions.add`).
4. No other menu items change.

## Security requirements
- No new routes or secrets. The DB change runs server-side from my terminal with `DATABASE_URL`, never from the browser.

## Acceptance criteria
- Homepage carousel セット tab and `/menu` show exactly the 4 new sets with the new photos and prices. The old 2 sets
  are gone.
- The homepage 御膳 section shows the same 4 sets in a 2×2 grid (1 column on mobile) with matching prices, and its
  cart buttons add to the cart.
- A set can be checked out (the price comes from Supabase).
- `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.

## Checks to run
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- A query listing active `set` items after the seed runs.

## Manual test steps
1. Reload `/` → セット tab in おすすめメニュー shows the 4 new 御膳.
2. Scroll to お薦め御膳 → 4 cards with the tray photos: ¥930 / ¥1,100 / ¥1,230 / ¥1,350. Click a cart button → the
   header cart count goes up.
3. `/menu` → セット section shows the same 4.
4. `/cart` → the set is listed at its set price.
