# Order emails (Resend): customer confirmation + shop alert

## Goal
When an order is **paid** (Stripe or PayPal), send two emails through **Resend**:
1. **Customer confirmation** to the customer's Clerk email: order number, items, subtotal / delivery fee / total, pickup or
   delivery time, delivery address, store phone.
2. **Shop alert** to the shop's address: the same plus customer name, phone and email, and for delivery the address and
   distance, so staff notice new orders (especially deliveries) without watching Supabase.

## Decisions confirmed with you
- Recipients: **customer + shop**.
- Provider: **Resend**.
- **No domain yet.** Emails are sent from Resend's test sender `onboarding@resend.dev`. While no domain is verified, Resend
  only delivers to **the email address of your own Resend account**. Real customers' emails are rejected until a domain is
  added. For testing, place orders with a Clerk account that uses the same email as your Resend account, and use that
  same address as the shop address. Adding a domain later is a config change only (`ORDER_EMAIL_FROM`), with no code
  change.

## Skills / docs read
- Resend docs (send-with-nodejs, send-email API, idempotency keys, testing addresses): package `resend`,
  `new Resend(apiKey)`, `resend.emails.send({ from, to, subject, html, text, replyTo, tags }, { idempotencyKey })` returns
  `{ data, error }` and only throws on network failure. Idempotency keys are kept 24 h. Test recipients:
  `delivered@resend.dev`. Rate limit: 10 req/s.
- Next.js `after()` docs (`node_modules/next/dist/docs/app/api-reference/functions/after.md`): `after` is best-effort and the
  docs say not to use it for emails. **So emails are sent inline (awaited) before the route responds.**

## Existing code inspected
- `src/lib/orders.ts`: `markOrderPaid(orderId)` updates `pending → paid` idempotently (`.eq("status", "pending")`) but does
  not report whether it changed anything. `getOrderForUser` loads an order with items (ownership-checked).
- `src/app/api/webhooks/stripe/route.ts`: calls `markOrderPaid` on `checkout.session.completed` /
  `async_payment_succeeded`. A 500 makes Stripe retry.
- `src/app/api/checkout/paypal/capture/route.ts`: calls `markOrderPaid` after verifying the capture.
- `orders` columns: `customer_name`, `customer_email` (from Clerk, may be null), `customer_phone`, `pickup_at`,
  `fulfillment`, `delivery_*`, `total_yen`. `order_items` has `name`, `unit_price_yen`, `quantity`.
- `src/lib/pickup.ts` `formatPickupTime`, `src/lib/menu-types.ts` `formatYen`. Store phone `06-1234-5678` appears in
  `checkout-panel.tsx`.
- `.env.example`: canonical env list.

## Other decisions / assumptions
- **Trigger = the `pending → paid` transition only.** `markOrderPaid` returns `true` only when it actually updated a row
  (`.select("id")` on the update). Emails are sent only then, so Stripe webhook retries, the PayPal capture being called
  twice, or a page refresh never send duplicates. As a second guard, each send uses a Resend idempotency key
  `order-paid-customer/<orderId>` and `order-paid-shop/<orderId>`.
- **Email failure never breaks payment.** Errors are caught and logged (`[email] …`). The webhook still returns 200 and the
  PayPal capture still succeeds. There is no automatic resend (no job queue: out of scope). The failure is visible in the
  server log.
- **Missing config = emails skipped**: if `RESEND_API_KEY` is not set, log one warning and skip, so local dev without
  Resend keeps working. If `SHOP_ORDER_EMAIL` is not set, skip only the shop alert. If the customer has no email, skip only
  the confirmation.
- Both emails are sent in parallel with a 10 s timeout so the checkout response is not held up long.
- **Content**: Japanese, simple inline-styled HTML (works in Gmail/Outlook/iPhone) plus a plain-text version. All customer
  data (name, address, building/room) is HTML-escaped. No images, no tracking.
- Customer email `replyTo` = `SHOP_ORDER_EMAIL`, so a customer's reply goes to the shop.
- Subjects:
  - Customer: `【おいしい うどん屋】ご注文ありがとうございます（注文番号 ABCD1234）`
  - Shop: `【新規注文・デリバリー】ABCD1234 ¥2,380 12/12 11:30` (or `【新規注文・受け取り】…`)
- **Out of scope**: cancellation/refund emails, "order ready" emails, React Email templates, a domain setup itself, a
  retry queue.

## Files likely to change
- `package.json`: add `resend`.
- `src/lib/email/resend.ts` (new, server-only): lazy Resend client + `sendEmail({ to, subject, html, text, replyTo,
  idempotencyKey })` → `{ ok } | { ok: false, error }`. Never throws.
- `src/lib/email/order-emails.ts` (new, server-only): `buildCustomerEmail(order)`, `buildShopEmail(order)` (pure: return
  `{ subject, html, text }`) and `sendOrderPaidEmails(orderId)` (loads the order, sends both, logs the result).
- `src/lib/orders.ts`: `markOrderPaid` returns `Promise<boolean>`. New `getOrderForEmail(orderId)` with customer fields,
  delivery fields, distance and items (server-only, no ownership check: only called after payment).
- `src/app/api/webhooks/stripe/route.ts`, `src/app/api/checkout/paypal/capture/route.ts`: `if (await markOrderPaid(id))
  await sendOrderPaidEmails(id)`.
- `.env.example`: new section.

## Environment variables (server only)
```
# --- Email (Resend) ---
# Server only. Resend Dashboard → API Keys.
RESEND_API_KEY=
# Sender. Until a domain is verified in Resend, keep the test sender (delivers only to your Resend account's email).
ORDER_EMAIL_FROM=おいしい うどん屋 <onboarding@resend.dev>
# Where new-order alerts go (the shop). While testing without a domain: your Resend account's email.
SHOP_ORDER_EMAIL=
```

## Implementation requirements
1. `markOrderPaid`: `update(...).eq("id").eq("status","pending").select("id")`, returning `data.length > 0`. Callers that
   ignore the result keep working.
2. `sendOrderPaidEmails` must not throw. It logs `[email] order ABCD1234: customer sent / shop sent` or the Resend error
   message. It never logs full addresses: email addresses are masked (`k***@gmail.com`).
3. Email body (customer), top to bottom: greeting with name → 注文番号 → 受け取り/お届け time (`formatPickupTime`) → for
   delivery: お届け先 address + building/room → items table (name × qty, line total) → 小計 / 配達料 (delivery only) /
   合計（税込） → payment method → store info (おいしい うどん屋 本店・阪急梅田駅より徒歩5分・06-1234-5678) → cancellation
   note (電話で).
4. Shop email: a header line `デリバリー` / `店舗受け取り` in bold, the time, customer name / phone / email, for delivery the
   address + building/room + distance (`formatKm`), the items, the totals, and the order id in full (to search in Supabase).
5. Plain-text versions carry the same information.
6. Route handlers stay thin: only the `if (await markOrderPaid(...)) await sendOrderPaidEmails(...)` line is added.

## Security requirements
- `RESEND_API_KEY` is server-only (never `NEXT_PUBLIC_`). Email modules import `server-only`.
- HTML-escape every value that comes from the customer or the database.
- Emails are sent only from server routes after payment is verified (Stripe signature / PayPal capture check). The browser
  cannot trigger an email.
- Logs mask email addresses and do not include delivery addresses.

## Acceptance criteria
- Paying with PayPal sandbox (or Stripe with the webhook running) sends exactly one customer email and one shop email per
  order, even if the capture or the webhook runs twice.
- A delivery order's emails show the address, 配達料 ¥300 and the delivery time. A pickup order's emails show 梅田店 and
  the pickup time.
- With `RESEND_API_KEY` unset, payment still succeeds and the log shows `[email] RESEND_API_KEY not set — skipping`.
- If Resend rejects a send (e.g. a customer address that isn't your own while no domain is verified), payment still
  succeeds and the log shows the Resend error.
- `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.

## Checks to run
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Changes made during implementation
- Added `STORE_PHONE` to `src/lib/store.ts` so the email footer and the store info share one constant.
- Verified live: the configured `RESEND_API_KEY` sent a test email to `delivered@resend.dev` successfully.
- Stripe emails need the Stripe webhook (`STRIPE_WEBHOOK_SECRET` + `stripe listen`). Without it, Stripe orders stay
  pending and no email is sent. PayPal emails work without extra setup.

## Manual test steps (after implementation)
1. Create a free account at resend.com → **API Keys → Create API Key** (Sending access) → copy `re_…`.
2. Add to `.env.local`: `RESEND_API_KEY=re_…`, `ORDER_EMAIL_FROM=おいしい うどん屋 <onboarding@resend.dev>`,
   `SHOP_ORDER_EMAIL=<the email you signed up to Resend with>`. Restart `npm run dev`.
3. Sign in to the shop with a Clerk account that uses **the same email as your Resend account**.
4. Place a delivery order and pay with PayPal sandbox → within a few seconds two emails arrive at that inbox (customer
   confirmation + shop alert). The terminal shows `[email] order XXXXXXXX: customer sent, shop sent`.
5. Resend Dashboard → **Emails** lists both sends as Delivered.
6. Place a pickup order → the emails show 店舗受け取り / 梅田店.
7. Refresh the success page → no extra emails.
8. Later, for real customers: Resend → **Domains → Add Domain**, add the DNS records it shows, then set
   `ORDER_EMAIL_FROM=おいしい うどん屋 <order@your-domain>`.
