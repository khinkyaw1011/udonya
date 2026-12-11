# Delivery: fix checkout card overflow + postal code address search

## Goal
1. **Fix the overflow**: on `/cart`, the order summary card (ご注文内容) overflows its column when デリバリー is
   selected. The address input + 「配達エリアを確認」 button row is wider than the card, so content runs past the right
   edge.
2. **Postal code search**: add a 郵便番号 field above お届け先住所. The customer types a 7-digit postal code (e.g.
   `530-0012`) and clicks 「住所を検索」. The address field is filled with 都道府県 + 市区町村 + 町域 (e.g.
   `大阪府大阪市北区芝田`), and the customer only adds the 番地 (e.g. `1-1-3`). This avoids failures like `2-283-1`
   alone, which cannot be geocoded.

## Skills / docs read
- No listed skill covers postal code lookup. Before coding I will read the zipcloud API docs
  (https://zipcloud.ibsnet.co.jp/doc/api) to confirm the endpoint, params and response fields.
- Next.js Route Handler docs in `node_modules/next/dist/docs/` (already read for delivery: POST is not cached; GET handlers
  that read the request are dynamic).

## Existing code inspected
- `src/style/shop.module.css`: `.cartLayout` = `minmax(0, 1fr) 360px`. `.summary` is a grid with no `min-width: 0`.
  `.addressCheck` = `1fr auto` with a `white-space: nowrap` button. `.field input` has no `min-width: 0`, so the
  input's intrinsic width (~20 characters) plus the button exceeds 360 px − 40 px padding.
- `src/components/cart/checkout-panel.tsx`: address input, check button, building/room field, `addressCheck` state that
  resets when the address changes.
- `src/lib/delivery.ts`, `src/app/api/delivery/quote/route.ts`: the server-side area check (unchanged).

## Decisions / assumptions
- **Lookup service: zipcloud** (`https://zipcloud.ibsnet.co.jp/api/search?zipcode=NNNNNNN`). It is free, needs no API key
  and uses Japan Post's official postal data. It is more reliable for Japanese town names than Mapbox's postcode results.
  No new env variable.
- Called **server-side** through a new thin route `GET /api/address/postal-code?code=5300012` (read-only, so GET).
  Signed-in only, like the delivery quote, so the app isn't an open proxy. Response validated with Zod, 5 s timeout.
- **Postal code is a helper only.** It fills the address field and is **not stored** in `orders` (no DB change). The
  area check and the saved address stay exactly as they are now.
- If one postal code has several towns, the first town is used. The customer can edit the filled text.
- Filling the address clears the previous area-check result (same as typing). The customer then adds the 番地 and clicks
  配達エリアを確認.
- Accepts `5300012`, `530-0012`, and full-width digits `５３０－００１２` (normalized to 7 ASCII digits).

## Files likely to change
- `src/style/shop.module.css`: overflow fix; reuse `.addressCheck` for the postal code row.
- `src/lib/postal-code.ts` (new, server-only): `normalizePostalCode`, `lookupPostalCode(code)` →
  `{ ok: true, address } | { ok: false, reason: "not_found" | "unavailable" }`.
- `src/app/api/address/postal-code/route.ts` (new): thin GET handler.
- `src/components/cart/checkout-panel.tsx`: 郵便番号 input + 「住所を検索」 button + messages; fills `address`.

## Implementation requirements
1. **Overflow fix**:
   - `.summary { min-width: 0; }`
   - `.addressCheck { grid-template-columns: minmax(0, 1fr) auto; }`
   - `.field input, .field select { min-width: 0; width: 100%; }`
   - At ≤ 480 px wide, `.addressCheck` stacks (the button goes under the input, full width) so nothing is squeezed.
   - Verify nothing in the card exceeds its width at 360 px (desktop column) and at a 375 px phone width.
2. Postal code row: `<input inputMode="numeric" autoComplete="postal-code" placeholder="530-0012" maxLength={8}>` +
   outline button 「住所を検索」 (disabled until 7 digits, shows 「検索中…」 while loading).
3. On success: set address to `address1 + address2 + address3`, clear `addressCheck`, show a hint
   「番地を続けて入力してください」, and move focus to the address input with the cursor at the end.
4. On not found: 「郵便番号が見つかりませんでした。」. On service error: 「住所の検索に失敗しました。住所を直接入力してください。」.
   The customer can always type the full address manually.
5. Route: 401 when signed out, 400 for an invalid code, `{ ok: true, address }` / `{ ok: false, error }`, 502 when the
   service is unavailable. Log the code's first 3 digits only.

## Security requirements
- External lookup is server-side only. No secrets are involved (zipcloud has no key).
- Validate the code (7 digits) before calling out. Validate the response with Zod. Text is rendered as React text only.
- The server still re-checks the area at payment. The postal code lookup does not affect pricing.

## Acceptance criteria
- With デリバリー selected, the summary card has no horizontal overflow on desktop or mobile.
- `530-0012` → address becomes `大阪府大阪市北区芝田` and focus moves to the address field. Adding `1-1-3` and checking →
  ✓ 配達エリア内.
- `0000000` → 「郵便番号が見つかりませんでした。」.
- Typing an address without a postal code still works as before.
- `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.

## Checks to run
- `npm run lint`
- `npx tsc --noEmit` (the project has no `typecheck` script)
- `npm run build`

## Changes made during implementation
- The 「配達エリアを確認」 button now always sits **under** the address input at full width, at every screen size, not
  only at ≤ 480 px. At 320 px of card content a side-by-side button leaves too little room for a Japanese address. The
  short postal code input keeps its button beside it (`.postalRow`).
- `normalizePostalCode` lives in the shared `src/lib/delivery-rules.ts`, so the button can enable on valid input
  client-side. The server re-validates.
- Verified live: zipcloud `5300012` → 大阪府 / 大阪市北区 / 芝田. An unknown code returns `status: 200, results: null`
  (handled as not found).

## Manual test steps (after implementation)
1. Restart `npm run dev`, sign in, add ¥1,500+ to the cart, open `/cart` and choose デリバリー.
2. Check that the card edges line up and nothing runs off the right side. Also narrow the browser to phone width.
3. Enter `530-0012` and click 住所を検索 → the address shows `大阪府大阪市北区芝田` and the cursor is at the end.
4. Type `1-1-3` and click 配達エリアを確認 → ✓ 配達エリア内です（約0.1 km）.
5. Enter `0000000` → the not-found message appears.
6. Clear the postal code and type a full address by hand → it still works.
