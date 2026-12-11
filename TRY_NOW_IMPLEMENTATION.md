# VeRoN — Try Now Implementation

## 1. Architecture & Global Invocation

The signature **Try Now** experience is implemented globally via:
- `components/try-now/TryNowContext.tsx` (`TryNowProvider`, `useTryNow`) mounted inside `app/layout.tsx`.
- `components/try-now/TryNowStudio.tsx` (`TryNowStudio`), a full-format bottom-rising dialog atelier.

### Entry Points Across the Website
Clicking **Try Now** launches `openTryNow(productOrLook, options)` from:
1. Every `ProductCard` across `/`, `/shop`, `/new-arrivals`, `/sale`, `/wishlist`, and `/product/[slug]` pairings.
2. `QuickViewModal` (`Try Now` primary action).
3. Product Detail Page (`ProductDetailActions` + `ProductGallery` stage pill).
4. `FittingRoom` & `Mannequin` on `/shop` (`Try Now View` / `Try Now` button + mobile floating dock).
5. Homepage Hero (`Try Now Studio`) and `Feature Fit` showcase.
6. AW26 Lookbook (`/look/aw26`) multi-piece look triggers (`lookProducts`).
7. Header navigation pill (`Try Now`) and live search result cards.

## 2. Opening & Closing Animation Choreography

1. **Stage 1 — Trigger & Focus Capture**: `openTryNow` records `document.activeElement` (or passed `trigger` element) in `triggerElRef` and equips the target product(s) in `useWardrobeStore`.
2. **Stage 2 — Backdrop Transition**: `.trynow-backdrop` fades from `opacity: 0` to `1` over `340ms` (`rgba(6, 7, 10, 0.86)` with `blur(18px)` and subtle warm studio radial gradient).
3. **Stage 3 — Bottom-Up Sheet Emergence**: `.trynow-sheet` animates from strictly below the viewport (`initial={{ y: "100vh", opacity: 0.98 }}`) smoothly upward to `y: 0` (`duration: 0.56s`, `ease: [0.16, 1, 0.3, 1]`).
4. **Stage 4 — Content Stagger**: `.trynow-body` settles in (`y: 14 -> 0`, `opacity: 0 -> 1`, `delay: 0.14s`).
5. **Stage 5 — Viewport-Safe Final State**:
   - **Desktop (`>= 960px`)**: Centered `min(1240px, 100%) × min(90dvh, 840px)` two-column layout with independent internal scrolling (`.trynow-panel-scroll`) and a permanently pinned bottom action bar (`.trynow-action-dock`).
   - **Mobile (`<= 959px`)**: Full-width `95dvh` bottom sheet with top grab indicator, 4-tab view switcher (`On Model`, `Garment`, `Split`, `Details`), scrollable body (`overscroll-behavior: contain`), sticky bottom action dock respecting `env(safe-area-inset-bottom)`, and top-right accessible Close button.
- **Closing**: Reverses cleanly down to `y: "100vh"`, unlocks root/body scroll, and restores keyboard focus to `triggerElRef`.

## 3. Genuine Studio Capabilities & Asset Pipeline

Zero fake AI, AR, or fabricated outputs are used. Every preview is powered by VeRoN's verified 1:1 asset manifest and real extracted garment detail photography:
- **Double-Buffered Asynchronous Decoding**: Uses `window.Image.decode()` with `requestIdRef` token cancellation and `lastAttemptKeyRef` deduplication (preventing race conditions on rapid clicking and preventing retry loops on network failures).
- **Four Authentic Stage Views**:
  1. **On Model**: Full verified model outfit (`outfitImageUrl`) with optional `1.28×` silhouette Zoom toggle.
  2. **Garment**: Studio packshot (`cardImageUrl`).
  3. **Split Compare**: Interactive `10%–90%` range-controlled comparison curtain between Garment and On Model.
  4. **Craft Details**: Three macro construction crops (`public/images/Details/veron-X-d1..d3.webp`) paired with `product.materials`.
- **Multi-Piece Pairing**: Switch between `Outerwear`, `Top`, and `Bottom` slots or open the `Pair Pieces (32)` browser with category filters and text search directly inside Try Now.
- **Sizing, Fit Reference & Bag Integration**: Interactive size selection (`S–XL` or `28–36`), toggleable Fit Reference measurement table, `Add Piece` / `Add Complete Look` (passing selected size to `useCartStore`), and `Save Look` (persisting to `useWardrobeStore`).
- **Error, Loading & Accessibility States**: Displays real decoding indicator after `35ms`, catches failed image loads with a non-overlapping `.trynow-error-state` alert and functional cache-busted `Retry Load` button, traps keyboard focus (`Tab` / `Shift+Tab`), closes on `Escape` or backdrop click, and announces changes via an `aria-live="polite"` status region.
