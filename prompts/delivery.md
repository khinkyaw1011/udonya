# Delivery orders (own staff, 3 km radius)

## Goal
Customers choose **店舗で受け取り (pickup)** or **デリバリー (delivery)** at checkout. Delivery collects an address,
checks it is within **3 km** of the Umeda store, adds a **¥300** fee, requires a **¥1,500** minimum subtotal, and uses
delivery time slots that start **60 minutes** ahead. Delivery orders are saved in Supabase, paid with the same
Stripe / PayPal flows, and shown on the confirmation page. The shop's own staff deliver.

## Decisions confirmed with you
- Courier: **own staff**. No Uber Eats / Wolt / 出前館 integration.
- Area check: **radius from the store**, using the existing Mapbox token for geocoding. Radius: **3 km** (my default;
  you did not give a number).
- Fee: **¥300 flat**, minimum order **¥1,500** (subtotal before the fee).
- Lead time: **60 minutes** for delivery (pickup stays at 30).

## Skills / docs read
- `.agents/skills/supabase/SKILL.md`: RLS stays on, secret key server-only, schema change goes in `supabase/schema.sql` and
  is run in the SQL Editor.
- Clerk patterns already used in this repo (`getSignedInCustomer` in `src/lib/api.ts`).
- Mapbox is not in the skill list. Before coding I will read the current **Mapbox Geocoding API v6** docs (forward geocoding:
  request params, response shape, `feature_type` values, terms on storing results) and the Next.js Route Handler docs in
  `node_modules/next/dist/docs/`.

## Existing code inspected
- `supabase/schema.sql`: `orders` has `pickup_at` (required), `total_yen`, no fulfillment/address/fee columns.
- `src/lib/checkout.ts`: Zod `checkoutRequestSchema` (`items`, `pickupAt`, `phone`), `parseCheckoutRequest` validates the
  pickup slot, `priceCart` prices from Supabase and returns `{ lines, totalYen }`.
- `src/lib/pickup.ts`: today-only 30-minute slots 11:30–21:00 (Asia/Tokyo), client lead 30 min / server lead 15 min.
- `src/lib/orders.ts`: `createPendingOrder`, `getOrderForUser` → `OrderSummary`.
- `src/lib/payments/stripe.ts`: one Checkout line item per dish. `src/lib/payments/paypal.ts`: `breakdown.item_total` = total,
  `shipping_preference: NO_SHIPPING`.
- `src/app/api/checkout/stripe/route.ts`, `.../paypal/create/route.ts`, `.../paypal/capture/route.ts` (capture checks
  `capture.amount === order.totalYen`).
- `src/components/cart/checkout-panel.tsx`: pickup slot select + phone + pay buttons. `cart-page.tsx`: summary shows one
  合計 row.
- `src/app/checkout/success/page.tsx`: receipt shows 受け取り time + 梅田店.
- `src/components/store-map.tsx`: `STORE_LOCATION = [135.4983, 34.7055]` (marked approximate), `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`.

## Other decisions / assumptions
- **Server is the only authority** on area, distance, fee, minimum and total. The browser sends only the address text; the
  server geocodes it again at checkout and never trusts a distance or fee from the client.
- **Distance** = straight-line (haversine) distance from `STORE_LOCATION`, not road distance.
- **Store location** moves from `store-map.tsx` to a shared `src/lib/store.ts` so the map and the delivery check use the
  same coordinates. It is still the approximate point. **Replace it with the exact store coordinates**, or the 3 km
  circle will be slightly off.
- **Geocoding**: Mapbox Geocoding v6 forward, `country=jp`, `language=ja`, `limit=1`, `proximity=<store>`, server-side
  `fetch` with `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` (already public; no new key). Only accept results precise to an address or
  street (exact `feature_type` values confirmed from the docs). Vague matches (city/ward only) get
  「住所を特定できませんでした。番地まで入力してください。」.
- **Storing results**: per Mapbox terms for temporary geocoding, the order stores the **customer-typed address** and the
  computed **distance in metres**, not the geocoded coordinates.
- **Address fields**: 住所 (required, e.g. 大阪市北区芝田1-1-1) and 建物名・部屋番号 (optional). Only 住所 is geocoded.
- **Address check before paying**: new `POST /api/delivery/quote` (signed-in only, to protect the Mapbox quota) returns
  distance + fee or an error. The checkout form calls it when the customer clicks 「配達エリアを確認」. The pay buttons stay
  disabled until the current address passes. Editing the address clears the result.
- **Time slots**: same 11:30–21:00 30-minute slots. Delivery: client lead 60 min, server lead 45 min (same 15-minute
  grace pattern as pickup). If no delivery slot is left today:「本日のデリバリー受付は終了しました」, and pickup is still
  selectable.
- **`pickup_at` column** is kept and now means "scheduled time" for both pickup and delivery (SQL comment added). Not
  renamed, to keep the change small.
- **Staff view**: no new admin/kitchen screen (still out of scope as in `menu-cart-checkout.md`). Staff see delivery orders
  in Supabase Table Editor → `orders` (filter `fulfillment = delivery`, `status = paid`). Can be a separate task later.
- **Out of scope**: road-distance routing, distance-based fees, multiple stores, courier tracking, saved addresses,
  rate limiting beyond requiring sign-in.

## Files likely to change
- `supabase/schema.sql`: new columns + constraints, plus an `ALTER` block for the live DB.
- `src/lib/store.ts` (new): `STORE_LOCATION`, `STORE_NAME`, `STORE_ACCESS`.
- `src/lib/delivery.ts` (new, server-only): constants (`DELIVERY_RADIUS_M = 3000`, `DELIVERY_FEE_YEN = 300`,
  `DELIVERY_MIN_SUBTOTAL_YEN = 1500`), `geocodeAddress`, `haversineMeters`, `quoteDelivery(address)` returning
  `{ ok: true, distanceM, feeYen } | { ok: false, reason }`.
- `src/lib/delivery-rules.ts` (new, shared client/server): the fee/minimum/radius numbers the UI needs for display.
- `src/lib/pickup.ts`: generalize slot leads into pickup/delivery leads (`getSlots(now, lead)` reused; add
  `DELIVERY_CLIENT_LEAD_MINUTES = 60`, `DELIVERY_SERVER_LEAD_MINUTES = 45`, `isValidSlot(value, now, fulfillment)`).
- `src/lib/checkout.ts`: discriminated union schema on `fulfillment` (`pickup` | `delivery` + `address`, `addressNote`);
  `PricedCart` gains `subtotalYen`, `deliveryFeeYen`; new `prepareCheckout(body)` that parses, prices, enforces the
  minimum, and runs `quoteDelivery` so both payment routes share one path.
- `src/lib/orders.ts`: insert/read the new columns; `OrderSummary` gains `fulfillment`, `deliveryAddress`,
  `deliveryAddressNote`, `deliveryFeeYen`, `subtotalYen`.
- `src/lib/payments/stripe.ts`: add a 「配達料」 line item when the fee > 0.
- `src/lib/payments/paypal.ts`: `breakdown` = `item_total` (subtotal) + `shipping` (fee); description
  「テイクアウト」/「デリバリー」. Keep `NO_SHIPPING` (we collect the address ourselves).
- `src/app/api/checkout/stripe/route.ts`, `src/app/api/checkout/paypal/create/route.ts`: use `prepareCheckout`, pass the
  delivery fields to `createPendingOrder`.
- `src/app/api/delivery/quote/route.ts` (new): thin POST handler.
- `src/components/cart/checkout-panel.tsx`: pickup/delivery toggle, address fields + check button + result, slot list per
  mode, fee/minimum messages.
- `src/components/cart/cart-page.tsx`: summary shows 小計 / 配達料 / 合計 (fee row only for delivery). The mode lives in
  the checkout panel and is lifted up as needed.
- `src/app/checkout/success/page.tsx`: delivery receipt (お届け時間, お届け先, 配達料 row).
- `src/components/store-map.tsx`: import from `src/lib/store.ts`.
- `src/style/shop.module.css`: small additions (segmented toggle, address result line, fee row).

## Database change
```sql
alter table public.orders
  add column if not exists fulfillment text not null default 'pickup'
    check (fulfillment in ('pickup', 'delivery')),
  add column if not exists delivery_address text,
  add column if not exists delivery_address_note text,
  add column if not exists delivery_distance_m integer check (delivery_distance_m >= 0),
  add column if not exists delivery_fee_yen integer not null default 0 check (delivery_fee_yen >= 0);

alter table public.orders
  add constraint orders_delivery_address_required
    check (fulfillment = 'pickup' or (delivery_address is not null and delivery_distance_m is not null));

comment on column public.orders.pickup_at is 'Scheduled time: pickup time or delivery time, depending on fulfillment.';
notify pgrst, 'reload schema';
```
`total_yen` = subtotal + `delivery_fee_yen`. The same columns are added to the `create table` in `schema.sql` for fresh setups.

## Implementation requirements
1. Checkout body is a Zod discriminated union. Delivery requires `address` (trimmed, 5–200 chars) and an optional
   `addressNote` (≤ 100 chars). Japanese error messages, as in the existing code.
2. `prepareCheckout` order: parse → validate slot for the chosen mode → price cart → if delivery: enforce
   `subtotal >= 1500` (409-free 400 error 「デリバリーは¥1,500以上から承ります。」) → `quoteDelivery` → reject if outside
   3 km (400 「配達エリア外です（梅田店から3 km以内）。」) → return the priced cart with fee and total.
3. Geocoding failures (network, non-200, bad JSON) → 502 with a friendly message, logged server-side. Validate the Mapbox
   response with Zod.
4. Stripe: fee as its own line item named 「配達料」. Session total must equal `total_yen`.
5. PayPal: `amount.value` = total, `breakdown.item_total` = subtotal, `breakdown.shipping` = fee. The capture amount check
   against `order.totalYen` stays unchanged and must pass.
6. `/api/delivery/quote`: signed-in only (401 otherwise), body `{ address }`, returns
   `{ ok: true, distanceKm, feeYen }` or `{ ok: false, error }`. No order is created.
7. Checkout UI: default mode pickup. Switching mode resets the slot to the first slot of that mode. Delivery pay buttons are
   enabled only when the address has passed the check, the subtotal ≥ ¥1,500, a slot is selected, and the phone is valid.
   PayPal `forceReRender` includes the mode and address.
8. Success page: pickup receipt unchanged; delivery shows 「お届け予定：<time>」, 「お届け先：<address> <note>」, and
   小計 / 配達料 / 合計 rows.
9. Keep route handlers thin; logic lives in `src/lib`. No `any`.

## Security requirements
- Fee, distance, minimum and total are computed on the server only. The client-side quote is only a preview.
- Geocoding happens server-side only. The quote route requires Clerk sign-in.
- Supabase secret key stays server-only. RLS unchanged, still no public policies.
- Address text is stored as typed. It is rendered as React text (no HTML injection) and never logged in full; logs show the
  order id and distance only.

## Acceptance criteria
- Pickup checkout works exactly as before (Stripe and PayPal).
- Delivery to an address within 3 km: the quote shows the distance and ¥300, the summary shows 小計 / 配達料 / 合計, Stripe
  and PayPal charge subtotal + ¥300, and the order row has `fulfillment = delivery`, the address, the distance and
  `delivery_fee_yen = 300`.
- An address beyond 3 km is rejected in the UI, and the server rejects it even if the UI is bypassed.
- A delivery subtotal under ¥1,500 is blocked in the UI and on the server.
- Delivery slots start ≥ 60 min from now. A slot < 45 min away is rejected by the server.
- The success page shows the delivery details.
- `npm run typecheck`, `npm run lint` and `npm run build` pass.

## Checks to run
- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Changes made during implementation
- `/api/delivery/quote` returns `distanceM` (metres) rather than `distanceKm`. The UI formats it with `formatKm`.
- Accepted Mapbox `feature_type`s: `address`, `secondary_address`, `block`, `street`. Verified live: 芝田1-1-3 → `address`
  83 m, 南港北1-14-16 → `address` 10.7 km (rejected), 「大阪市北区」 alone → `place` (rejected as not precise).
- `schema.sql` contains the `ALTER` block itself (re-runnable), so running the whole file updates an existing DB.
- The project has no `typecheck` npm script, so the type check runs as `npx tsc --noEmit`.

## Manual test steps (after implementation)
1. Supabase Dashboard → SQL Editor: run the `ALTER` block above (it will also be in `supabase/schema.sql`).
2. Restart `npm run dev`, sign in, and add ¥1,500+ of dishes to the cart.
3. On `/cart`, choose デリバリー and enter `大阪市北区芝田1-1-3` (near Umeda). Click 配達エリアを確認 → expect ✓ ~0.x km,
   配達料 ¥300.
4. Enter `大阪市住之江区南港北1-14-16` (~10 km) → expect ✗ 配達エリア外.
5. Remove dishes until the subtotal is < ¥1,500 → expect the minimum-order message and disabled pay buttons.
6. Pay with Stripe test card `4242 4242 4242 4242` → the success page shows お届け先 and 配達料. Check the `orders` row in
   Table Editor.
7. Repeat with PayPal sandbox → same result. The PayPal popup shows shipping ¥300.
8. Bypass test (signed in, in the browser console on `/cart`):
   ```js
   await fetch("/api/checkout/stripe", { method: "POST", headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ fulfillment: "delivery", address: "大阪市住之江区南港北1-14-16",
       items: [/* a real menuItemId */], pickupAt: "<a valid slot>", phone: "090-1234-5678" }) }).then(r => r.json())
   ```
   → expect the 配達エリア外 error.
9. Do one pickup order to confirm nothing regressed.
