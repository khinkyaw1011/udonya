# Match Menu Cards to the Floating-Photo Reference

## Goal

Restyle only the homepage menu cards and their carousel controls to match the newly supplied screenshot `スクリーンショット 2026-12-09 005840.png`.

## Skills and documentation read

- Read `AGENTS.md`.
- No Clerk, Supabase, Oxylabs, or AI SDK skill applies to this presentational component update.
- Reuse the existing Next.js `Image` component, CSS Modules, and Oishii design tokens. No new framework pattern or dependency is needed.

## Existing code inspected

- `src/components/oishii-home-page.tsx` — menu item data, current recommendation badges, image markup, cart control, and carousel controls.
- `src/components/oishii-home-page.module.css` — current card, photo, copy, cart-button, carousel-arrow, and mobile styles.
- `prompts/homepage-reference-design-refinement.md` — the previous approved circular-photo treatment.
- `public/foods/oishii-home/` — current local menu images, including the latest user-provided transparent PNGs.
- The current homepage browser page and the supplied card reference.

## Decisions and assumptions

- The new card screenshot supersedes the prior circular-photo-inset treatment. Match its floating food image and tall card-panel composition.
- Apply this reference only to the homepage menu cards and their adjacent carousel arrows; do not redesign the hero or lower homepage sections.
- Keep the latest Kitsune, Mentaiko, and Beef image assignments. Use the newly supplied transparent `Gemini_Generated_Image (5).png` for the Tempura Udon card, replacing its older photo reference.
- Copy the new Tempura image to a distinct local filename to avoid stale browser caches; retain the superseded source file without deleting it.
- The card screenshot does not show red recommendation pills. Remove their visual display while retaining the existing card order, text, prices, filtering, and cart behavior.
- Preserve the existing Oishii cream, white, charcoal, and restrained red palette rather than copying the unrelated food-brand text or content in the example.

## Files likely to change

- `src/components/oishii-home-page.module.css` — floating image placement, tall card proportions, copy alignment, add-to-cart control, and carousel arrow styling.
- `src/components/oishii-home-page.tsx` — remove the recommendation-pill markup and any now-unneeded badge fields; update the Tempura image path and preserve all other card data and behavior.
- `public/foods/oishii-home/menu-tempura-refresh.png` — unchanged copy of the newly supplied transparent Tempura Udon cutout.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — credit the new Tempura Udon image while retaining accurate credits for stored prior images.
- `prompts/homepage-menu-card-floating-reference.md` — this approved scope.

## Implementation requirements

### Card design and composition

- Keep four menu cards in a desktop row and the current swipeable menu row on phones.
- Use a tall, softly rounded white card panel with a thin warm-neutral border and subtle shadow.
- Center each dish image above the card copy. Let the image overlap the card’s top edge, as in the screenshot, with enough top padding in the copy area to prevent overlap with names or prices.
- Use the transparent PNGs as complete dish cutouts; preserve their transparency and avoid cropping bowls or toppings, including the new Tempura Udon image.
- Add a restrained shadow to separate floating food imagery from the cream page surface. Do not introduce opaque backplates behind transparent images.
- Position the dark circular cart control over the upper-right area of each floating image. Keep the existing accessible `aria-label` and cart-count behavior.
- Omit the red recommendation badge from the card face, matching the reference.
- Center the Japanese dish name and English subtitle. Keep the description compact and readable. Place the price clearly near the bottom of the card, with consistent alignment across the row.
- Style the previous carousel control as a subdued charcoal circle and the next control as the existing Oishii red circle, positioned outside the card row.
- Maintain the current warm Oishii visual language, including page background, typography, and existing tokens; do not copy the reference brand’s labels or content.

### Typography, spacing, colors, and responsiveness

- Reuse existing color, font, spacing, radius, and shadow tokens.
- Match the reference’s compact image-to-copy spacing and taller card silhouette without reducing text to an unreadable size.
- At desktop widths around 1280–1440px, show four evenly spaced cards with full dish images and arrows at the row edges.
- At tablet widths, keep card contents and buttons usable.
- At phone widths around 390px, preserve horizontal swipe and snap behavior; keep the floating images within each card’s bounds and prevent page-level horizontal overflow.
- Preserve focus visibility, semantic buttons, accessible labels, and reduced-motion behavior.

## Behavior and boundaries

- Keep category filtering, carousel navigation, cart count, and mobile navigation working.
- Keep current dish names, descriptions, prices, image assignments, menu order, and all non-card homepage content unchanged.
- The only image assignment change is replacing the Tempura Udon card image with the newly supplied local PNG.
- Do not add routes, APIs, persistence, dependencies, remote images, or global tokens.
- Do not alter the hero, lower sections, metadata, root layout, or `/design-system`.

## Security requirements

- Do not upload or send the supplied screenshot or local dish imagery to external services.
- Do not read credentials or environment variables.
- Do not modify the read-only screenshot or unrelated/pre-existing worktree changes.

## Acceptance criteria

- Menu cards visibly match the reference’s tall rounded panel, floating dish image, and dark circular cart control.
- The transparent user-provided Kitsune, Mentaiko, Beef, and new Tempura images show fully without an opaque backdrop or clipped toppings.
- The Tempura Udon card loads the new local PNG; the previous image file remains untouched.
- Recommendation pills no longer appear on the menu cards; card copy and prices remain clear and aligned.
- The left carousel arrow is subdued charcoal and the right arrow uses the Oishii red accent.
- Desktop shows four cards; phone retains swipeable cards without horizontal page overflow.
- Existing filtering, carousel, cart, and mobile navigation behavior remains functional.
- The hero, other homepage sections, and `/design-system` remain unchanged.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`
- `git diff --check`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse `http://localhost:3001/`.
2. Open the homepage at 1440 × 900. Compare card height, floating dish images, cart controls, text alignment, price placement, and carousel arrows with the supplied screenshot.
3. Check 1067px and 390px widths. Confirm all dish imagery remains visible, phone cards remain swipeable, and there is no horizontal page overflow.
4. Test category filters, previous/next carousel controls, and add-to-cart buttons.
5. Open `http://localhost:3001/design-system` and confirm it is unchanged.
