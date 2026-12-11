# Store location map (Mapbox)

## Goal
Show an interactive Mapbox map of the おいしい うどん屋 本店（大阪梅田店） in the 店舗のご案内 (`#store`) section of the homepage,
with a red pin on the store and Japanese map labels.

## Skills read
- None of the listed project skills cover maps. Used `mapbox-gl` package docs/types in `node_modules/mapbox-gl` and existing
  project patterns (client components, CSS modules in `src/style/`).

## Existing code inspected
- `src/components/oishii-home-page.tsx` (client component) — `#store` section: `storeCard` grid = `storePhoto` (interior photo) |
  `storeDetails` (hours, phone, access「阪急梅田駅より徒歩5分」, seats, 店舗へお問い合わせ link). Footer address: 〒530-0001 大阪府大阪市北区梅田.
- `src/style/oishii-home-page.module.css` — `.storeCard` (2 columns, 1 column ≤ 700px area breakpoint), `.storePhoto`, `.storeDetails`.
- `package.json` — `mapbox-gl` ^3.37 already installed; not used anywhere yet.
- `.env.local` — `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` exists (checked the variable name only, value not read).

## Decisions / assumptions
- **Placement:** a new full-width row at the bottom of the existing `storeCard` (spans both columns), so photo + details stay
  as they are and the map sits directly under them inside the same card.
- **Location:** the address has no street number, so the pin uses an approximate Umeda point near Hankyu Umeda Station:
  `lng 135.4983, lat 34.7055`. Stored as one constant (`STORE_LOCATION`) so you can replace it with the exact coordinates.
- **Map style:** `mapbox://styles/mapbox/streets-v12` with `language: "ja"` so place names are in Japanese. Zoom 15.5.
- **Marker:** red (`#ba2620`) Mapbox marker with a small popup: 「おいしい うどん屋 本店」+「阪急梅田駅より徒歩5分」.
- **Scrolling:** `cooperativeGestures: true` so the page scroll is not captured by the map (Ctrl/⌘ + scroll or two fingers to zoom),
  plus the zoom +/− control. No 3D, no geolocation, no directions API.
- **Loading:** `mapbox-gl` and its CSS are loaded only in a dedicated client component via dynamic `import()` in `useEffect`,
  so it never runs on the server and does not bloat the initial bundle. Map is removed on unmount.
- **No token:** if `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` is empty, the map row is not rendered (the rest of the section is unchanged).
- Add a 「Google マップで開く」 text link under the map? **No** — not requested.
- Mapbox is not in AGENTS.md's tech-stack list (that file describes another project); adding it here only because you asked.

## Files likely to change
- `src/components/store-map.tsx` (new) — client component, Mapbox init/cleanup.
- `src/style/store-map.module.css` (new) — map container styles.
- `src/components/oishii-home-page.tsx` — render `<StoreMap />` inside `storeCard`.
- `src/style/oishii-home-page.module.css` — `.storeMap` grid row spanning both columns.
- `.env.example` — add `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=` (create the file if it does not exist; name only, no value).

## Implementation requirements
- `StoreMap` reads `process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`; returns `null` when empty.
- `useRef` for container + map instance; create the map once in `useEffect`, `map.remove()` in cleanup; guard against the
  effect running after unmount (React strict mode double-invocation).
- Container has `role="region"` and `aria-label="店舗の地図"`.
- Explicit TypeScript types; no `any`.

## Visual interpretation
- Layout: map row below photo/details inside the store card, full card width.
- Size: height 320px desktop, 260px ≤ 820px, 220px ≤ 620px.
- Shape/colors: border-radius `var(--oishii-radius-medium)` (same as the photo), 1px `var(--oishii-border)` border,
  background `var(--oishii-photo-background)` while tiles load. Marker red `#ba2620`.
- Popup text: 13px bold store name, 11px muted access line, site sans font.
- Responsive: no horizontal scroll at 360px; the map fills the card width at every size.

## Security requirements
- Only the public Mapbox token (`pk.…`) is used in the browser — that is how Mapbox tokens are designed. Restrict the token to
  your domains (localhost + production URL) in the Mapbox account settings.
- Never put a secret Mapbox token (`sk.…`) in a `NEXT_PUBLIC_` variable.

## Acceptance criteria
- The 店舗のご案内 card shows a Japanese-labelled Mapbox map centered on Umeda with a red pin; clicking the pin shows the popup.
- Scrolling the page over the map does not zoom the map.
- With the token missing, the homepage renders without the map and without errors.
- Build, typecheck and lint pass.

## Checks to run
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

## Manual test steps
1. Restart `npm run dev` (needed so the new env variable is picked up).
2. Open http://localhost:3000/#store — the map appears under the store photo and details.
3. Click the red pin — popup shows the store name and access line.
4. Scroll the page with the mouse over the map — the page scrolls, the map does not zoom; Ctrl + scroll zooms the map.
5. Resize to ~360px — the map fills the card width, no horizontal scroll.
6. Browser console shows no Mapbox errors (a 401 means the token is wrong or not allowed for localhost).
