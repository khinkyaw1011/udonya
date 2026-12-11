# Oishii Homepage Implementation

## Goal

Implement the Oishii Japanese udon restaurant homepage at `/` to closely match the supplied tall desktop reference. Keep `/design-system` as its own route and use the existing Oishii design tokens and visual language.

## Skills and documentation read

- No feature-specific skill is required for this presentation-only task.
- Read the installed Next.js App Router layouts and pages guide at `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`.
- Read the repository's `AGENTS.md`.

## Existing code inspected

- `src/app/page.tsx` — currently renders the Foody design-system preview at `/`.
- `src/app/design-system/page.tsx` — independent Oishii design-system route to preserve.
- `src/app/layout.tsx` — root layout, metadata, and conditional Clerk provider.
- `src/app/globals.css` — existing Oishii colors, typography, spacing, radii, and elevation tokens.
- `src/components/oishii-design-system.tsx` and its CSS module — existing Oishii visual patterns.
- `public/foods/` — existing local food photos, including `udon-tempura.jpg`.
- The supplied `Gemini_Generated_Image_c1ng3kc1ng3kc1ng.jpg` homepage reference.

## Decisions and assumptions

- The screenshot is the visual source of truth; retain its warm ivory paper background, charcoal typography, Japanese udon branding, restrained tomato-red accents, and natural food photography.
- Preserve the Oishii design-system page at `/design-system`; only replace the root route's current preview.
- The page is a minimal, responsive marketing UI. Do not add a backend, ordering flow, authentication UI, or new dependencies.
- Use existing design tokens first. Add only directly necessary tokens if a visual value cannot be expressed with the current set.
- Keep imagery local at runtime. Use the existing udon photo where appropriate and add suitable locally stored, properly licensed food-preparation and restaurant photos only if needed; do not make the page depend on remote image hosts.
- Use Japanese copy and menu labels consistent with the screenshot. Menu, review, store, and promotion data may be static presentation content.
- Keep interactive behavior small and useful: mobile navigation, menu category selection, menu-card add buttons/cart count, and in-page navigation for menu, craft, store, and reservation actions.

## Files likely to change

- `src/app/page.tsx`
- A focused reusable homepage component under `src/components/`
- A CSS module for the homepage under `src/components/`
- `src/app/globals.css` only if a directly required shared token is missing
- `public/foods/` only for local homepage imagery that is not already available

## Implementation requirements

### Visual interpretation and layout

- Build a centered, warm, editorial restaurant page with a generous max-width container and the screenshot's full section order:
  1. Slim header with bowl-and-wordmark brand, Japanese navigation, cart/count, and red reservation button.
  2. Two-column hero: bold Japanese headline and English supporting line, red menu CTA, outlined reservation CTA, compact review proof on the left; large tempura udon photography, floating 15% offer, and small leaf accents on the right.
  3. Signature menu section with centered Japanese/English heading, category chips, four image-led dish cards with Japanese and English names, short descriptions, prices, add-to-cart controls, carousel arrows, and a view-all link.
  4. Three craft cards for handmade noodles, dashi, and tempura, each with a photo, concise title, and short description.
  5. Two seasonal set-menu cards with food imagery, names, descriptions, and prices.
  6. Store section pairing an interior photo with address, hours, phone, access, seating information, and a directions action.
  7. Three customer review cards with star rating, short quote, and reviewer identity.
  8. Full-width tomato-red reservation callout, followed by a compact multi-column footer and copyright line.
- Match the reference's card shapes, subtle borders/shadows, small rounded controls, whitespace, restrained red highlights, and photo-first presentation. Avoid turning this into a dashboard or generic template.

### Typography, spacing, color, and responsiveness

- Use the existing Japanese sans/serif stacks and Oishii color, font-size, line-height, spacing, radius, and shadow tokens wherever possible.
- Use strong, compact Japanese hero typography; smaller English translations/captions; and readable body text. Maintain clear title, section-heading, card-title, and metadata hierarchy.
- Keep the desktop hero asymmetrical, with the food image dominating the right side. Keep content aligned to a consistent container and use generous section spacing.
- At tablet/mobile sizes, collapse the navigation behind an accessible menu button, stack the hero and store layout, reduce horizontal padding, and preserve legibility and touch target sizes.
- On narrow screens, make menu/review cards horizontally scrollable or otherwise fit without clipping; ensure no horizontal page overflow and retain the reference's section sequence.
- Match the screenshot closely at a desktop viewport around 1440px and remain polished at phone widths around 390px. Do not require pixel-identical source photography where assets differ, but preserve composition, proportions, hierarchy, and spacing.

### Components and behavior

- Keep the homepage implementation in focused components and data-driven repeated cards rather than duplicating markup.
- Use semantic landmarks/headings, descriptive image alternative text, keyboard-operable controls, visible focus states, and accessible names for icon-only buttons.
- Implement category selection and add-to-cart count updates as local UI state only. Use anchor links for section/reservation navigation; do not imply that checkout or booking is wired to a service.
- Do not alter the design-system route or unrelated legacy components.

## Security requirements

- This is a static presentation UI: do not introduce API calls, server actions, database writes, external script loading, or secret/environment-variable access.
- Do not expose or add credentials. Keep all imagery local and do not configure new remote image hosts.
- Do not add dependencies or unrelated route/layout changes.

## Acceptance criteria

- `/` renders the complete Oishii homepage in the supplied reference's section order and visual style.
- `/design-system` continues to render the existing Oishii design-system page.
- Homepage styling uses shared Oishii tokens rather than duplicating palette/type values unnecessarily.
- Desktop and phone layouts are responsive, accessible, and have no horizontal page overflow.
- Navigation/menu actions work, menu category controls update the visible state, and add-to-cart controls update the cart count.
- Images load locally with meaningful alternative text; no runtime remote-image dependency is introduced.
- Lint, TypeScript checks, and a production build pass.

## Checks to run

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Exact manual test steps

1. Run `npm run dev` from the repository root.
2. Open `http://localhost:3000/` and compare the page with the supplied reference at a desktop width around 1440px. Verify the header, hero offer, menu cards, craft cards, seasonal sets, location, reviews, reservation band, and footer appear in order.
3. Use the menu category chips and card add buttons; confirm the selected category state and cart count visibly update. Test the menu carousel controls if provided.
4. Resize to a phone width around 390px. Verify the navigation opens/closes accessibly, sections stack cleanly, cards remain usable, and the page has no horizontal overflow.
5. Follow the in-page navigation/reservation links and verify they reach the intended sections.
6. Open `http://localhost:3000/design-system` and confirm the existing design-system page still renders.
