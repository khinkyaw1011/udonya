# Clerk login / register forms

## Goal
Give visitors a working ログイン (sign in) and 新規登録 (sign up) flow on the おいしい うどん屋 site using the
existing Clerk integration and the Dashboard-selected application `app_3NGSteVgBRT5mWdcb7vq0S924vN`:
- `/sign-in` and `/sign-up` pages with Clerk's prebuilt forms, styled to the site.
- ログイン / 新規登録 buttons in the homepage header when signed out; the user avatar menu (`<UserButton />`) when signed in.

## Skills read
- Clerk plugin skill `clerk-nextjs-patterns` (the repo has no `.agents/skills/clerk` folder).
- Pasted Clerk setup guide ("Existing Clerk projects" branch).

## Existing code inspected
- `package.json`: `@clerk/nextjs` ^7.12.4 (current SDK, uses `<Show>`), `next` 16.5.1.
- `src/app/layout.tsx`: renders `<ClerkProvider>` inside `<body>` only when both Clerk keys are set.
- `src/proxy.ts`: bare `clerkMiddleware()` when keys are set, otherwise passthrough. Matcher already covers pages and `/api`.
- `src/components/auth-actions.tsx`: `<Show>` + `SignInButton`/`SignUpButton` (modal) + `UserButton`, global `.button` classes; only used by the unused `design-system-page.tsx`.
- `src/components/oishii-home-page.tsx` (client component): header `headerActions` = cart link, `お席のご予約` button, mobile menu button.
- `next.config.ts`: no `cacheComponents`.

## Decisions / assumptions
- **No `clerk init`.** The project already uses Clerk; running init could create another app and replace keys.
- **Keys:** I will not open `.env.local`. I check the setup with `npx -y clerk@latest doctor`. If keys are missing or belong to
  another app, you run `npx -y clerk@latest auth login` in your own terminal, then I run
  `npx -y clerk@latest link --app app_3NGSteVgBRT5mWdcb7vq0S924vN` and `npx -y clerk@latest env pull`.
  I will not replace working keys without asking you.
- **Routes:** sign-in/sign-up URLs are passed as `signInUrl="/sign-in"` / `signUpUrl="/sign-up"` props on `<ClerkProvider>`,
  so `.env.local` does not need editing.
- **Language:** add `@clerk/localizations` and pass `jaJP` so the forms are in Japanese, matching the site.
- **Look:** Clerk `appearance.variables` use the site tokens: primary `#ba2620`, text `#1a1a1a`, background white card on
  cream `#fbf9f5` page, radius matching the site buttons. No custom form fields — Clerk's prebuilt `<SignIn />` / `<SignUp />`.
- Sign-up/sign-in methods (email, Google, etc.) are set in the Clerk Dashboard, not in code.
- If Clerk keys are missing at runtime, `/sign-in` and `/sign-up` show a short "ログイン機能は準備中です" notice instead of crashing,
  and the header buttons are hidden (same guard style as `layout.tsx`).

## Files likely to change
- `package.json` / `package-lock.json` — add `@clerk/localizations`.
- `src/app/layout.tsx` — `signInUrl`, `signUpUrl`, `localization={jaJP}`, `appearance` on `ClerkProvider`; `lang="ja"`.
- `src/app/sign-in/[[...sign-in]]/page.tsx` (new)
- `src/app/sign-up/[[...sign-up]]/page.tsx` (new)
- `src/components/auth-page-shell.tsx` (new) — shared centered layout: brand link back to `/`, title, Clerk form slot.
- `src/style/auth-page.module.css` (new)
- `src/components/oishii-home-page.tsx` — header auth controls.
- `src/style/oishii-home-page.module.css` — styles for the header auth buttons (desktop + mobile).

## Implementation requirements
- Catch-all pages render `<SignIn />` / `<SignUp />` wrapped in `<Suspense>` (they read the URL).
- Header (client component, so no Suspense needed):
  - `<Show when="signed-out">`: `ログイン` text link → `/sign-in`, `新規登録` outlined button → `/sign-up`.
  - `<Show when="signed-in">`: `<UserButton />`.
  - Render these only when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set.
  - Order: cart · ログイン · 新規登録 · お席のご予約 · mobile menu. On mobile (existing small-screen breakpoint) hide the ログイン text
    link, keep 新規登録 compact so the header stays on one row at 360px.
- Nav link `お問い合わせ` (currently `href="#footer"`): when signed out it goes to `/sign-in` (the login form); when signed
  in it keeps going to `#footer` (contact details), since a signed-in user would only be bounced back from `/sign-in`.
  If Clerk keys are missing it keeps `#footer`. Applies to both the desktop nav and the mobile menu (same element).
- Keep `clerkMiddleware()` bare; no `createRouteMatcher`. No route protection is added (nothing on the site needs login yet).
- Leave `auth-actions.tsx` untouched.

## Visual interpretation
- Auth pages: cream full-height background, centered column (max ~440px): brand lockup (red bowl + おいしい うどん屋) linking
  home, heading `ログイン` / `新規登録` with small English subtitle in the site serif, then the Clerk card.
- Typography/colors/spacing: reuse `--oishii-*` tokens from `src/style/globals.css`; 24px vertical gaps; card shadow soft.
- Header buttons: `ログイン` uses the nav link style; `新規登録` is a pill with red border and red text, white fill, same height as
  `お席のご予約`.
- Responsive: auth pages 16px side padding on mobile; no horizontal scroll at 360px.

## Security requirements
- `CLERK_SECRET_KEY` stays server-only; only the publishable key is read in client code.
- Never print or read `.env.local`; keys are written only by the Clerk CLI.

## Acceptance criteria
- `/sign-in` and `/sign-up` show Japanese Clerk forms in the site style and complete sign-in / sign-up.
- Signed out: clicking お問い合わせ opens `/sign-in`. Signed in: it scrolls to the footer.
- Signed out: header shows ログイン and 新規登録. Signed in: header shows the avatar menu; サインアウト works.
- Header fits on one row at 360px, 768px, 1280px.
- With Clerk keys removed, the site still builds and the homepage works.

## Checks to run
- `npx -y clerk@latest doctor`
- `npx tsc --noEmit` (no `typecheck` script exists)
- `npm run lint`
- `npm run build`

## Manual test steps
1. `npm run dev`
2. Open http://localhost:3000 — header shows ログイン and 新規登録.
3. Click 新規登録 → `/sign-up`, register with an email (dev verification code from the email, or `424242` for `+clerk_test` emails).
4. After sign-up you return to `/` and the avatar appears in the header; open it and sign out.
5. Click ログイン → `/sign-in`, sign in with the same account.
6. Resize to ~360px — header still fits on one row.
7. Signed out, click お問い合わせ (desktop nav and mobile menu) → login form. Signed in, click it → page scrolls to the footer.
