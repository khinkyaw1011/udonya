# Dev-only: tomorrow's time slots after last order (for payment testing)

## Goal
After 21:00 Tokyo time, `/cart` shows 「本日のテイクアウト受付は終了しました」 and payment cannot be tested. In **development
only** (`npm run dev`), when no slot is left today, offer **tomorrow's** slots (11:30–21:00) so Stripe and PayPal can be
tested at any time. Production behaviour (`npm run build` + `npm run start`, Vercel) is unchanged.

## Skills / docs read
- No skill needed. Next.js inlines `process.env.NODE_ENV` in client bundles. It is `"development"` under `next dev` and
  `"production"` for `next build` / `next start`, so the client UI and the server validation agree.

## Existing code inspected
- `src/lib/pickup.ts`: `getPickupSlots(now, leadMinutes)` builds today's slots only. `isValidSlot` re-checks on the server with
  the same function.
- `src/components/cart/checkout-panel.tsx`: shows the 「受付終了」 message when the slot list is empty. Labels say
  「本日」.

## Decisions / assumptions
- Trigger: `process.env.NODE_ENV === "development"` **and** today's slot list is empty → return tomorrow's slots. No new env
  variable, nothing to remember to turn off.
- Tomorrow's slots have no lead-time filter (they are all ≥ 2.5 h away anyway).
- Labels for tomorrow's slots read `明日 11:30`. The field label changes from 「本日」 to 「明日（テスト）」 so it is obvious
  this is test mode.
- The order is saved with tomorrow's real timestamp. The success page already prints the date (`12/12 11:30`).

## Files likely to change
- `src/lib/pickup.ts`: `getPickupSlots` returns tomorrow's slots in dev when today is over. Each slot gains `isTomorrow`.
- `src/components/cart/checkout-panel.tsx`: field label shows 「明日（テスト）」 when the slots are tomorrow's.

## Implementation requirements
1. Keep `getPickupSlots(now, leadMinutes)` as the single source for the client list and the server check.
2. A small `buildSlots(dateString, earliestMs)` helper; today = Tokyo date of `now`, tomorrow = Tokyo date of `now + 24h`.
3. No change in production: with `NODE_ENV !== "development"` the function behaves exactly as today.

## Security requirements
- Dev-only branch. In production, past slots and tomorrow's slots are still rejected by the server.

## Acceptance criteria
- In `npm run dev` after 21:00, pickup and delivery both show tomorrow's slots labelled 明日, and Stripe/PayPal checkout
  succeeds.
- Before 21:00, nothing changes.
- `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.

## Checks to run
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Manual test steps
1. Make sure `npm run dev` is running, then reload `/cart`.
2. The time field reads 「受け取り時間（明日（テスト）・梅田店）」 with `明日 11:30` … `明日 21:00`.
3. Pay with PayPal sandbox → success page shows tomorrow's date and time, and the order is `paid` in Supabase.
4. Switch to デリバリー → same slots, labelled お届け時間（明日（テスト））.
