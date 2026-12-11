# Brand logo image swap

## Goal
Replace the hand-drawn SVG bowl mark with the new circular "おいしい うどん" illustrated logo
(`public/foods/oishii-home/Gemini_Generated_Image_dx1f26dx1f26dx1f.jpeg`) everywhere the brand mark appears.

## Skills read
- None of the listed project skills apply (no auth, data, scraping, or AI work). Used existing project patterns
  (`next/image`, CSS modules) only.

## Existing code inspected
- `src/components/oishii-home-page.tsx` — `Brand()` (lines ~175–189): inline 64×64 SVG + text lockup; used in the
  header (`<Brand />` ~233) and footer (`<Brand />` ~479). Already imports `next/image`.
- `src/components/oishii-home-page.module.css` — `.brand`, `.brandMark` (42px; 36px on small screens), `.brandCopy`.
- `src/components/oishii-design-system.tsx` — `Logo()` (lines ~133–150): inline 80×80 SVG + text lockup in the BRAND panel.
- `src/components/oishii-design-system.module.css` — `.brandLockup`, `.brandMark` (clamp 54–76px; 58px small screens).

## Decisions / assumptions
- Source image is 1024×1024 with the circular emblem centred on a cream square background. Crop it once to the
  circle's bounding square (~x/y 190–834) and save a 512×512 asset as `public/foods/oishii-home/brand-logo.jpg`,
  so the rendered mark is the emblem itself, not a small emblem inside a cream square.
- Render with `border-radius: 50%` so any leftover corner background disappears against the header/footer.
- The emblem already contains "おいしい うどん" text, but it is unreadable at header size, so keep the existing
  text lockup (おいしい うどん屋 / Oishii Udon-ya) beside it.
- Slightly enlarge the header mark (42px → 52px desktop, 36px → 44px mobile) so the illustration reads; design-system
  sizes stay as they are.
- Leave the original Gemini files in place; do not change the favicon (not requested).

## Files likely to change
- `public/foods/oishii-home/brand-logo.jpg` (new, cropped)
- `src/components/oishii-home-page.tsx`
- `src/components/oishii-home-page.module.css`
- `src/components/oishii-design-system.tsx`
- `src/components/oishii-design-system.module.css`

## Implementation requirements
- `Brand()`: replace `<svg>` with `<Image src="/foods/oishii-home/brand-logo.jpg" alt="" width={104} height={104}
  className={styles.brandMark} priority />` (decorative; the link already has an aria-label).
- `Logo()`: replace `<svg>` with `next/image` using `alt="おいしい うどん屋 ロゴ"`, width/height 152, `className={styles.brandMark}`.
- CSS `.brandMark` in both modules: add `height` matching width (`aspect-ratio: 1`), `border-radius: 50%`,
  `object-fit: cover`.
- No other layout, color, or copy changes.

## Visual interpretation
- Layout: unchanged lockup — circular emblem on the left, two-line name on the right, vertically centred.
- Typography / spacing / colors: unchanged; existing `gap: var(--oishii-space-2)` remains.
- Responsiveness: emblem 52px desktop, 44px at the existing mobile breakpoint; header must not wrap or overflow at 360px.
- Pixel expectations: emblem is a crisp circle (no cream square corners visible), no distortion, no blur on 2× screens
  (intrinsic image is 2× the display size).

## Security requirements
- Static public asset only; no new env vars, no client-exposed secrets.

## Acceptance criteria
- Header, footer, and design-system BRAND panel show the new circular logo instead of the SVG bowl.
- No square background visible around the emblem.
- Header layout at 360px, 768px, 1280px is unchanged apart from the mark.

## Checks to run
- `npm run typecheck`
- `npm run lint`

## Manual test steps
1. `npm run dev`
2. Open http://localhost:3000 — confirm the new logo in the header and footer.
3. Shrink the window to ~360px — confirm the header still fits on one row.
4. Open http://localhost:3000/design-system — confirm the BRAND panel shows the new logo.
