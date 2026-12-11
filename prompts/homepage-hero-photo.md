# Replace the Homepage Hero Photo

## Goal

Use the user-provided udon-and-tempura photo as the hero image on the homepage while preserving the existing design-system example and the rest of the homepage.

## Skills and documentation read

- No feature-specific skill is needed for this static asset change.
- Read `AGENTS.md`.
- Read `node_modules/next/dist/docs/app/getting-started/images.md` for local image handling with Next.js.

## Existing code inspected

- `src/components/oishii-home-page.tsx` — homepage hero image source and alt text.
- `src/components/oishii-home-page.module.css` — hero image sizing, object-fit, and responsive presentation.
- `src/components/oishii-design-system.tsx` — confirms the existing `/foods/udon-tempura.jpg` asset is also used on the design-system page.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — current local photo source record.
- User attachment `Gemini_Generated_Image_kyz9hikyz9hikyz9.jpg` — 1024 × 768 udon meal image.

## Decisions and assumptions

- Treat the attached image as the requested replacement for the homepage hero only.
- Copy it as a new local asset at `public/foods/oishii-home/hero-udon-tempura.jpg`; do not modify the read-only attachment.
- Keep `public/foods/udon-tempura.jpg` unchanged because the design-system page uses it.
- Retain the current hero layout, card, spacing, colors, and responsive behavior. The existing `object-fit: cover` should crop the image as needed.
- Update the hero alt text to describe the supplied image accurately.
- Record the user-supplied image in the photo-credit file as user-provided, not as an Unsplash image.

## Files likely to change

- `src/components/oishii-home-page.tsx`
- `public/foods/oishii-home/hero-udon-tempura.jpg`
- `public/foods/oishii-home/PHOTO-CREDITS.md`

## Implementation requirements

- Add a local copy of the supplied 1024 × 768 image under the homepage photo directory.
- Point only the homepage hero `<Image>` at the new local file; leave the design-system photo source untouched.
- Keep the existing Next.js `<Image>` layout properties and responsive `sizes` unless visual validation identifies a specific issue.
- Use concise, descriptive Japanese alt text for the pictured udon, shrimp tempura, and toppings.
- Add a source note for the supplied image to `PHOTO-CREDITS.md`.
- Do not alter unrelated homepage imagery, content, styles, or interactions.

## Security requirements

- Keep the supplied image local; do not upload it to an external service.
- Do not add remote image hosts, network requests, dependencies, or scripts.
- Do not modify the original attachment.

## Acceptance criteria

- The homepage hero displays the supplied udon photo on desktop and mobile.
- The hero remains correctly cropped and responsive without horizontal overflow.
- The `/design-system` page continues using its original image and still renders.
- All other homepage content and interactions remain unchanged.
- The photo source note identifies the asset as user-provided.
- Lint, TypeScript, and production build checks pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse the current dev server at `http://localhost:3001/`.
2. Open the homepage and confirm the new udon image appears in the hero.
3. Check desktop and approximately 390px mobile widths; confirm the bowl remains visible, the image is not broken, and the page has no horizontal overflow.
4. Open `/design-system` and confirm its card still uses the original udon image.
5. Confirm the menu filters, carousel controls, cart count, and mobile navigation still work.
