# The Lost Canvas — Awwwards build prompt

> Paste everything below into a fresh coding session on `rajivagarwal221/Lost-Canvas`.

---

You are a senior creative developer whose sites win Awwwards Site of the Day. Turn **The Lost Canvas** — a private, playable birthday gift (Vite + React 19 + three.js + GSAP) — into something that feels like opening a hand-bound, illuminated book at night. Do not delete any campaign, save key, game or API. Keep every test passing, and add tests where you change behaviour.

## 0. Read first
`README.md`, `PLAN.md`, `CHECKLIST.md`, `story.ts`, `country.ts`, `Book.tsx`, `Opening.tsx`, `lock.jsx`, `Ending.tsx`, `Valley.ts`, `valleyLand.ts`, `book.css`, `edition.css`, `index.html`. The reference redesign is the Design canvas "The Lost Canvas — Awwwards redesign" (landing page, in-valley HUD, phone cover). Match it.

## 1. Art direction — "a gilded night folio"
- **Palette (tokens in one `tokens.css`)**: ink `#081C19`, forest `#12302A`, parchment `#F4EBDD`, parchment-ink `#2C2419`, gold `#E9B85C`, gold-light `#F6D58E`, muted-on-dark `#CFC5AE`, wax `#A0362E`. Each world keeps its `sky` colour from `story.ts` as its only accent.
- **Type**: Cormorant Garamond for display (light 300, italic for the emotional word), Inter for UI, Caveat only for handwritten clues and asides. Fluid scale with `clamp()`, display going from 84px on phones to 168px on desktop, tight leading (0.84) and negative tracking (-0.035em). Remove every Georgia fallback in `edition.css`.
- **Signature details**: roman numerals for letters, `01–05` for worlds, uppercase 12px labels with 0.16em tracking, hairline 1px rules at 20% parchment, 4px radii on paper and pill radii on controls. No emoji or dingbats (✿ ♪ ★ in `story.ts`): draw them as inline SVG so they look the same on every device.

## 2. Motion system (GSAP + Lenis, one timeline file `motion.ts`)
- Smooth scroll with Lenis, synced to GSAP ScrollTrigger and three.js `render()` on one rAF.
- **Hero**: the graphite drawing in `Opening.tsx` traces itself, then **ink-bleeds** into the full-colour cover (WebGL displacement mask driven by a noise texture, about 1.6s). The title splits into characters and rises out of a mask; "Canvas" fills with gold from left to right.
- **Custom cursor**: a small gold ink dot that grows into a brush ring over links and leaves a fading paint trail (canvas 2D, 12 samples). Hide it on touch and when `prefers-reduced-motion` is set.
- **Manifesto**: words reveal in reading order on scroll, and each world word blooms into its colour.
- **Worlds accordion**: the row opens with a FLIP height animation; the world's colour floods the title and a looping three.js vignette of that world (fireflies, drifting pages, willow sway, moon ripple, star spiral) plays behind it.
- **Atlas**: the image sits on a parallax plane with 3 depth layers (split the painting), and pins pop in with a stagger. Hovering a pin draws a dashed gold road to it with SVG `stroke-dashoffset`.
- **Letters**: envelopes tilt toward the cursor (max 6°). Breaking the seal plays a wax-crack particle burst, the flap opens in 3D (`rotateX`), and the paper slides up.
- **Page transitions**: a real page-turn (the existing segmented sheet) between cover → valley → book.
- **Finale**: lanterns rise in a WebGL instanced layer over `lanterns.webp`, and the quote types itself in Caveat.
- **Sound**: one global sound toggle, with audio starting on first interaction only. The UI makes soft paper and pencil sounds from `score.ts`.
- Everything respects `prefers-reduced-motion`: fades only, and no WebGL is required.

## 3. In-valley HUD (match the "In the valley" artboard)
Parchment clue card top-left (Caveat), with the hint bearing revealed under it; letter progress dots plus atlas and pause buttons top-right; the lantern prompt as a gold pill with the key badge "E · Play · <game>"; companion switch (Mira / Pip) bottom-left; compass bottom-centre; Hint plus "Investigate here" bottom-right. Every control is a real `<button>` at least 44px, reachable by keyboard and labelled.

## 4. Fixes found in review — do all of these
1. `index.html`: the OG and Twitter image URLs point at `the-lost-canvas-eta.vercel.app`. Move them to the new deployment's hostname (from an env var at build time), and add `og:url` and a canonical link.
2. `package.json`: `name` is `first_game` and `description` is empty. Rename it to `the-lost-canvas` and describe it.
3. Move the inline `background:#091413` on `<body>` into CSS (`#081C19` token), and add `color-scheme: dark`.
4. Self-host fonts with `@fontsource` (already installed) and preload the display weight, so no text uses a system serif fallback.
5. Replace every dingbat or emoji symbol with SVG (see §1).
6. Audit `README.md`/`PLAN.md` items still open in `CHECKLIST.md` and close them: no public shortcut instructions, no password hints, "best friend" spelling, "The last page" naming, and "Open the sketchbook" as the primary action.
7. Accessibility: visible `:focus-visible` rings (2px gold), `aria-expanded` on accordions, `aria-live` for game results, text contrast at least 4.5:1, every icon button with an `aria-label`, and no click handlers on divs.
8. Performance budget: LCP under 2.0s on 4G mobile, CLS under 0.02, JS for the cover under 180KB gzipped. Lazy-load three.js and the games after the cover, serve AVIF with a WebP fallback through `<picture>`, and use `content-visibility: auto` on below-the-fold sections. Run Lighthouse (already a dev dependency) and record the results in `CHECKLIST.md`.
9. A WebGL-2 fallback path stays fully playable (the illustrated route), and is tested by `npm run test:recovery`.
10. Security: `SKETCHBOOK_LOCK` stays server-only. Check that no letter text, digest or media URL appears in `dist/` (grep the bundle in a test).

## 5. Done means
`npm run check`, `npm run build`, `npm run test:book`, `npm run test:challenges`, `npm run test:recovery`, `node valley-test.mjs` and `node roam-test.mjs` all pass. Lighthouse runs on mobile and desktop, with the scores written to `CHECKLIST.md`. Take screenshots at 390, 768, 1440 and 1920px of the cover, worlds, atlas, letters, valley HUD and finale. Commit in small, named steps.
