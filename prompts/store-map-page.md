# Store map page (replace homepage map)

## Goal
Remove the Mapbox map from the homepage. Instead, tapping the location (map pin) icon on the アクセス line in 店舗のご案内
opens a separate map page, `/map`, that shows the store on a Mapbox map.

## Skills read
- None of the listed project skills cover maps; `mapbox-gl` types in `node_modules/mapbox-gl`, Next.js `Link`/routing
  patterns already used in the project (`/sign-in`, `/sign-up`).

## Existing code inspected
- `src/components/store-map.tsx` — working Mapbox client component (fake Umeda location, red pin, popup, Japanese labels,
  cooperative gestures). Reused as is.
- `src/style/store-map.module.css` — fixed heights 320/260/220px.
- `src/components/oishii-home-page.tsx` — `<StoreMap className={styles.storeMap} />` inside `storeCard`; アクセス line:
  `<li><Icon name="location" /><span>アクセス：阪急梅田駅より徒歩5分</span></li>` (the only location icon on the page).
- `src/style/oishii-home-page.module.css` — `.storeMap` (grid row), `.storeDetails li` styles.
- `src/components/auth-page-shell.tsx` / `src/style/auth-page.module.css` — existing standalone page layout (brand + heading
  + back link) to mirror for visual consistency.

## Decisions / assumptions
- **Location is fake** (approved): keep `STORE_LOCATION` near Hankyu Umeda Station.
- **New route `/map`** (page title 「アクセスマップ | おいしい うどん屋」).
- **What links to it:** the whole アクセス line (pin icon + text) becomes one link to `/map`, so the target is big enough to tap
  on phones. The icon itself is the visual cue; the text gets a subtle underline on hover.
- **Map page content:** brand lockup linking home, heading 「アクセスマップ」 + English 「Access Map」, short store info
  (name, address 〒530-0001 大阪府大阪市北区梅田, 阪急梅田駅より徒歩5分, 営業時間), the map, and 「← ホームへ戻る」.
- On the map page the map is large: page-width (max 960px), height `min(70vh, 560px)`, 360px min on phones.
  `StoreMap` gets a `height` controlled by the parent via `className` instead of its fixed heights.
- Cooperative gestures stay on the map page too (one finger scrolls the page on phones; two fingers move the map).
- If the Mapbox token is missing, the map page shows 「地図を読み込めませんでした」 in a bordered box instead of a blank area.

## Files likely to change
- `src/components/oishii-home-page.tsx` — remove `<StoreMap />` + import; アクセス line → `Link` to `/map`.
- `src/style/oishii-home-page.module.css` — remove `.storeMap`; add `.accessLink` style.
- `src/components/store-map.tsx` — fallback message when token missing; sizing from parent.
- `src/style/store-map.module.css` — drop fixed heights, `height: 100%`, add fallback style.
- `src/app/map/page.tsx` (new)
- `src/style/map-page.module.css` (new)

## Implementation requirements
- `/map` is a server page rendering static store info + the client `StoreMap`.
- アクセス link: `next/link` `Link href="/map"` wrapping icon + text, `aria-label="アクセスマップを開く"`.
- No other homepage changes.

## Visual interpretation
- Map page: cream background (`--oishii-cream`), centered column max 960px, 48px top padding (32px ≤ 480px), 24px gaps.
- Header block: brand lockup (red bowl + おいしい うどん屋), then heading 24px bold + 13px serif English subtitle, centered.
- Info block: white card, 1px `--oishii-border`, radius `--oishii-radius-card`, 16–20px padding, list rows with red icons
  matching the homepage store details.
- Map: below the info card, radius `--oishii-radius-medium`, 1px border.
- Homepage アクセス line: looks the same as now; on hover text turns red (`--oishii-primary`) with underline; cursor pointer.
- Responsive: no horizontal scroll at 360px.

## Security requirements
- Only the public Mapbox token is used in the browser (unchanged).

## Acceptance criteria
- Homepage no longer shows a map.
- Tapping the pin icon (or the アクセス text) goes to `/map`, which shows the store info and the Mapbox map with the red pin.
- 「← ホームへ戻る」 and the brand go back to `/`.
- Typecheck, lint, build pass.

## Checks to run
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

## Manual test steps
1. `npm run dev`
2. Open http://localhost:3000/#store — no map in the card.
3. Tap the pin icon on 「アクセス：阪急梅田駅より徒歩5分」 → `/map` opens with the store info and map.
4. Click the red pin → popup. Ctrl + scroll zooms; on a phone, two fingers move the map.
5. Click 「← ホームへ戻る」 → back to the homepage.
6. Resize to ~360px — no horizontal scroll, map fills the width.
