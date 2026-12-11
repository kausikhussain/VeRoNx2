"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Check,
  CheckCircle2,
  Bookmark,
  ShoppingBag,
  RotateCcw,
  Layers,
  ZoomIn,
  ZoomOut,
  SlidersHorizontal,
  Heart,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
  Ruler,
  Search,
  Sparkles,
} from "lucide-react";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { products } from "@/data/products";
import type { OutfitSlot, Product } from "@/types";
import type { TryNowStageView } from "./TryNowContext";

type StudioTab = "overview" | "pair";
type AssetStatus = "ready" | "loading" | "error";

const SLOT_ORDER: { slot: OutfitSlot; label: string }[] = [
  { slot: "outerwear", label: "Outerwear" },
  { slot: "top", label: "Top" },
  { slot: "bottom", label: "Bottom" },
];

const SIZE_CHART = {
  upper: [
    { size: "S", chest: "38 in", shoulder: "17.5 in", length: "26.5 in" },
    { size: "M", chest: "40 in", shoulder: "18.3 in", length: "27.5 in" },
    { size: "L", chest: "42 in", shoulder: "19.1 in", length: "28.5 in" },
    { size: "XL", chest: "44 in", shoulder: "20.0 in", length: "29.5 in" },
  ],
  bottom: [
    { size: "28", waist: "29 in", hip: "37 in", inseam: "30.5 in" },
    { size: "30", waist: "31 in", hip: "39 in", inseam: "31.0 in" },
    { size: "32", waist: "33 in", hip: "41 in", inseam: "31.5 in" },
    { size: "34", waist: "35 in", hip: "43 in", inseam: "32.0 in" },
    { size: "36", waist: "37 in", hip: "45 in", inseam: "32.5 in" },
  ],
};

export function TryNowStudio({
  isOpen,
  sessionId,
  viewMode,
  onViewModeChange,
  onClose,
}: {
  isOpen: boolean;
  sessionId: number;
  viewMode: TryNowStageView;
  onViewModeChange: (mode: TryNowStageView) => void;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  const outfit = useWardrobeStore((s) => s.outfit);
  const activePreviewProduct = useWardrobeStore((s) => s.activePreviewProduct);
  const setActivePreviewProduct = useWardrobeStore((s) => s.setActivePreviewProduct);
  const equipItem = useWardrobeStore((s) => s.equipItem);
  const unequip = useWardrobeStore((s) => s.unequip);
  const resetOutfit = useWardrobeStore((s) => s.resetOutfit);
  const saveCurrentLook = useWardrobeStore((s) => s.saveCurrentLook);

  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const wishlistIds = useWishlistStore((s) => s.ids);

  const equippedProducts = useMemo(
    () => Object.values(outfit).filter(Boolean) as Product[],
    [outfit]
  );

  const activeProduct = useMemo(
    () =>
      activePreviewProduct ||
      equippedProducts[equippedProducts.length - 1] ||
      products[0],
    [activePreviewProduct, equippedProducts]
  );

  const [rightTab, setRightTab] = useState<StudioTab>("overview");
  const [pairSlot, setPairSlot] = useState<"all" | OutfitSlot>("all");
  const [pairQuery, setPairQuery] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [compareSplit, setCompareSplit] = useState(54);
  const [zoomed, setZoomed] = useState(false);
  const [showFitGuide, setShowFitGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  // Double-buffered verified image presenter keyed by sessionId
  const [layerState, setLayerState] = useState<{
    sessionId: number;
    settled: Product;
    incoming: Product | null;
    status: AssetStatus;
  }>({
    sessionId,
    settled: activeProduct,
    incoming: null,
    status: "ready",
  });

  const [retryToken, setRetryToken] = useState(0);
  const requestIdRef = useRef(0);
  const lastAttemptKeyRef = useRef("");
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const settledProduct =
    layerState.sessionId === sessionId ? layerState.settled : activeProduct;
  const incomingProduct =
    layerState.sessionId === sessionId ? layerState.incoming : null;
  const assetStatus =
    layerState.sessionId === sessionId ? layerState.status : "ready";

  const currentSize =
    selectedSizes[activeProduct.id] ||
    activeProduct.sizes[1] ||
    activeProduct.sizes[0] ||
    "M";

  const isLiked = wishlistIds.includes(activeProduct.id);
  const lookTotal = equippedProducts.reduce((sum, p) => sum + p.price, 0);

  const withRetry = useCallback(
    (url: string) => (retryToken > 0 ? `${url}?retry=${retryToken}` : url),
    [retryToken]
  );

  // Asynchronous double-buffer decode pipeline (executes exactly once per target+retry key)
  useEffect(() => {
    if (!isOpen) {
      lastAttemptKeyRef.current = "";
      return;
    }

    const rawUrl =
      viewMode === "garment" ? activeProduct.cardImageUrl : activeProduct.outfitImageUrl;
    const attemptKey = `${sessionId}|${activeProduct.id}|${rawUrl}|${retryToken}`;
    if (lastAttemptKeyRef.current === attemptKey) return;
    lastAttemptKeyRef.current = attemptKey;

    const targetUrl = withRetry(rawUrl);
    const reqId = ++requestIdRef.current;
    let cancelled = false;

    const loadingTimer = window.setTimeout(() => {
      if (!cancelled && requestIdRef.current === reqId) {
        setLayerState((prev) => ({
          sessionId,
          settled: prev.sessionId === sessionId ? prev.settled : activeProduct,
          incoming: prev.sessionId === sessionId ? prev.incoming : null,
          status: "loading",
        }));
      }
    }, 35);

    const img = new window.Image();
    img.src = targetUrl;

    const commitReady = () => {
      window.clearTimeout(loadingTimer);
      if (cancelled || requestIdRef.current !== reqId) return;
      setLayerState((prev) => {
        const base = prev.sessionId === sessionId ? prev.settled : activeProduct;
        if (base.id === activeProduct.id) {
          return { sessionId, settled: activeProduct, incoming: null, status: "ready" };
        }
        return { sessionId, settled: base, incoming: activeProduct, status: "ready" };
      });
    };

    const commitError = () => {
      window.clearTimeout(loadingTimer);
      if (cancelled || requestIdRef.current !== reqId) return;
      setLayerState((prev) => ({
        sessionId,
        settled: prev.sessionId === sessionId ? prev.settled : activeProduct,
        incoming: null,
        status: "error",
      }));
      setAnnouncement(
        `Unable to load verified preview for ${activeProduct.name}. Retry is available.`
      );
    };

    if (typeof img.decode === "function") {
      img
        .decode()
        .then(commitReady)
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) {
            commitReady();
          } else {
            commitError();
          }
        });
    } else {
      img.onload = commitReady;
      img.onerror = commitError;
    }

    return () => {
      cancelled = true;
      window.clearTimeout(loadingTimer);
    };
  }, [isOpen, sessionId, activeProduct, viewMode, retryToken, withRetry]);

  const handleCrossfadeComplete = useCallback(() => {
    setLayerState((prev) => {
      if (!prev.incoming) return prev;
      return {
        sessionId: prev.sessionId,
        settled: prev.incoming,
        incoming: null,
        status: "ready",
      };
    });
    setAnnouncement(`Now previewing ${activeProduct.name} on model.`);
  }, [activeProduct.name]);

  // Body & root scroll locking + initial focus + Escape close
  useEffect(() => {
    if (!isOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 90);

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleGlobalKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [isOpen, onClose]);

  // Focus trap inside dialog
  const handleSheetKeyDown = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !sheetRef.current) return;
    const focusables = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);

    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  const handleSelectSize = (size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [activeProduct.id]: size }));
  };

  const handleAddSingleToBag = () => {
    addItem(activeProduct, currentSize);
    setAddedFeedback(`Added ${activeProduct.name} (${currentSize}) to bag`);
    setAnnouncement(`Added ${activeProduct.name} in size ${currentSize} to shopping bag.`);
    window.setTimeout(() => setAddedFeedback(null), 2600);
  };

  const handleAddCompleteLook = () => {
    if (equippedProducts.length === 0) return;
    equippedProducts.forEach((p) => {
      const sz = selectedSizes[p.id] || p.sizes[1] || p.sizes[0] || "M";
      addItem(p, sz);
    });
    setAddedFeedback(`Added ${equippedProducts.length}-piece look to bag`);
    setAnnouncement(`Added complete ${equippedProducts.length}-piece look to shopping bag.`);
    window.setTimeout(() => setAddedFeedback(null), 2600);
  };

  const handleSaveLook = () => {
    if (equippedProducts.length === 0) return;
    saveCurrentLook();
    setSavedFeedback(true);
    setAnnouncement("Saved current outfit look to your wardrobe.");
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  const handleEquipAndPreview = (item: Product) => {
    equipItem(item);
    setZoomed(false);
    setRetryToken(0);
    setAnnouncement(`Equipped ${item.name} in ${item.slot} slot.`);
  };

  const handleRetryImage = () => {
    setLayerState((prev) => ({
      ...prev,
      status: "loading",
    }));
    setRetryToken((t) => t + 1);
  };

  const filteredPairCatalog = useMemo(() => {
    const q = pairQuery.trim().toLowerCase();
    return products.filter((p) => {
      const slotOk = pairSlot === "all" || p.slot === pairSlot;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.color || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return slotOk && queryOk;
    });
  }, [pairSlot, pairQuery]);

  const activeStageProduct = incomingProduct || settledProduct || activeProduct;
  const detailCrops = activeProduct.detailImages || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="trynow-portal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trynow-title"
          aria-describedby="trynow-subtitle"
        >
          {/* Stage 2: Smooth Backdrop Darkening */}
          <motion.div
            className="trynow-backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
          />

          {/* Stage 3: Full-Format Bottom-Up Emergence */}
          <motion.div
            ref={sheetRef}
            className="trynow-sheet"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleSheetKeyDown}
            initial={prefersReducedMotion ? { opacity: 0, y: 0 } : { y: "100vh", opacity: 0.98 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0, y: 0 } : { y: "100vh", opacity: 0.96 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.56, ease: [0.16, 1, 0.3, 1] }
            }
          >
            {/* Screen-reader announcements */}
            <div className="sr-only" role="status" aria-live="polite">
              {announcement}
            </div>

            {/* Mobile bottom-sheet pull handle */}
            <div className="trynow-sheet-handle" aria-hidden="true">
              <span />
            </div>

            {/* ── Header Bar ───────────────────────────────────── */}
            <div className="trynow-header">
              <div className="trynow-header-left">
                <span className="trynow-live-pill">
                  <span className="live-dot" />
                  <span>VeRoN Try Now Atelier</span>
                </span>
                <div className="trynow-header-titles">
                  <h2 id="trynow-title" className="serif">
                    {activeProduct.name}
                  </h2>
                  <p id="trynow-subtitle">
                    {activeProduct.category} · {activeProduct.color} · Verified 1:1 Studio Fit
                  </p>
                </div>
              </div>

              <div className="trynow-header-right">
                <div className="trynow-view-pills" role="tablist" aria-label="Try Now inspection mode">
                  {(
                    [
                      { id: "model", label: "On Model", mobileLabel: "On Model" },
                      { id: "garment", label: "Garment", mobileLabel: "Garment" },
                      { id: "compare", label: "Split", mobileLabel: "Split" },
                      { id: "details", label: "Craft Details", mobileLabel: "Details" },
                    ] as { id: TryNowStageView; label: string; mobileLabel: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={viewMode === mode.id}
                      className={`trynow-view-pill ${viewMode === mode.id ? "active" : ""}`}
                      onClick={() => {
                        onViewModeChange(mode.id);
                        setZoomed(false);
                      }}
                    >
                      <span className="label-desktop">{mode.label}</span>
                      <span className="label-mobile">{mode.mobileLabel}</span>
                    </button>
                  ))}
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="trynow-close-btn"
                  onClick={onClose}
                  aria-label="Close Try Now studio"
                  title="Close (Esc)"
                >
                  <X size={18} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            {/* Stage 4: Main Two-Column / Responsive Body */}
            <motion.div
              className="trynow-body"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { delay: 0.14, duration: 0.36, ease: [0.22, 1, 0.36, 1] }
              }
            >
              {/* ── LEFT COLUMN: Interactive Fitting Stage ─────── */}
              <div className="trynow-stage-col">
                <div className="trynow-stage-frame">
                  <div className="studio-crosshairs" aria-hidden="true">
                    <span className="ch ch-tl">+</span>
                    <span className="ch ch-tr">+</span>
                    <span className="ch ch-bl">+</span>
                    <span className="ch ch-br">+</span>
                  </div>

                  {/* Top Stage HUD */}
                  <div className="trynow-stage-hud-top">
                    <span className="hud-badge">
                      <CheckCircle2 size={11} className="hud-icon" strokeWidth={2} />
                      <span>
                        {viewMode === "model" && "Verified Model Outfit"}
                        {viewMode === "garment" && "Studio Garment Packshot"}
                        {viewMode === "compare" && "Garment vs Model Comparison"}
                        {viewMode === "details" && "Macro Craft & Construction"}
                      </span>
                    </span>

                    <div className="trynow-stage-tools">
                      {(viewMode === "model" || viewMode === "garment") && (
                        <button
                          type="button"
                          className={`trynow-tool-btn ${zoomed ? "active" : ""}`}
                          onClick={() => setZoomed((z) => !z)}
                          aria-pressed={zoomed}
                          title={zoomed ? "Reset zoom" : "Inspect silhouette closer"}
                        >
                          {zoomed ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                          <span>{zoomed ? "Fit" : "Zoom"}</span>
                        </button>
                      )}
                      {equippedProducts.length > 1 && (
                        <button
                          type="button"
                          className="trynow-tool-btn"
                          onClick={() => {
                            resetOutfit();
                            equipItem(activeProduct);
                          }}
                          title="Focus only this piece"
                        >
                          <RotateCcw size={12} />
                          <span>Isolate</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Loading / Error State Overlays */}
                  {assetStatus === "loading" && viewMode !== "details" && (
                    <div className="trynow-loading-pill" role="status" aria-live="polite">
                      <span className="trynow-spinner" />
                      <span>Decoding verified imagery…</span>
                    </div>
                  )}

                  {assetStatus === "error" && viewMode !== "details" && (
                    <div className="trynow-error-state" role="alert">
                      <AlertCircle size={22} />
                      <strong>Preview image failed to load</strong>
                      <p>Check your connection or retry loading this verified studio frame.</p>
                      <button type="button" className="button primary" onClick={handleRetryImage}>
                        <RefreshCw size={13} />
                        Retry Load
                      </button>
                    </div>
                  )}

                  {/* Visual Stage Content by Mode */}
                  {viewMode === "model" && (
                    <div className={`trynow-canvas ${zoomed ? "is-zoomed" : ""}`}>
                      <img
                        src={withRetry(settledProduct.outfitImageUrl)}
                        alt={`${settledProduct.name} worn on model`}
                        className="trynow-stage-img base"
                        draggable={false}
                      />
                      {incomingProduct && (
                        <motion.img
                          key={`inc-${incomingProduct.id}-${retryToken}`}
                          src={withRetry(incomingProduct.outfitImageUrl)}
                          alt={`${incomingProduct.name} worn on model`}
                          className="trynow-stage-img incoming"
                          draggable={false}
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.988 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                          }
                          onAnimationComplete={handleCrossfadeComplete}
                        />
                      )}
                      <div className="studio-model-shadow" />
                    </div>
                  )}

                  {viewMode === "garment" && (
                    <div className={`trynow-canvas garment-mode ${zoomed ? "is-zoomed" : ""}`}>
                      <img
                        src={activeProduct.cardImageUrl}
                        alt={`${activeProduct.name} studio packshot`}
                        className="trynow-stage-img base garment-contain"
                        draggable={false}
                      />
                    </div>
                  )}

                  {viewMode === "compare" && (
                    <div className="trynow-compare-wrap">
                      {/* Right base: Full-length On Model */}
                      <div className="trynow-compare-layer model-side">
                        <img
                          src={activeStageProduct.outfitImageUrl}
                          alt={`${activeStageProduct.name} on model`}
                          draggable={false}
                        />
                        <span className="compare-label right">On Model</span>
                      </div>
                      {/* Left clipped: Studio Garment */}
                      <div
                        className="trynow-compare-layer garment-side"
                        style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                      >
                        <img
                          src={activeStageProduct.cardImageUrl}
                          alt={`${activeStageProduct.name} packshot`}
                          draggable={false}
                        />
                        <span className="compare-label left">Garment</span>
                      </div>
                      {/* Divider line & handle */}
                      <div
                        className="trynow-compare-divider"
                        style={{ left: `${compareSplit}%` }}
                        aria-hidden="true"
                      >
                        <span className="divider-knob">
                          <SlidersHorizontal size={12} />
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={90}
                        value={compareSplit}
                        onChange={(e) => setCompareSplit(Number(e.target.value))}
                        className="trynow-compare-range"
                        aria-label="Compare studio garment and model look"
                      />
                    </div>
                  )}

                  {viewMode === "details" && (
                    <div className="trynow-details-grid">
                      {detailCrops.length > 0 ? (
                        detailCrops.map((src, idx) => (
                          <figure key={src} className="trynow-detail-tile">
                            <img
                              src={src}
                              alt={`${activeProduct.name} craft detail ${idx + 1}`}
                              loading="eager"
                            />
                            <figcaption>
                              <span className="mono">0{idx + 1}</span>
                              <span>
                                {activeProduct.materials?.[idx] || "Atelier Construction"}
                              </span>
                            </figcaption>
                          </figure>
                        ))
                      ) : (
                        <div className="trynow-canvas">
                          <img
                            src={activeProduct.cardImageUrl}
                            alt={activeProduct.name}
                            className="trynow-stage-img base garment-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bottom Stage HUD: Active Multi-Piece Switching */}
                  {equippedProducts.length > 0 && (
                    <div className="trynow-stage-hud-bottom">
                      <div className="multi-piece-bar">
                        <div className="multi-piece-label">
                          <Layers size={10} strokeWidth={1.5} />
                          <span>Active Look ({equippedProducts.length}):</span>
                        </div>
                        <div className="multi-piece-chips">
                          {equippedProducts.map((p) => {
                            const isActive = p.id === activeProduct.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                className={`piece-tab ${isActive ? "active" : ""}`}
                                onClick={() => setActivePreviewProduct(p)}
                              >
                                <span className="piece-dot" />
                                <span>{p.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── RIGHT COLUMN: Atelier Controls, Sizing & Pairing ── */}
              <div className="trynow-panel-col">
                {/* Panel Sub-Navigation Tabs */}
                <div className="trynow-panel-tabs" role="tablist" aria-label="Try Now styling controls">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === "overview"}
                    className={`trynow-panel-tab ${rightTab === "overview" ? "active" : ""}`}
                    onClick={() => setRightTab("overview")}
                  >
                    <Sparkles size={12} />
                    <span>Fit &amp; Styling</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === "pair"}
                    className={`trynow-panel-tab ${rightTab === "pair" ? "active" : ""}`}
                    onClick={() => setRightTab("pair")}
                  >
                    <Layers size={12} />
                    <span>Pair Pieces ({products.length})</span>
                  </button>
                </div>

                {/* Scrollable Panel Content */}
                <div className="trynow-panel-scroll">
                  {rightTab === "overview" ? (
                    <div className="trynow-overview-stack">
                      {/* Piece Price & Wishlist Row */}
                      <div className="trynow-meta-row">
                        <div>
                          <span className="eyebrow">{activeProduct.category}</span>
                          <div className="trynow-price-line">
                            <strong>₹{activeProduct.price.toLocaleString("en-IN")}</strong>
                            {activeProduct.originalPrice && (
                              <del>₹{activeProduct.originalPrice.toLocaleString("en-IN")}</del>
                            )}
                            <span className="trynow-rating-tag">
                              ★ {activeProduct.rating.toFixed(1)} ({activeProduct.reviewCount})
                            </span>
                          </div>
                        </div>

                        <div className="trynow-mini-actions">
                          <button
                            type="button"
                            className={`trynow-icon-pill ${isLiked ? "liked" : ""}`}
                            onClick={() => toggleWishlist(activeProduct.id)}
                            aria-label={isLiked ? "Remove from wishlist" : "Save to wishlist"}
                            title="Wishlist"
                          >
                            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
                          </button>
                          <Link
                            href={`/product/${activeProduct.slug}`}
                            onClick={onClose}
                            className="trynow-link-pill"
                          >
                            <span>Full Page</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        </div>
                      </div>

                      <p className="trynow-description">{activeProduct.description}</p>

                      {/* Size Selector + Inline Size Fit Guide */}
                      <div className="trynow-section-block">
                        <div className="trynow-block-head">
                          <span className="eyebrow">Select Size · {currentSize}</span>
                          <button
                            type="button"
                            className="trynow-fitguide-toggle"
                            onClick={() => setShowFitGuide((v) => !v)}
                            aria-expanded={showFitGuide}
                          >
                            <Ruler size={11} />
                            <span>{showFitGuide ? "Hide Size Guide" : "Size Guide"}</span>
                          </button>
                        </div>
                        <div className="sizes">
                          {activeProduct.sizes.map((size) => (
                            <button
                              key={size}
                              type="button"
                              className={currentSize === size ? "selected" : ""}
                              onClick={() => handleSelectSize(size)}
                              aria-pressed={currentSize === size}
                            >
                              {size}
                            </button>
                          ))}
                        </div>

                        {showFitGuide && (
                          <div className="trynow-fitguide-card">
                            <span className="eyebrow" style={{ marginBottom: "8px" }}>
                              {activeProduct.slot === "bottom"
                                ? "Trousers & Denim Fit Reference"
                                : "Outerwear & Tops Fit Reference"}
                            </span>
                            {activeProduct.slot === "bottom" ? (
                              <table>
                                <thead>
                                  <tr>
                                    <th>Size</th>
                                    <th>Waist</th>
                                    <th>Hip</th>
                                    <th>Inseam</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {SIZE_CHART.bottom.map((row) => (
                                    <tr key={row.size}>
                                      <td>{row.size}</td>
                                      <td>{row.waist}</td>
                                      <td>{row.hip}</td>
                                      <td>{row.inseam}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <table>
                                <thead>
                                  <tr>
                                    <th>Size</th>
                                    <th>Chest</th>
                                    <th>Shoulder</th>
                                    <th>Length</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {SIZE_CHART.upper.map((row) => (
                                    <tr key={row.size}>
                                      <td>{row.size}</td>
                                      <td>{row.chest}</td>
                                      <td>{row.shoulder}</td>
                                      <td>{row.length}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Craft & Materials */}
                      {activeProduct.materials && activeProduct.materials.length > 0 && (
                        <div className="trynow-section-block">
                          <span className="eyebrow" style={{ marginBottom: "8px" }}>
                            Craft &amp; Composition
                          </span>
                          <ul className="trynow-materials-list">
                            {activeProduct.materials.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Look Composition Slots */}
                      <div className="trynow-section-block">
                        <div className="trynow-block-head">
                          <span className="eyebrow">
                            Look Slots · {equippedProducts.length} Equipped · ₹
                            {lookTotal.toLocaleString("en-IN")}
                          </span>
                          <button
                            type="button"
                            className="trynow-fitguide-toggle"
                            onClick={() => setRightTab("pair")}
                          >
                            + Add / Swap Piece
                          </button>
                        </div>
                        <div className="trynow-slot-list">
                          {SLOT_ORDER.map(({ slot, label }) => {
                            const item = outfit[slot];
                            const isStage = item && item.id === activeProduct.id;
                            return (
                              <div
                                key={slot}
                                className={`trynow-slot-row ${isStage ? "is-stage" : ""} ${
                                  !item ? "is-empty" : ""
                                }`}
                              >
                                <span className="slot-label mono">{label}</span>
                                {item ? (
                                  <>
                                    <button
                                      type="button"
                                      className="slot-item-btn"
                                      onClick={() => setActivePreviewProduct(item)}
                                    >
                                      <img src={item.cardImageUrl} alt={item.name} />
                                      <div>
                                        <strong>{item.name}</strong>
                                        <span>
                                          {item.color} · ₹{item.price.toLocaleString("en-IN")}
                                        </span>
                                      </div>
                                    </button>
                                    <button
                                      type="button"
                                      className="slot-remove-btn"
                                      onClick={() => unequip(slot)}
                                      aria-label={`Remove ${item.name} from ${label}`}
                                      title="Remove from look"
                                    >
                                      ×
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    className="slot-empty-btn"
                                    onClick={() => {
                                      setPairSlot(slot);
                                      setRightTab("pair");
                                    }}
                                  >
                                    Select {label.toLowerCase()} piece →
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* ── TAB 2: Pair With Look Catalog Browser ── */
                    <div className="trynow-pair-browser">
                      <div className="trynow-pair-search">
                        <Search size={14} strokeWidth={1.6} />
                        <input
                          type="search"
                          value={pairQuery}
                          onChange={(e) => setPairQuery(e.target.value)}
                          placeholder="Search garments, fabrics, colors…"
                          aria-label="Search garments to pair"
                        />
                        {pairQuery && (
                          <button
                            type="button"
                            onClick={() => setPairQuery("")}
                            aria-label="Clear search"
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      <div className="trynow-pair-filters">
                        {(
                          [
                            { id: "all", label: "All" },
                            { id: "outerwear", label: "Outerwear" },
                            { id: "top", label: "Tops" },
                            { id: "bottom", label: "Bottoms" },
                          ] as { id: "all" | OutfitSlot; label: string }[]
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            className={`filter-pill ${pairSlot === f.id ? "selected" : ""}`}
                            onClick={() => setPairSlot(f.id)}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="trynow-pair-grid">
                        {filteredPairCatalog.map((item) => {
                          const equipped = equippedProducts.some((e) => e.id === item.id);
                          const onStage = item.id === activeProduct.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className={`trynow-pair-card ${equipped ? "equipped" : ""} ${
                                onStage ? "on-stage" : ""
                              }`}
                              onClick={() => handleEquipAndPreview(item)}
                            >
                              <div className="pair-thumb">
                                <img src={item.cardImageUrl} alt={item.name} loading="lazy" />
                                {onStage && <span className="pair-tag">On Stage</span>}
                              </div>
                              <div className="pair-info">
                                <strong>{item.name}</strong>
                                <span>
                                  {item.color} · ₹{item.price.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                        {filteredPairCatalog.length === 0 && (
                          <div className="trynow-pair-empty">
                            <p>No pieces match &ldquo;{pairQuery}&rdquo;.</p>
                            <button
                              type="button"
                              className="button"
                              onClick={() => {
                                setPairQuery("");
                                setPairSlot("all");
                              }}
                            >
                              Reset filters
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Pinned Bottom Action Bar (Always Visible!) ── */}
                <div className="trynow-action-dock">
                  {addedFeedback && (
                    <div className="trynow-feedback-banner" role="status">
                      <Check size={13} strokeWidth={2} />
                      <span>{addedFeedback}</span>
                      <Link href="/cart" onClick={onClose}>
                        View Bag →
                      </Link>
                    </div>
                  )}

                  <div className="trynow-dock-row">
                    <button
                      type="button"
                      className="button primary trynow-add-primary"
                      onClick={handleAddSingleToBag}
                    >
                      <ShoppingBag size={14} strokeWidth={1.6} />
                      <span>
                        Add Piece ({currentSize}) · ₹
                        {activeProduct.price.toLocaleString("en-IN")}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`button trynow-save-btn ${savedFeedback ? "saved" : ""}`}
                      onClick={handleSaveLook}
                      title="Save this outfit look"
                    >
                      {savedFeedback ? <Check size={13} /> : <Bookmark size={13} />}
                      <span>{savedFeedback ? "Saved" : "Save Look"}</span>
                    </button>
                  </div>

                  {equippedProducts.length > 1 && (
                    <button
                      type="button"
                      className="button trynow-add-look"
                      onClick={handleAddCompleteLook}
                    >
                      <ShoppingBag size={13} strokeWidth={1.6} />
                      <span>
                        Add Complete Look ({equippedProducts.length} pieces) · ₹
                        {lookTotal.toLocaleString("en-IN")}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
