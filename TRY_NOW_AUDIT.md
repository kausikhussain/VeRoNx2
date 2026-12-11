# VeRoN — Signature Try Now Audit & Enhancements

## 1. Opening & Closing Choreography (`TryNowStudio.tsx`)

1. **Trigger**: Clicking any `Try Now` control captures the origin element for focus restoration and equips/activates the chosen garment (or full curated look) inside `TryNowContext`.
2. **Backdrop Darkening**: `.trynow-backdrop` fades in (`0.34s`, `cubic-bezier(0.22, 1, 0.36, 1)`) with `blur(18px)` radial ambient vignette.
3. **Bottom-Up Sheet Rise**: `.trynow-sheet` originates at `y: 100dvh` below the viewport and glides smoothly to `y: 0` (`0.52s`, `cubic-bezier(0.16, 1, 0.3, 1)`) without bounce overshoot.
4. **Content Stagger**: Header settles (`delay: 0.08s`), followed by `.trynow-body` (`delay: 0.14s`).
5. **Clean Exit**: Closing reverses cleanly downward (`y: 100dvh`) with synchronized backdrop exit and returns focus to the triggering element. `prefers-reduced-motion: reduce` flattens transforms to `0.01s`.

---

## 2. Stage Modes, Optical Tools & Failure Recovery

- **Dedicated Top & Bottom Toolbars**: `.trynow-stage-toolbar` and `.trynow-stage-footer` flank `.trynow-stage-viewport` outside portrait boundaries, preventing text badges from overlapping faces or shoes at any viewport size.
- **Interactive `2×` Pan-Zoom (`On Model` & `Garment`)**: Clicking `Zoom 2×` (or clicking the portrait stage) activates a `2.0×` inspection loupe whose `transformOrigin` tracks pointer/touch coordinates smoothly (`panPercent`), accompanied by a floating `2× Inspect · Move cursor / drag` indicator.
- **Aligned `Split` Comparison (`Wipe Overlay` & `1:1 Side-by-Side`)**:
  - Both garment packshot and on-model look share identical normalized `4:5` stage frames so vertical wipe scrubbing aligns garment silhouette cleanly against model wear.
  - Users can scrub smoothly anywhere on the frame via pointer drag (`setPointerCapture`) or accessible `<input type="range">`, or toggle `1:1 Side` to view both plates side-by-side.
- **Interactive `Craft Details` Lightbox & Tile Error States**:
  - Clicking any of the 3 verified detail crops (`01`–`03`) opens an in-stage macro lightbox with `Prev / Next` navigation, `Escape` step-back to grid, and material specification caption.
  - Added individual detail tile `onError` state handling (`Detail unavailable`) alongside full stage load error handling.
- **Loading & Unambiguous Error States**:
  - Async image decoding displays `.trynow-loading-pill` if decoding exceeds `35ms`.
  - When a verified image fails to load (`assetStatus === "error"`), the stage clears stale imagery (`is-errored`) and presents both **Retry Load** and **View Garment Plate** (fallback switch to packshot when in `On Model` mode).

---

## 3. Right Panel Styling, Pairing & Mobile Pinned Stage Architecture

- **Fit & Styling Tab**: Shows fit architecture notes by slot (`outerwear`, `top`, `bottom`), highlights the selected size row inside the toggleable size guide table, links to macro craft details, and fixes `"OUTERWEA"` mobile truncation in Look Slots via clean full-width/wide grid tracks.
- **Pair Pieces Tab**:
  - Added a top **3-Slot Look Strip** (`Outerwear`, `Top`, `Bottom`) showing active garment thumbnails at a glance while browsing all 32 pieces.
  - Moved `On Stage` / `In Look` indicators out of small thumbnails into badge rows beside category labels, and added direct `×` unequip buttons on equipped cards.
- **Mobile Sheet Pinned Stage (`<= 959px` & `<= 600px`)**:
  - Rather than scrolling the stage off-screen when browsing `Pair Pieces`, mobile keeps `.trynow-stage-col` pinned at top (`clamp(220px, 34dvh, 300px)`, toggleable to expanded `clamp(320px, 50dvh, 430px)` via header expand icon) while `.trynow-panel-scroll` scrolls independently above the safe-area `.trynow-action-dock`.
  - Verified with explicit bounding-box checks: `clipped=False` at `1920×1080`, `1440×900`, `1280×720`, `1024×768`, `768×1024`, `430×932`, `390×844`, and `360×780`.
