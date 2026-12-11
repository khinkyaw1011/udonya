# Match the Homepage to the Supplied Reference

## Goal

Refine the existing Oishii homepage at `/` to closely match the attached `Gemini_Generated_Image_c1ng3kc1ng3kc1ng.jpg`. The current page contains the right sections and interactions, but its spacing, menu hierarchy, and component proportions do not yet match the reference. Improve the actual homepage rather than creating a separate mockup or route.

## Skills and documentation read

- No listed feature skill applies to this presentation-only homepage task.
- Read `AGENTS.md`.
- Read the installed Next.js documentation:
  - `node_modules/next/dist/docs/app/getting-started/css.md`
  - `node_modules/next/dist/docs/app/getting-started/images.md`
  - `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`

## Existing code inspected

- `src/app/page.tsx` and `src/app/layout.tsx` — existing homepage route and shared shell.
- `src/app/globals.css` — existing Oishii color, type, spacing, radius, and shadow tokens.
- `src/components/oishii-home-page.tsx` — page sections, menu data, local images, and interactions.
- `src/components/oishii-home-page.module.css` — current desktop and mobile layout and styles.
- `prompts/homepage-visual-reference.md` — previous approved homepage work and image decisions.
- `public/foods/oishii-home/` — current local hero, menu, craft, seasonal, and store photography.
- The current homepage in the browser and the attached full-page reference image.

## Decisions and assumptions

- Treat the newly attached screenshot as the visual source of truth for the homepage composition and hierarchy.
- The screenshot is a visual reference, not a requirement to render the entire page at a fixed 640px canvas size. Match its proportions on desktop and adapt naturally to phone widths.
- The current implementation has the correct general sections but needs a more compact overall rhythm. In particular, the reference places category filters above the featured cards and shows short descriptions in each card; the current page places filters below the cards and visually hides the descriptions.
- Preserve the current local user-supplied dish photos and all existing local hero and lower-page images. Do not replace them with remote image URLs.
- Preserve the existing homepage sections, Japanese copy, navigation destinations, menu data, and interactions unless a small visual adjustment is needed for the reference.
- Reuse existing Oishii design tokens and CSS Modules. Do not add a new design system, dependency, page, or route.
- Keep `/design-system` unchanged.

## Files likely to change

- `src/components/oishii-home-page.tsx` — only if needed to align menu controls, filter order, or card icon treatment with the reference.
- `src/components/oishii-home-page.module.css` — homepage spacing, sizing, section layout, responsive behavior, and visual details.
- `prompts/homepage-reference-match.md` — this approved implementation scope.
- `src/app/globals.css` only if a required shared token is genuinely missing; prefer existing tokens and local CSS.

## Implementation requirements

### Visual interpretation and layout

- Build a warm, calm restaurant homepage with a light cream canvas, dark Japanese typography, restrained tomato-red controls, muted gold review stars, soft borders, and subtle shadows, consistent with the screenshot and existing tokens.
- Match the reference’s compact, centered composition. Reduce excess vertical whitespace and avoid making the hero or menu cards dominate the page more than they do in the reference.
- Keep the header concise: brand at left, centered Japanese links on wide screens, and cart plus reservation action at right. Preserve the existing collapsible mobile navigation.
- Keep the hero as a balanced two-column desktop composition:
  - Left side: eyebrow, prominent three-line Japanese headline, English tagline, two compact calls to action, and review/rating proof.
  - Right side: the existing local udon photograph with the floating offer badge and restrained decorative accents.
  - Align its width, crop, spacing, and height with the reference rather than allowing the photo to feel oversized.
- Give the featured-menu section a centered Japanese heading and English subtitle. Place the compact category chips directly below the heading and above the menu cards.
- Present four featured cards in one evenly spaced desktop row, with carousel arrows outside the row. Each card should have a compact rounded image, a small red badge, a dark circular cart/add control, Japanese and English names, a visible concise description, and a distinct price row.
- Keep descriptions readable and visually limited to a small number of lines so they do not make cards uneven or overly tall. Do not hide the card descriptions on desktop.
- Use a cart icon in the round add control if this can reuse the existing icon helper; preserve the accessible add-to-cart label and count behavior.
- Keep the lower-page sequence and compact presentation from the reference:
  1. Three craft cards in a row.
  2. Two seasonal set cards side by side.
  3. Store image and details in a balanced split card.
  4. Customer reviews in a three-card row on desktop.
  5. Prominent red reservation callout.
  6. Compact multi-column footer.
- Tune spacing, image crops, card padding, border radius, and type scale to match the supplied screenshot without adding decorative elements that are absent from it.

### Typography, spacing, color, and responsiveness

- Prefer current Oishii CSS variables for all existing colors, typography, spacing, radii, and shadows. Add no new global tokens unless necessary.
- Use strong, compact Japanese headings, small secondary English labels, clear body text, and readable prices. Avoid making text so small that it is illegible at normal viewing size.
- At desktop widths around 1280–1440px, preserve the two-column hero, four-card menu row, and three-column craft/review rows. Keep the main content centered with balanced side margins.
- At phone widths around 390px, keep navigation usable, stack the hero without clipping its headline or actions, and preserve horizontal swipe interaction for menu and review cards where already supported.
- Ensure all sections remain readable and usable at intermediate tablet widths; avoid compressing four cards until their text or controls become unusable.
- Prevent page-level horizontal overflow at desktop, tablet, and phone widths.
- Preserve visible keyboard focus, semantic landmarks, descriptive image alt text, touch-friendly controls, and reduced-motion behavior.

### Behavior and boundaries

- Keep the category filter, menu carousel arrows, mobile menu, cart count, header/hero links, and all current anchor targets working.
- Keep the page presentational and local-state only. Do not add APIs, persistence, services, remote requests, or new routes.
- Keep menu data, order, local image paths, and content unchanged unless a narrowly scoped markup adjustment is necessary to match the screenshot.
- Do not alter metadata, authentication, the root layout, unrelated pages, or `/design-system`.

## Security requirements

- Keep all imagery local and do not add remote image hosts, scripts, runtime network requests, credentials, or environment access.
- Do not modify the read-only attached screenshot.
- Preserve unrelated or pre-existing worktree changes.

## Acceptance criteria

- The homepage visibly follows the supplied reference’s compact warm layout, typography hierarchy, proportions, card styling, and lower-page section rhythm.
- The featured-menu heading and category filters appear before the cards, and each card shows its corresponding supplied photo, name, English label, concise description, and price.
- Desktop shows the hero and four featured cards in the intended desktop layout; phone layout remains usable without horizontal page overflow.
- Craft, seasonal, store, reviews, reservation, and footer sections remain present and visually coherent.
- Menu filtering, carousel controls, cart count, mobile navigation, and in-page links continue to work.
- The `/design-system` route and existing local imagery remain unchanged.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse the development server at `http://localhost:3001/`.
2. Open `http://localhost:3001/` at 1440 × 900. Compare the header, hero, menu heading/filter order, four cards and lower-page sections with the supplied reference.
3. Check 1067px and 390px viewport widths. Confirm the hero and cards adapt correctly, text and controls remain readable, and the page has no horizontal overflow.
4. Change menu categories, use the menu carousel, add an item to the cart, open/close mobile navigation, and follow the hero/header links. Confirm all existing behaviors still work.
5. Open `http://localhost:3001/design-system` and confirm it remains unchanged.
