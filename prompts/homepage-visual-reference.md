# Refine the Homepage to Match the Supplied Visual Reference

## Goal

Restyle the existing Oishii homepage at `/` to closely match the attached `Gemini_Generated_Image_dukuw4dukuw4duku.jpg` reference, especially its compact framed header, side-by-side hero, and four featured menu cards. Preserve the existing homepage content below the featured menu and all existing interactions.

## Skills and documentation read

- No feature-specific skill is required for this presentation-only update.
- Read `AGENTS.md` and the existing Oishii homepage prompts.
- Read the installed Next.js App Router documentation:
  - `node_modules/next/dist/docs/app/getting-started/css.md`
  - `node_modules/next/dist/docs/app/getting-started/images.md`
  - `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`

## Existing code inspected

- `src/app/page.tsx` — root route rendering the homepage component.
- `src/app/layout.tsx` — shared HTML shell and metadata.
- `src/app/globals.css` — shared Oishii and interface design tokens.
- `src/components/oishii-home-page.tsx` — homepage structure, image paths, menu data, and local interactions.
- `src/components/oishii-home-page.module.css` — current homepage styling and responsive breakpoints.
- `src/components/oishii-design-system.tsx` and `src/app/design-system/page.tsx` — separate design-system route to preserve.
- `public/foods/oishii-home/` and `PHOTO-CREDITS.md` — existing local hero/menu imagery and photo attribution.
- The four newly supplied dish-photo attachments:
  - `Gemini_Generated_Image.jpeg` — kitsune udon.
  - `Gemini_Generated_Image_dx1f26dx1f26dx1f.jpeg` — tempura udon.
  - `Gemini_Generated_Image_dx1f26dx1f26dx1f (1).jpeg` — kamatama mentaiko udon.
  - `Gemini_Generated_Image_dx1f26dx1f26dx1f (2).jpeg` — beef udon.
- `prompts/home-page.md`, `prompts/homepage-hero-photo.md`, and `prompts/homepage-unsplash-photos.md` — prior homepage scope and asset decisions.
- `package.json` — available lint, build, and development scripts.
- Attached reference `Gemini_Generated_Image_dukuw4dukuw4duku.jpg`.

## Decisions and assumptions

- Treat the attached image as the visual source of truth for the homepage header, hero, and featured menu presentation.
- Keep all existing homepage sections after the featured menu, including craft, seasonal sets, store details, reviews, reservation CTA, and footer.
- Preserve the current local hero image at `/foods/oishii-home/hero-udon-tempura.jpg` and all lower-page imagery.
- Replace only the four featured menu-card image files with the matching user-supplied dish photos. Use unique local filenames and update the menu data so Next.js and browser caches cannot keep serving the previous images from the old URLs.
- Record the four replaced menu-card images as user-provided in `public/foods/oishii-home/PHOTO-CREDITS.md`; remove their obsolete Unsplash attribution rows while preserving credits for all still-used Unsplash photos.
- Reuse existing Oishii colors, typography, spacing, radius, and shadow tokens. Add a token only if the reference requires a value that cannot be expressed with existing tokens.
- Treat the inset rounded border and three small colored dots in the reference as decorative framing, not as a real browser toolbar. Hide purely decorative details from assistive technology.
- Keep the existing menu category filter, carousel controls, add-to-cart count, mobile navigation, and in-page links working.
- Keep the `/design-system` route and its image sources unchanged.
- Do not add dependencies, services, remote image requests, or new routes.

## Files likely to change

- `src/components/oishii-home-page.tsx` — small structural additions for the decorative frame, hero stamp, and featured-card labels if needed.
- `src/components/oishii-home-page.module.css` — homepage visual treatment and responsive layout.
- `public/foods/oishii-home/menu-kitsune-user.jpg`
- `public/foods/oishii-home/menu-tempura-user.jpg`
- `public/foods/oishii-home/menu-kamatama-user.jpg`
- `public/foods/oishii-home/menu-beef-user.jpg`
- `public/foods/oishii-home/PHOTO-CREDITS.md`
- `src/app/globals.css` only if a directly required shared token is missing; prefer to keep changes scoped to the homepage CSS module.

## Implementation requirements

### Visual interpretation and layout

- Create a warm, softly framed page surface with a fine border, rounded outer corners, and subtle shadow. On desktop, include three small decorative dots at the frame's upper-left edge, matching the reference's muted red, yellow, and green.
- Keep the brand at the left of a compact horizontal header; center the Japanese navigation with a clear red active state; keep cart/count and the red reservation action at the right.
- Build a balanced two-column desktop hero:
  - Left: compact red eyebrow, large bold three-line Japanese headline, small red vertical “手打” seal, short English line, red menu CTA, light reservation CTA, and compact review/rating proof.
  - Right: prominent landscape crop of the existing udon-and-tempura hero photo, with the existing 15% offer card floating over its upper-left area and restrained leaf accents.
- Bring the featured menu visually close to the hero, with four image-forward cards visible across the desktop row. Match the reference's rounded white cards, large food crops, small red recommendation labels, dark circular add buttons, concise Japanese/English dish names, and clear price row.
- Use the matching user-provided local photo for each of the four featured dishes: kitsune udon, tempura udon, kamatama mentaiko udon, and beef udon. Give the images unique local filenames, update the menu data to use those paths, and identify each as user-provided in the photo-credit record.
- Retain category filters and carousel controls. Style filters compactly and quietly so they remain usable without overpowering the reference composition. Keep carousel arrows visible at desktop and preserve touch scrolling on narrow screens.
- Keep all subsequent homepage sections and their content intact; make only small styling adjustments if needed to ensure the new frame and visual language remain coherent.

### Typography, spacing, color, and responsiveness

- Reuse the existing warm cream/paper background, charcoal text, tomato-red accents, gold review stars, and Oishii typography tokens.
- Use a generous but compact desktop composition: consistent inner alignment, a hero image that occupies slightly more width than the copy, and a four-card menu row with ample breathing room.
- Match the reference's strong Japanese headline hierarchy, restrained English captions, neat controls, subtle card borders, and soft food-card shadows. Avoid adding unrelated gradients or decorative elements.
- At desktop reference dimensions (approximately 1067 × 765) and at 1440px wide, prioritize the same order, proportions, and above-the-fold visibility as the reference. Exact pixel matching is not expected where the supplied photo or viewport differs.
- At phone widths around 390px, keep the header controls usable, retain accessible collapsible navigation, stack the hero without hiding its headline or calls to action, keep the offer card legible, and allow menu cards to scroll horizontally.
- Ensure the frame adapts to mobile without clipping content or causing horizontal page overflow. Decorative browser dots may be reduced or omitted on the narrowest screens if they compromise usable space.
- Preserve focus-visible states, reduced-motion behavior, semantic landmarks, descriptive image alt text, and touch-friendly controls.

### Behavior and boundaries

- Keep the current menu categories, card ordering/data, cart-count updates, carousel behavior, navigation targets, and all lower-page links functional.
- Do not present the add-to-cart count as a working checkout or reservation system.
- Keep the page as a client-rendered presentation using its existing local state only; do not add API calls, server actions, persistence, or external dependencies.
- Do not change global metadata, language, authentication, `src/app/page.tsx`, or `/design-system` unless implementation proves a directly necessary, narrowly scoped change.

## Security requirements

- Keep images local and do not add new remote hosts, scripts, runtime network requests, credentials, or environment-variable access.
- Copy the supplied dish photos without editing the read-only attachments; do not upload them to an external service.
- Do not change unrelated or pre-existing worktree changes.

## Acceptance criteria

- The homepage header, hero, and featured menu closely follow the supplied reference's framing, composition, colors, hierarchy, and card treatment.
- Existing homepage content below the featured menu remains present and usable.
- The category filter, menu carousel, cart count, mobile navigation, and in-page anchors continue working.
- The layout remains readable and responsive at approximately 1067px, 1440px, and 390px widths, with no horizontal page overflow.
- The four featured cards show the matching user-provided dish images; the hero and lower-page images remain unchanged.
- Local food images load with meaningful alt text, photo credits distinguish user-provided assets from Unsplash assets, and the `/design-system` route remains unchanged.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse the current development server at `http://localhost:3001/`.
2. Open `http://localhost:3001/` at approximately 1067 × 765 and 1440 × 900. Compare the header, framed surface, hero, offer card, review proof, and first four menu cards against the supplied reference. Confirm each featured card shows its corresponding supplied dish photo.
3. Resize to approximately 390px wide. Confirm the page has no horizontal overflow, the headline and CTAs remain legible, the mobile navigation opens and closes, and the menu cards remain usable by touch.
4. Select multiple menu categories, use the desktop carousel arrows or mobile card scrolling, and add an item to cart. Confirm visible states and the cart count update.
5. Follow the header and hero links to their homepage sections.
6. Open `http://localhost:3001/design-system` and confirm it remains unchanged and renders its existing imagery.
