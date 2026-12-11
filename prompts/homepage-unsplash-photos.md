# Replace Homepage Photo Crops with Unsplash Assets

## Goal

Replace the low-resolution homepage card, craft, seasonal-set, and store-interior image crops from the supplied UI screenshot with carefully selected higher-resolution Unsplash photographs. Keep the existing high-resolution udon hero image and the homepage layout/behavior unchanged.

## Skills and documentation read

- No feature-specific skill is required for this static asset update.
- Read the repository's `AGENTS.md` and the installed Next.js App Router image documentation before implementation.
- Review Unsplash's current license and the original photo pages for every selected asset before downloading.

## Existing code inspected

- `src/components/oishii-home-page.tsx` — local image paths for menu cards, craft cards, seasonal sets, and store interior.
- `src/components/oishii-home-page.module.css` — existing image crop, aspect-ratio, and responsive presentation rules.
- `public/foods/oishii-home/` — screenshot-derived low-resolution local image crops to replace.
- `public/foods/udon-tempura.jpg` — existing high-resolution hero photo to keep.
- `prompts/home-page.md` — approved homepage visual and behavior requirements.

## Decisions and assumptions

- Keep all imagery local at runtime; do not use Unsplash URLs in page markup or configure remote image hosts.
- Preserve the existing hero image, layout, Japanese copy, design tokens, interactions, and `/design-system` route.
- Select suitable food-preparation and Japanese noodle/restaurant imagery from Unsplash, prioritizing visible detail and composition over exact matching of every dish.
- Use the fewest suitable photos that maintain variety. Reuse an image for a seasonal card only where it is visually appropriate.
- Keep original Unsplash photo-page URLs, photographer names, and license reference in a small local photo-credit record for future maintenance.
- Do not add dependencies or change business behavior.

## Files likely to change

- `src/components/oishii-home-page.tsx` — update only local image source paths if filenames change.
- `public/foods/oishii-home/` — replace the screenshot-derived card/craft/seasonal/store images with locally saved Unsplash assets.
- A concise photo-credit record alongside the local assets.

## Implementation requirements

- Use the Unsplash website to find and verify photo pages for:
  - Four signature menu cards: udon/noodle dishes, tempura, and related Japanese food.
  - Three craft cards: hand-cut noodles, broth/dashi preparation, and tempura frying.
  - Two seasonal set cards: composed Japanese meal/udon set photography.
  - Store location: warm Japanese restaurant interior.
- Download only photos whose Unsplash pages and license permit this use. Prefer image dimensions that remain sharp in the existing responsive card layouts.
- Save optimized, reasonably sized image files under `public/foods/oishii-home/`, retaining descriptive filenames and useful alt text.
- Update the relevant image paths in the homepage component without changing its layout or text.
- Record each image's Unsplash page URL, photographer attribution, and license URL in the photo-credit record.
- Remove only the obsolete screenshot-derived crop files that are no longer referenced by the homepage.

## Security requirements

- Do not add API keys, accounts, remote runtime requests, external scripts, or dependencies.
- Download only the selected public photo assets; do not upload repository or user data to Unsplash.
- Keep photo assets local and avoid configuring Next.js remote image patterns.

## Acceptance criteria

- Menu, craft, seasonal, and store photos are higher resolution, visually appropriate, and load from local paths.
- The hero image, section order, responsive layout, menu filter/cart behavior, and `/design-system` route are unchanged.
- No runtime network requests to Unsplash are required.
- A local record identifies the Unsplash photo page, photographer, and license for each added photo.
- Lint, TypeScript checks, and production build pass; desktop and mobile layouts remain free of horizontal overflow.

## Checks to run

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Exact manual test steps

1. Run `npm run dev` from the repository root.
2. Open `http://localhost:3000/` and confirm all menu, craft, seasonal, and store photos load without broken-image placeholders.
3. Compare the desktop view with the supplied reference and verify the hero photo remains unchanged.
4. Resize to around 390px wide and confirm images remain sharp enough, correctly cropped, and do not create horizontal page overflow.
5. Test the menu category buttons, menu carousel controls, add-to-cart count, and mobile navigation to confirm they still work.
6. Open `http://localhost:3000/design-system` and confirm the design-system page still renders.
