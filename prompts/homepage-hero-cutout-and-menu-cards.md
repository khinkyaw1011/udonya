# Use the New Hero Cutout and Redesign Menu Cards

## Goal

Use the latest supplied transparent tray-and-tempura-udon image as the homepage hero image and redesign the homepage menu cards. The user selected the hero for the image and asked for the menu cards to change. The latest image is a 1024 × 768 PNG with a transparent background; it supersedes the earlier bowl-only cutout.

## Skills and documentation read

- No listed feature skill applies to this presentation-only homepage update.
- Read `AGENTS.md`.
- Read the installed Next.js image documentation at `node_modules/next/dist/docs/app/getting-started/images.md`.
- Read `node_modules/next/dist/docs/app/api-reference/components/image.md` for current preload and loading guidance; Next.js 16 deprecates the `priority` prop.

## Existing code inspected

- `src/components/oishii-home-page.tsx` — hero image source, menu card markup, local menu data, and existing interactions.
- `src/components/oishii-home-page.module.css` — hero and card styles, including responsive breakpoints.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — current local-image credits.
- `prompts/homepage-reference-match.md` — previously approved reference styling and current page scope.
- `AGENTS.md` and the installed Next.js image documentation.
- The new user attachment `Gemini_Generated_Image.png`, verified as a 768 × 768 transparent PNG.
- The later attachment `Gemini_Generated_Image (4).png`, verified as a 1024 × 768 PNG with transparency; this is the final hero asset.

## Decisions and assumptions

- The latest transparent PNG replaces only the homepage hero image. It supersedes the previously copied bowl-only cutout, which should not remain as an unused duplicate. Neither cutout is used as a menu-card photo; the four existing user-supplied menu images remain assigned to their current dishes.
- The prior menu-card treatment was rejected. Since no alternate detailed style was provided, propose a clearly distinct, photo-led rectangular card: dish image across the top, concise information below, with the existing red badge and dark circular add-to-cart control overlaid on the image.
- Keep the page's warm Oishii colors, existing content, and current design tokens.
- Preserve the previous hero image file on disk unless another active reference is discovered; update photo credits to identify the new tray hero asset as user-provided.
- This prompt supersedes the earlier hero-image-preservation decision for this specific change.

## Files likely to change

- `src/components/oishii-home-page.tsx` — point the hero to the new local PNG; preserve menu data and accessible interactions.
- `src/components/oishii-home-page.module.css` — render the hero cutout without cropping or hiding transparency; redesign featured menu-card geometry and responsive styling.
- `public/foods/oishii-home/hero-udon-tray.png` — copied unchanged from the latest supplied attachment.
- `public/foods/oishii-home/hero-udon-cutout.png` — remove the earlier superseded copy created during this task.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — record the new user-provided hero image.
- `prompts/homepage-hero-cutout-and-menu-cards.md` — this approved scope.

## Implementation requirements

### Hero image

- Copy the latest read-only attachment unchanged to `public/foods/oishii-home/hero-udon-tray.png`; do not edit either attachment.
- Update the hero image to use `hero-udon-tray.png`.
- Preserve the transparent background so the existing warm cream page background shows through. Do not add a black, white, or other opaque rectangle behind the PNG.
- Display the complete bowl using contained sizing rather than the previous landscape crop. Remove the image border radius that would make the transparent cutout look like a clipped rectangular photo.
- Use the current Next.js image preload API for the above-the-fold hero, not the deprecated `priority` prop.
- Keep the dish prominent in the right side of the desktop hero, with a restrained shadow if it improves separation. Do not cover the main bowl with the offer badge or decorative leaves.
- On mobile, keep the full bowl visible, maintain its aspect ratio, and prevent it from causing horizontal overflow.

### Menu card visual design

- Replace the circular menu-photo treatment with a clearly rectangular, image-led card.
- Use a wide dish photo across the top portion of each card, with consistent crop/aspect ratio and rounded upper corners.
- Keep the small red recommendation badge and dark circular add-to-cart button visually anchored over the photo without covering the food unnecessarily.
- Arrange Japanese name, English name, concise description, and price in a clean lower content area. Keep prices aligned across cards and descriptions to a readable maximum of two lines.
- Preserve the existing four user-supplied dish images, menu ordering, prices, categories, and copy.
- Keep four cards across at desktop widths. At narrow widths, preserve the current horizontal swipe interaction and touch-friendly card sizing.
- Match the homepage's warm cream background, white card surfaces, soft border/shadow, and existing red and charcoal tokens. Avoid unrelated decoration or a new design system.

### Behavior, accessibility, and boundaries

- Keep menu category filtering, carousel controls, add-to-cart count, mobile navigation, and existing links working.
- Keep the existing accessible button labels and meaningful image alt text.
- Use local assets only; do not add dependencies, remote image requests, API calls, persistence, or routes.
- Do not change unrelated homepage sections, page metadata, root layout, or `/design-system`.

## Security requirements

- Do not upload the supplied image or send it to external services.
- Do not expose credentials, secrets, or environment variables.
- Do not modify the read-only attachment or unrelated/pre-existing worktree changes.

## Acceptance criteria

- The hero displays the full supplied tray-and-bowl cutout against the warm page background, with no opaque black/white box and no unintended crop.
- The new hero remains visually balanced with the headline and calls to action on desktop and mobile.
- Featured menu cards use rectangular top photos and a clear information area below, visibly distinct from the previous circular-photo layout.
- Menu images, badges, descriptions, prices, filters, cart interactions, carousel, and responsive scrolling continue to work.
- The page has no horizontal overflow at desktop or phone widths, and `/design-system` remains unchanged.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse `http://localhost:3001/`.
2. Open the homepage at 1440 × 900. Confirm the new hero image shows the entire bowl with transparency revealing the cream background.
3. Inspect the menu row at 1440px. Confirm each card has a rectangular photo, readable details, badge, add button, and aligned price.
4. Check 1067px and 390px widths. Confirm the hero cutout remains fully visible, menu cards remain usable, and there is no horizontal page overflow.
5. Test category filters, carousel navigation, add-to-cart count, and mobile navigation.
6. Open `http://localhost:3001/design-system` and confirm it is unchanged.
