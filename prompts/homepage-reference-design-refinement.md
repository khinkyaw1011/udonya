# Refine Homepage to Match the Supplied Reference

## Goal

Bring the existing Oishii homepage closer to the newly supplied full-page reference image, particularly the compact circular dish-photo cards and the overall warm, balanced composition.

## Skills and documentation read

- Read `AGENTS.md`.
- No Clerk, Supabase, Oxylabs, or AI SDK skill applies to this presentation-only update.
- Reuse the existing Next.js page, `Image` component, CSS Modules, and Oishii design tokens; do not introduce new framework patterns or dependencies.

## Existing code inspected

- `src/app/page.tsx` and `src/app/layout.tsx` — existing homepage route and shared shell.
- `src/app/globals.css` — existing color, font, spacing, radius, and shadow tokens.
- `src/components/oishii-home-page.tsx` — page sections, current menu photos, image markup, copy, and interactions.
- `src/components/oishii-home-page.module.css` — current header, hero, rectangular menu cards, lower sections, and responsive breakpoints.
- `prompts/homepage-reference-match.md` — previous approved homepage reference scope.
- `prompts/homepage-hero-cutout-and-menu-cards.md` — current approved hero and rectangular card treatment.
- `public/foods/oishii-home/` — current hero and dish assets, including the three latest user-provided menu PNGs.
- The current homepage in the browser and the newly supplied `Gemini_Generated_Image_c1ng3kc1ng3kc1ng.jpg` reference.

## Decisions and assumptions

- Treat the newly supplied full-page screenshot as the visual source of truth for this refinement.
- The rectangular menu-photo treatment from the earlier approved prompt is superseded by the compact circular dish-photo cards shown in this reference.
- Keep the latest supplied Kitsune, Mentaiko, and Beef PNG assignments and all existing local imagery; do not extract or reuse a low-resolution crop from the full-page screenshot.
- Keep the current transparent tray image as the hero image. The screenshot is a visual/layout reference, not a standalone hero photo asset.
- Preserve the current content, section order, navigation destinations, local state, and working interactions.
- Prefer targeted changes to the existing component CSS; change TSX only if required to produce the reference card layout cleanly.
- Keep `/design-system` unchanged.

## Files likely to change

- `src/components/oishii-home-page.module.css` — card geometry, image shape, section proportions, and responsive visual tuning.
- `src/components/oishii-home-page.tsx` — only if the existing card markup needs a small adjustment for the circular photo presentation.
- `prompts/homepage-reference-design-refinement.md` — this approved scope.

## Implementation requirements

### Visual interpretation

- Match the reference’s warm, quiet restaurant mood: cream page surface, dark Japanese text, restrained red actions, muted gold review stars, fine borders, and soft shadows.
- Preserve the compact browser-frame appearance, concise header, brand at left, centered desktop navigation, and cart/reservation actions at right.
- Keep the two-column desktop hero balanced: headline and calls to action on the left; current transparent tray image, floating offer badge, and restrained accents on the right.
- Keep the featured-menu heading centered, with compact category chips directly below and four cards in one evenly spaced desktop row.
- Change the menu-photo presentation from wide rectangular photos to compact circular food images, centered near the top of each card. Preserve the transparent background of the supplied PNGs and show each bowl without clipping its food. Keep the existing photo background visible through transparency.
- Keep the recommendation badge and dark circular cart control visually attached to the photo area, without obscuring the food.
- Keep Japanese dish name, English name, concise description, and price in a compact, aligned lower card area.
- Retain the current lower-page sequence: three craft cards, two seasonal sets, split store card, three customer reviews, red reservation callout, and compact footer. Tune spacing only as needed to match the reference’s vertical rhythm.

### Typography, spacing, colors, and responsiveness

- Reuse current Oishii tokens for color, typography, spacing, radii, and shadows. Avoid adding global tokens or new visual systems.
- Use compact Japanese headings, subtle English subtitles, readable card copy, and clear prices in the same hierarchy as the reference.
- At desktop widths around 1280–1440px, keep the centered page composition, two-column hero, four compact menu cards, three-column craft and review rows, and side-by-side seasonal cards.
- At tablet widths, retain usable card sizing and prevent cramped text or controls.
- At phone widths around 390px, stack the hero without clipping content; keep menu cards circular-photo and horizontally swipeable; retain touch-friendly controls and avoid page-level horizontal overflow.
- Match the screenshot’s proportions as closely as practical at the specified viewport sizes; do not force a fixed screenshot-sized canvas or make text illegibly small.

### Behavior and boundaries

- Preserve category filtering, carousel controls, cart count, mobile navigation, anchor links, and all current card data.
- Keep all imagery local. Do not add API calls, persistence, dependencies, remote image URLs, or routes.
- Do not change menu prices, labels, descriptions, hero source, lower-page content, metadata, root layout, or `/design-system`.
- Preserve accessible labels, focus visibility, semantic landmarks, and reduced-motion behavior.

## Security requirements

- Do not upload or send the supplied screenshot or local dish images to external services.
- Do not access credentials or environment variables.
- Do not modify the read-only attachment or unrelated/pre-existing worktree changes.

## Acceptance criteria

- The homepage is visibly closer to the supplied reference, especially in its circular menu-photo cards, compact card proportions, and warm visual rhythm.
- All four menu cards show correctly assigned local dish photos, with the three latest user-provided PNGs still assigned to Kitsune, Mentaiko, and Beef.
- The hero and all lower sections remain present, balanced, and consistent with the reference.
- Desktop, tablet, and phone layouts remain usable without page-level horizontal overflow.
- Category filters, carousel controls, cart count, mobile navigation, and in-page links continue to work.
- `/design-system` and unrelated page content remain unchanged.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`
- `git diff --check`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse `http://localhost:3001/`.
2. Open the homepage at 1440 × 900. Compare the header, hero proportions, featured-menu cards, section spacing, and lower-page sequence with the supplied reference.
3. Check 1067px and 390px widths. Confirm circular dish photos remain centered and uncropped, the menu row stays swipeable on phone, and there is no horizontal page overflow.
4. Test category filtering, carousel navigation, add-to-cart count, mobile navigation, and the main anchor links.
5. Open `http://localhost:3001/design-system` and confirm it remains unchanged.
