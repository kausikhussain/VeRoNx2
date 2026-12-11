# VeRoN — Project Audit

## 1. Existing Identity & Core Architecture Preserved

VeRoN (`veron-studio` on Next.js 16.3.3, React 19, TypeScript, Zustand 5, Framer Motion, and Lucide React) maintains its dark obsidian atelier palette (`#0B0C0F` background, `#111318` surface, `#C5A880` warm champagne gold, `#FF6B35` active stage indicator, `#F5F2EE` ivory actions) paired with *Playfair Display*, *Inter*, and *DM Mono*.

All 32 verified product pairs in `data/manifest.ts` and `data/products.ts` remain 100% intact and pass `scripts/test-manifest.js`, while `public/images/Essentials/*`, `public/images/Outfit/*`, and `public/images/Details/*` are preserved alongside the normalized `public/images/optimized/*` runtime WebP assets.

---

## 2. Critical Visual & UX Weaknesses Identified in Evolution Audit

Direct screenshot inspection and code review of the post-v1 storefront uncovered the following high-impact gaps:

1. **Boxy Letterbox Framing Across `4:5` Containers**:
   - The `optimized/essentials/*.webp` packshots had varying aspect ratios (`0.66` to `0.931`) and `optimized/outfit/*.webp` portraits had narrow vertical ratios (`0.39` to `0.633`). Placed inside `#14161C` containers with inner padding, nearly every product card, PDP hero canvas, and homepage studio card displayed uneven dark borders around a sharp rectangular studio-paper cutout.
   - Five source plates (`veron-2`, `veron-16`, `veron-19`, `veron-24`, `veron-29`) also carried thin bright divider seams (`1–4 px`) along cropped edges, producing faint pale edge lines.
2. **Try Now Split Alignment & Mobile Pairing UX**:
   - In `Split` mode (`TryNowStudio`), differing frame widths between garment packshots and tall portraits caused misaligned garment/model edges across the scrub divider.
   - On mobile (`<= 959px`), scrolling `.trynow-body` into `Pair Pieces (32)` scrolled the live model stage out of the viewport completely, preventing immediate visual feedback when tapping pieces to pair.
   - On mobile (`390px`), `LOOK SLOTS` truncated `"OUTERWEAR"` to `"OUTERWEA"`, and top HUD badges overlaid the model's forehead and shoes in the `FittingRoom` and mobile Try Now stages.
   - `Craft Details` (`TryNowStudio`) rendered 3 static rows without full-stage zoom/lightbox inspection or per-tile load error handling, and `Zoom` (`1.28×`) locked transform origin statically at `50% 34%` without pan control.
3. **PDP, Homepage Silhouettes & Route Polish**:
   - On `/product/[slug]`, `small.product-badge` lacked `position: absolute` after full-bleed layout adjustments and rendered inline next to the gallery flex container.
   - On `/`, the `"Tops & Knitwear"` silhouette pillar pointed to a full-body crop (`object-position: top center`) showing mostly grey trousers instead of knitwear tailoring, and `.fit-preview-showcase` showcased only a single piece.
   - `/new-arrivals` and `/sale` displayed flat un-filterable grids; `/look/[id]` ignored `params.id` (`1`, `2`, `3`, `aw26`).
   - Next.js 16 dev server logged a warning because `html { scroll-behavior: smooth }` in `app/globals.css` lacked `data-scroll-behavior="smooth"` on `<html>` in `app/layout.tsx`.

---

## 3. Resolution Summary

- Normalized all 64 `public/images/optimized/essentials/*.webp` and `public/images/optimized/outfit/*.webp` runtime plates to seam-trimmed, edge-extended `800×1000` (`4:5`) WebPs without cropping subjects, verified visually via full 32-item contact sheets.
- Upgraded `ProductCard`, `/shop`, `FittingRoom`/`Mannequin`, `QuickViewModal`, `ProductGallery`, `/look/[id]`, `/new-arrivals`, `/sale`, and `/` into full-bleed `4:5` atelier framing with interactive hover/angle crossfading and dedicated top/bottom stage toolbars.
- Re-architected `TryNowStudio` with matched `4:5` Split Wipe + `1:1 Side-by-Side` modes, pointer/touch `2×` inspection panning, interactive `Craft Details` macro lightbox, unambiguous error recovery fallback, and a pinned mobile live stage above independently scrollable pairing controls.
- Added `data-scroll-behavior="smooth"` in `app/layout.tsx`, removed synchronous `setState` in effects in `TryNowStudio.tsx`, and added focus restoration across dialogs and header search.
