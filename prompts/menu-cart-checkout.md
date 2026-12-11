# Dish menu, cart, and checkout (Stripe + PayPal)

## Goal
Let a signed-in customer browse the full dish menu, add dishes to a cart, choose a takeout pickup time at the Umeda store,
and pay with **Stripe** (card, via Stripe Checkout) or **PayPal**. Dishes and orders are stored in Supabase.

## Decisions confirmed with you
- Dishes and orders live in **Supabase** (`menu_items`, `orders`, `order_items`).
- **Login required** (Clerk) to check out. Browsing the menu and adding to the cart work without login.
- **Takeout pickup** only — no delivery address, no delivery fee.
- New **`/menu`** page + **`/cart`** page; the homepage menu carousel stays and its「＋」buttons add to the same cart.

## Skills read
- `.agents/skills/supabase/SKILL.md` — RLS on every public table, never expose the service/secret key, verify against current
  docs/changelog before writing SQL.
- Clerk plugin skill `clerk-nextjs-patterns` (from the login task) — `await auth()` in Route Handlers, 401 when signed out.
- Stripe and PayPal are not in the skill list: before coding I will read the current docs for Stripe Checkout Sessions +
  webhooks and PayPal Orders v2 (create/capture) + `@paypal/react-paypal-js`, and the Next.js Route Handler docs in
  `node_modules/next/dist/docs/`.

## Existing code inspected
- `src/components/oishii-home-page.tsx` — hard-coded `menuItems` (5 dishes, string prices like `"¥680"`), category filter +
  carousel, `cartCount` state only (no real cart), header cart link to `#menu`.
- `src/app/page.tsx` — server page passing `clerkEnabled`.
- `src/app/layout.tsx` — `ClerkProvider` with `signInUrl`/`signUpUrl`.
- `src/proxy.ts` — bare `clerkMiddleware()`.
- `package.json` — `@supabase/supabase-js` + `@supabase/ssr` installed but unused; no Stripe/PayPal/Zod.
- `.env.local` — has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (names checked only). No Supabase
  secret key, no Stripe/PayPal keys yet.
- No `supabase/` folder, no `src/lib/`, no API routes yet.

## Other decisions / assumptions
- **Prices** are whole yen, tax included (`price_yen integer`). Currency `JPY` for both providers (zero-decimal).
- **Server is the only source of prices.** The browser sends only `{ menuItemId, quantity }[]` + pickup time; the server
  re-reads prices from Supabase and computes the total. Cart max: 20 per dish, 50 items total.
- **Cart storage:** browser `localStorage` (`oishii-cart-v1`) through a small React context (`CartProvider`) mounted in
  `layout.tsx`. It stores ids + quantities only; names/prices/images are re-read from the menu data when shown.
- **Pickup time:** today only, 30-minute slots from 11:30 to 21:00 (L.O.), earliest slot ≥ 30 minutes from now (Asia/Tokyo).
  If no slot is left today, checkout shows「本日の受付は終了しました」. Validated again on the server.
- **Customer details:** name and email from the Clerk user; a required phone number field on `/cart` (for the store to call).
- **Supabase access:** all reads/writes happen on the server with a new server-only `SUPABASE_SECRET_KEY`. RLS is enabled
  on all three tables with **no** anon/authenticated policies (Clerk users are not Supabase Auth users, so `auth.uid()`
  policies don't apply). The browser never talks to Supabase directly.
- **Schema setup:** `supabase/schema.sql` + `supabase/seed.sql` in the repo; you run them once in Supabase Dashboard →
  SQL Editor (there is no Supabase CLI/MCP connection here).
- **Seed dishes:** the 5 current dishes + 釜揚げうどんと天ぷらセット (¥1,350), with the existing photos; categories
  `udon` / `tempura` / `set`. Homepage carousel and `/menu` both read from Supabase.
- **Stripe:** hosted **Stripe Checkout** (redirect). Order is marked paid by the **webhook** (`checkout.session.completed`),
  not by the success page. Test mode keys.
- **PayPal:** PayPal Smart Buttons (`@paypal/react-paypal-js`) on `/cart`. Server creates the PayPal order and captures it
  via the Orders v2 REST API (`fetch`, no server SDK). Sandbox by default (`PAYPAL_API_BASE`).
- **Order statuses:** `pending` → `paid` (or `cancelled` when the Stripe session expires / PayPal is cancelled). Kitchen
  statuses (preparing/ready) are out of scope.
- **Out of scope:** order history page, admin/kitchen screen, refunds, coupons, emails (Stripe/PayPal send receipts).
- **New packages:** `stripe`, `@paypal/react-paypal-js`, `zod`.
- **Admin secret rule (AGENTS.md §15)** is for the other project's pipeline routes; checkout routes are protected by Clerk
  login instead, and the Stripe webhook by its signature.

## Changes made during implementation
- PayPal client ID is read from `PAYPAL_CLIENT_ID` (the name already in `.env.local`) on the server and passed to the
  PayPal buttons as a prop, instead of `NEXT_PUBLIC_PAYPAL_CLIENT_ID`. The client ID is public by design.
- Cart uses a `useSyncExternalStore` store (`src/components/cart/cart-store.ts`) instead of a context provider, so
  `layout.tsx` did not need a `CartProvider`.
- Styles for `/menu`, `/cart`, `/checkout/success` share one module: `src/style/shop.module.css`.

## Database (supabase/schema.sql)
- `menu_items`: `id uuid pk default gen_random_uuid()`, `slug text unique not null`, `name text not null`,
  `english_name text not null`, `description text not null`, `price_yen integer not null check (price_yen > 0)`,
  `category text not null check (category in ('udon','tempura','set'))`, `image_url text not null`,
  `is_active boolean not null default true`, `sort_order integer not null default 0`, `created_at timestamptz default now()`.
- `orders`: `id uuid pk`, `clerk_user_id text not null`, `customer_name text`, `customer_email text`,
  `customer_phone text not null`, `pickup_at timestamptz not null`, `total_yen integer not null check (total_yen > 0)`,
  `status text not null default 'pending' check (status in ('pending','paid','cancelled'))`,
  `payment_provider text not null check (payment_provider in ('stripe','paypal'))`, `stripe_session_id text unique`,
  `paypal_order_id text unique`, `paid_at timestamptz`, `created_at timestamptz default now()`.
  Index on `clerk_user_id`.
- `order_items`: `id uuid pk`, `order_id uuid not null references orders on delete cascade`,
  `menu_item_id uuid not null references menu_items`, `name text not null` (snapshot), `unit_price_yen integer not null`,
  `quantity integer not null check (quantity between 1 and 20)`. Index on `order_id`.
- `alter table … enable row level security` on all three; no policies.

## Files likely to change / add
- `package.json`, `package-lock.json` — `stripe`, `@paypal/react-paypal-js`, `zod`.
- `.env.example` — add `SUPABASE_SECRET_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`,
  `PAYPAL_CLIENT_SECRET`, `PAYPAL_API_BASE`, `NEXT_PUBLIC_SITE_URL`.
- `supabase/schema.sql`, `supabase/seed.sql` (new).
- `src/lib/supabase/server.ts` — server-only admin client (`import "server-only"`).
- `src/lib/menu.ts` — `getActiveMenuItems()`, `getMenuItemsByIds()`, `MenuItem` type.
- `src/lib/orders.ts` — `createPendingOrder()`, `markOrderPaid()`, `markOrderCancelled()`, `getOrderForUser()`.
- `src/lib/checkout.ts` — Zod schema for the checkout request, pickup-slot generation/validation, price calculation.
- `src/lib/payments/stripe.ts`, `src/lib/payments/paypal.ts` — provider calls only.
- `src/components/cart/cart-provider.tsx` — context + localStorage.
- `src/components/cart/add-to-cart-button.tsx`, `src/components/cart/cart-link.tsx` (header badge).
- `src/app/menu/page.tsx` + `src/components/menu/menu-page.tsx` — full menu with category tabs.
- `src/app/cart/page.tsx` + `src/components/cart/cart-page.tsx` — cart lines, quantity ±, remove, total, pickup time, phone,
  Stripe button, PayPal buttons, login prompt when signed out.
- `src/app/checkout/success/page.tsx` — order summary + status for the signed-in owner of the order.
- `src/app/api/checkout/stripe/route.ts` — POST: auth → validate → create order → create Checkout Session → `{ url }`.
- `src/app/api/webhooks/stripe/route.ts` — POST: verify signature (raw body) → mark paid / cancelled.
- `src/app/api/checkout/paypal/create/route.ts` — POST: auth → validate → create order → PayPal order → `{ id }`.
- `src/app/api/checkout/paypal/capture/route.ts` — POST: auth → capture → verify amount/currency/`custom_id` → mark paid.
- `src/app/layout.tsx` — wrap in `CartProvider`.
- `src/app/page.tsx` + `src/components/oishii-home-page.tsx` — menu data from Supabase via props; ＋ adds to cart;
  header cart icon → `/cart` with live count; 「メニューを見る」 links → `/menu`.
- `src/style/menu-page.module.css`, `src/style/cart-page.module.css`, `src/style/checkout.module.css` (new).

## Implementation requirements
- Route handlers stay thin: parse → call `src/lib` functions → respond. 401 when signed out, 400 on validation errors
  (Japanese message), 409 when an item is no longer available, 502 when Stripe/PayPal fails.
- Stripe: `line_items` built from server prices (`price_data`, `currency: 'jpy'`, `unit_amount` = yen),
  `metadata.order_id`, `client_reference_id` = order id, `customer_email`, `success_url`
  `/checkout/success?order={id}`, `cancel_url` `/cart`. Webhook uses `request.text()` + `stripe.webhooks.constructEvent`;
  handles `checkout.session.completed` (only if `payment_status === 'paid'`) and `checkout.session.expired`; idempotent.
- PayPal: OAuth token via client credentials; create order `intent: CAPTURE`, `currency_code: 'JPY'`, integer value,
  `custom_id` = our order id; capture checks `status === 'COMPLETED'`, amount and currency match the stored order, and the
  order belongs to the signed-in user; idempotent if already paid.
- Success page shows 「お支払いを確認しています…」 while status is `pending` (Stripe webhook may arrive a moment later) with a
  refresh link; 「ご注文ありがとうございます」 + order number (first 8 chars), items, total, pickup time when `paid`.
  Clears the cart on load when paid.
- `CartProvider` handles SSR (reads localStorage after mount), ignores corrupt data, drops ids that are no longer on the menu.
- Explicit types, no `any`, server-only modules for secrets, small functions.

## Security requirements
- `SUPABASE_SECRET_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET` are server-only
  (`server-only` import in the modules that read them). Only `NEXT_PUBLIC_PAYPAL_CLIENT_ID` and
  `NEXT_PUBLIC_SITE_URL` reach the browser.
- Never trust client prices/totals; never trust a client-sent order status.
- Stripe webhook rejects bad signatures with 400; PayPal capture re-verifies amount, currency, and ownership.
- Users can only see their own orders (`clerk_user_id` check on the success page).
- RLS enabled on every table; no public policies.

## Visual interpretation
- Reuse site tokens (`--oishii-*`), cream background, white cards, red primary buttons, Noto Sans JP.
- `/menu`: page heading 「お品書き」/「Menu」, category pills (すべて/うどん/天ぷら/セット・定食) like the homepage, responsive
  grid of dish cards (4 cols ≥ 1000px, 3 ≥ 820px, 2 ≥ 480px, 1 below): photo 4:3, name, English name, description, price,
  「カートに入れる」 button; a small 「追加しました」 confirmation on the button for 1.5s.
- `/cart`: two columns ≥ 820px (left: cart lines with photo thumb, name, unit price, − qty +, remove; right: sticky summary
  card with total, pickup time select, phone input, 「カードで支払う（Stripe）」 red button, PayPal buttons below);
  one column on mobile with the summary below the lines. Empty cart state with link to `/menu`.
  Signed out: summary shows 「ご注文にはログインが必要です」 + ログイン button (→ `/sign-in?redirect_url=/cart`).
- Header cart badge shows the live item count on every page that has the header.
- No horizontal scroll at 360px.

## Acceptance criteria
- `/menu` lists active dishes from Supabase; 「カートに入れる」 updates the header badge; the cart survives a reload.
- `/cart` changes quantities/removes lines; total matches Σ price × qty.
- Signed-out users are asked to log in before paying.
- Stripe test card `4242 4242 4242 4242` → redirected to success page → order becomes `paid` in Supabase (via webhook).
- PayPal sandbox buyer → capture → order `paid` in Supabase.
- Tampering with the request body (price, other user's order) has no effect / is rejected.
- Typecheck, lint, build pass.

## Checks to run
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

## Manual test steps (after implementation)
1. In Supabase Dashboard → SQL Editor run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Add to `.env.local`: `SUPABASE_SECRET_KEY`, `STRIPE_SECRET_KEY` (test), `NEXT_PUBLIC_PAYPAL_CLIENT_ID` +
   `PAYPAL_CLIENT_SECRET` (sandbox app), `PAYPAL_API_BASE=https://api-m.sandbox.paypal.com`,
   `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
3. Stripe webhook locally: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` → copy the `whsec_…` into
   `STRIPE_WEBHOOK_SECRET`.
4. Restart `npm run dev`.
5. `/menu` → add dishes → header badge updates → `/cart`.
6. Signed out → login prompt. Sign in → pick pickup time, enter phone.
7. Stripe: pay with `4242 4242 4242 4242`, any future date, any CVC → success page → `orders.status = paid`.
8. PayPal: click PayPal → sandbox buyer account → success page → `orders.status = paid`.
9. Check the `orders` / `order_items` tables in Supabase.
