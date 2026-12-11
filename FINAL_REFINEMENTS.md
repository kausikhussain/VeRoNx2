# VeRoN — Final Design & Experience Refinements

## 1. Visual Photography & Studio Framing (`800×1000` `4:5` Unification)

- **Seam Removal & Seamless Studio Extension**: Audited pixel edges of all 32 `Essentials/` and 32 `Outfit/` source images (`scratch/normalize_studio_assets.py`), trimmed leftover divider scanlines (`veron-2`, `veron-16`, `veron-19`, `veron-24`, `veron-29`), and extended surrounding studio lighting smoothly from outer clean margins to uniform `800×1000` (`4:5`) WebP frames in `public/images/optimized/`.
- **Edge-to-Edge Container Harmony**: Removed mismatched `padding` + inner dark borders across `.product-photo`, `.fit-preview-card`, `.quickview-image`, `.pdp-image`, `.studio-portrait-box`, `.trynow-aspect-frame`, and `.trynow-compare-wrap`. All photography now fills `4:5` containers edge-to-edge with cohesive subtle corner vignetting.

---

## 2. Shop & Product Discovery Enhancements

- **Hover On-Model Reveal & Global View Switcher (`ProductCard.tsx`, `app/shop/page.tsx`)**:
  - Every `ProductCard` crossfades cleanly between studio garment packshot (`cardImageUrl`) and worn fit (`outfitImageUrl`) on desktop hover.
  - Added a `Garment | Model` switcher pill directly in `/shop`, `/new-arrivals`, and `/sale` toolbars to flip all visible product cards across the catalog grid in one click.
- **Architectural `FittingRoom` & `Mannequin` Framing (`components/fitting-room/Mannequin.tsx`)**:
  - Separated stage controls (`Verified 1:1`, `Try Now`, `Reset`) and active look item switchers into dedicated top and bottom studio chrome bars (`.studio-chrome-top`, `.studio-chrome-bottom`) outside the portrait frame so HUD elements never obscure the model's face or footwear.
- **Quick View Modal (`components/products/QuickViewModal.tsx`)**:
  - Added inline `Garment | On Model` angle toggle, `pointerEvents: "none"` during exit transition to avoid overlay interception, and focus restoration back to trigger buttons on close.

---

## 3. Homepage, Lookbook, PDP & Collection Pages

- **Homepage (`app/page.tsx`, `components/home/HomeInteractive.tsx`)**:
  - Added subtle atelier collection specs strip in Hero (`32 Verified Pairs · 96 Macro Craft Details · 1:1 Garment & Drape`).
  - Upgraded `.fit-preview-showcase` (`HomeStudioPreview`) to switch inline between 3 flagship silhouettes (`Stone Beige`, `Distressed Tobacco`, `Camel Tan`) and toggle between **Dual Plates** and an interactive **Split Wipe** preview before opening `TryNowStudio`.
  - Refined `Explore by silhouette` pillar cards (`Tops & Knitwear` uses the `Charcoal Waffle-Knit Crewneck` packshot; `Tailored Bottoms` uses `Granite Grey Wide-Leg Trousers` packshot; `Outerwear` uses `Vintage Brown Leather Jacket` worn look framed with `.focus-upper`).
- **Lookbook (`app/look/[id]/page.tsx`)**:
  - Now consumes `params.id` (`aw26`, `1`, `2`, `3`, `look-01`, `look-02`, `look-03`) with `generateStaticParams` and `notFound()`, spotlighting individual curated pairings when navigated directly (e.g. `/look/2`).
- **Collections (`/new-arrivals`, `/sale`) & PDP (`ProductGallery.tsx`, `ProductDetailActions.tsx`)**:
  - Created `components/products/FilteredCollectionView.tsx` adding slot tabs (`All`, `Outerwear`, `Tops`, `Bottoms`), `Garment | Model` view toggle, and sorting on `/new-arrivals` and `/sale`.
  - Added `1.8×` pointer-panning magnification, Prev/Next arrow controls, Left/Right keyboard navigation, and fixed top-left `.product-badge` positioning on PDP gallery frames.
  - Highlighted the active selected size row (`.is-selected-row`) inside both PDP and Try Now size charts.
