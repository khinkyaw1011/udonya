# Refresh Three Homepage Menu Photos

## Goal

Replace the homepage photos for Kitsune Udon, Kamatama Mentaiko, and Special Beef Udon with the three latest user-provided transparent PNGs.

## Skills and documentation read

- Read `AGENTS.md`.
- No Clerk, Supabase, Oxylabs, or AI SDK skill applies to this local homepage asset update.
- Reuse the existing Next.js `Image` component and local asset conventions; no image API or routing behavior changes are planned.

## Existing code inspected

- `src/components/oishii-home-page.tsx` — menu item names, labels, and image paths.
- `src/components/oishii-home-page.module.css` — existing rectangular menu-photo frame, image crop, background, and responsive card layout.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — current local photo credits.
- `prompts/homepage-hero-cutout-and-menu-cards.md` — approved card layout and prior local image conventions.
- The current homepage browser page at `http://localhost:3001/`.
- The three read-only image attachments supplied with this request.

## Decisions and assumptions

- Map `Gemini_Generated_Image (1).png` (kitsune tofu udon) to **Kitsune Udon**.
- Map `Gemini_Generated_Image (2).png` (egg and mentaiko udon) to **Kamatama Mentaiko**.
- Map `Gemini_Generated_Image (3).png` (beef udon) to **Special Beef Udon**.
- Leave Tempura Udon and all seasonal, craft, store, hero, and design-system imagery unchanged.
- Preserve the existing card layout and styles. Use new, distinct local filenames so cached copies of the old photos are not reused.
- The supplied attachments are read-only; copy them unchanged into the project's public image folder.

## Files likely to change

- `src/components/oishii-home-page.tsx` — update only the three matching menu item image paths.
- `public/foods/oishii-home/menu-kitsune-refresh.png` — unchanged copy of attachment `(1)`.
- `public/foods/oishii-home/menu-kamatama-refresh.png` — unchanged copy of attachment `(2)`.
- `public/foods/oishii-home/menu-beef-refresh.png` — unchanged copy of attachment `(3)`.
- `public/foods/oishii-home/PHOTO-CREDITS.md` — record the three new user-provided assets and their dish assignments.
- `prompts/homepage-menu-photo-refresh.md` — this approved implementation scope.

## Implementation requirements

- Copy each attachment byte-for-byte into its designated project asset path; do not edit, recompress, or otherwise transform the supplied files.
- Update only the image paths for Kitsune Udon, Kamatama Mentaiko, and Special Beef Udon.
- Preserve the transparent image backgrounds so the existing menu-photo background shows through.
- Keep the current menu card dimensions, rectangular image aspect ratio, crop behavior, text, prices, badges, ordering, and responsive behavior.
- Do not change the Tempura Udon photo, other page sections, CSS, interactions, or design-system page unless a strictly necessary display fix is discovered and approved.
- Ensure all three new paths resolve locally and update the photo credits accurately.

## Visual interpretation

- Use the supplied bowl cutouts as the dish photography within the existing wide rectangular menu-photo areas.
- Maintain the current warm neutral photo backdrop, white cards, rounded upper photo corners, and existing typography, spacing, badges, and price alignment.
- Keep the cards pixel-consistent with the current homepage at desktop widths. At phone widths, preserve the current swipeable card sizing and prevent horizontal page overflow.
- Do not add a new photo frame, overlay, or decoration; the dish itself should remain the visual focus.

## Security requirements

- Do not upload or send the supplied images to an external service.
- Do not expose credentials or environment variables.
- Do not modify the read-only attachments or unrelated/pre-existing worktree changes.

## Acceptance criteria

- Kitsune Udon displays attachment `(1)`, Kamatama Mentaiko displays attachment `(2)`, and Special Beef Udon displays attachment `(3)`.
- The three images load from new local paths, and their transparency is retained.
- Tempura Udon and all non-target images and page sections remain unchanged.
- Existing card styling, text, prices, filtering, carousel controls, cart actions, and mobile behavior continue to work.
- There are no missing-image errors or horizontal overflow at desktop and phone widths.
- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` pass.

## Checks to run

- `npm.cmd run lint`
- `npx.cmd tsc --noEmit`
- `npm.cmd run build`
- `git diff --check`

## Exact manual test steps

1. Run `npm.cmd run dev` from the repository root, or reuse `http://localhost:3001/`.
2. Open the homepage and inspect the menu cards. Confirm the three target dishes show their matching supplied photos and Tempura Udon retains its existing photo.
3. Check that the cutout backgrounds blend with the current photo area and the card layout is unchanged.
4. At desktop and phone widths, check for missing images or horizontal page overflow; on phone, confirm the menu row remains swipeable.
5. Test the menu category filters, carousel buttons, and add-to-cart buttons.
