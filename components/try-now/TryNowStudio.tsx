"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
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
  Columns2,
  Heart,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
  Ruler,
  Search,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Move,
} from "lucide-react";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { products } from "@/data/products";
import type { OutfitSlot, Product } from "@/types";
import type { TryNowStageView } from "./TryNowContext";

type StudioTab = "overview" | "pair";
type AssetStatus = "ready" | "loading" | "error";
type CompareLayout = "wipe" | "side";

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

function fitNoteForSlot(slot: OutfitSlot): string {
  if (slot === "bottom") {
    return "Cut with relaxed architectural leg volume and standard tailored waist grading.";
  }
  if (slot === "top") {
    return "Proportioned to drape cleanly solo or layer smoothly under tailored outerwear.";
  }
  return "Engineered with room across chest and shoulders to layer over knitwear cleanly.";
}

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
  const [compareSplit, setCompareSplit] = useState(50);
  const [compareLayout, setCompareLayout] = useState<CompareLayout>("wipe");
  const zoomKey = `${sessionId}|${activeProduct.id}`;
  const [zoomState, setZoomState] = useState<{
    key: string;
    zoomed: boolean;
    x: number;
    y: number;
  }>({ key: zoomKey, zoomed: false, x: 50, y: 36 });
  const zoomed = zoomState.key === zoomKey ? zoomState.zoomed : false;
  const panPercent =
    zoomState.key === zoomKey ? { x: zoomState.x, y: zoomState.y } : { x: 50, y: 36 };

  const setZoomed = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setZoomState((prev) => {
        const curZoom = prev.key === zoomKey ? prev.zoomed : false;
        const val = typeof next === "function" ? next(curZoom) : next;
        return { key: zoomKey, zoomed: val, x: 50, y: 36 };
      });
    },
    [zoomKey]
  );

  const [mobileStageExpanded, setMobileStageExpanded] = useState(false);
  const [detailLightboxState, setDetailLightboxState] = useState<{
    key: string;
    index: number | null;
  }>({ key: zoomKey, index: null });
  const activeDetailIndex =
    detailLightboxState.key === zoomKey ? detailLightboxState.index : null;
  const setActiveDetailIndex = useCallback(
    (next: number | null | ((prev: number | null) => number | null)) => {
      setDetailLightboxState((prev) => {
        const curIdx = prev.key === zoomKey ? prev.index : null;
        const val = typeof next === "function" ? next(curIdx) : next;
        return { key: zoomKey, index: val };
      });
    },
    [zoomKey]
  );

  const [failedDetails, setFailedDetails] = useState<Record<string, boolean>>({});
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
  const isScrubbingRef = useRef(false);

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

  // Asynchronous double-buffer decode pipeline
  useEffect(() => {
    if (!isOpen) {
      lastAttemptKeyRef.current = "";
      return;
    }

    if (viewMode === "details") return;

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
    setAnnouncement(`Now previewing ${activeProduct.name}.`);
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
        if (activeDetailIndex !== null) {
          setActiveDetailIndex(null);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [isOpen, onClose, activeDetailIndex, setActiveDetailIndex]);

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
    setRetryToken(0);
    setAnnouncement(`Equipped ${item.name} in ${item.slot} slot.`);
  };

  const handleRetryImage = () => {
    lastAttemptKeyRef.current = "";
    setLayerState((prev) => ({
      ...prev,
      status: "loading",
    }));
    setRetryToken((t) => t + 1);
  };

  const updatePanFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100));
    setZoomState({ key: zoomKey, zoomed: true, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
  };

  const updateSplitFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0) return;
    const pct = ((e.clientX - r.left) / r.width) * 100;
    setCompareSplit(Math.round(Math.max(8, Math.min(92, pct))));
  };

  const filteredPairCatalog = useMemo(() => {
    const q = pairQuery.trim().toLowerCase();
    return products.filter((p) => {
      const slotOk = pairSlot === "all" || p.slot === pairSlot;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.color || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.materials?.some((m) => m.toLowerCase().includes(q));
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
            initial={prefersReducedMotion ? { opacity: 0, y: 0 } : { y: "100dvh", opacity: 0.99 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0, y: 0 } : { y: "100dvh", opacity: 0.98 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.52, ease: [0.16, 1, 0.3, 1] }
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
            <motion.div
              className="trynow-header"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { delay: 0.08, duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
            >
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
                      { id: "model", label: "On Model", mobileLabel: "Model" },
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
                      aria-label={mode.label}
                      className={`trynow-view-pill ${viewMode === mode.id ? "active" : ""}`}
                      onClick={() => {
                        onViewModeChange(mode.id);
                        setZoomed(false);
                        setActiveDetailIndex(null);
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
            </motion.div>

            {/* Stage 4: Main Two-Column / Responsive Body */}
            <motion.div
              className="trynow-body"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { delay: 0.14, duration: 0.34, ease: [0.22, 1, 0.36, 1] }
              }
            >
              {/* ── LEFT COLUMN: Pinned Visual Fitting Stage ─────── */}
              <div
                className={`trynow-stage-col ${mobileStageExpanded ? "is-mobile-expanded" : ""}`}
              >
                <div className="trynow-stage-frame">
                  {/* Dedicated Top Studio Toolbar (Zero head overlap) */}
                  <div className="trynow-stage-toolbar">
                    <span className="hud-badge">
                      <CheckCircle2 size={11} className="hud-icon" strokeWidth={2} />
                      <span className="hud-label-desktop">
                        {viewMode === "model" && "Verified Model Outfit"}
                        {viewMode === "garment" && "Studio Garment Packshot"}
                        {viewMode === "compare" && "Garment vs Model"}
                        {viewMode === "details" && "Macro Craft & Weave"}
                      </span>
                      <span className="hud-label-mobile">
                        {viewMode === "model" && "Model 1:1"}
                        {viewMode === "garment" && "Garment"}
                        {viewMode === "compare" && "Split"}
                        {viewMode === "details" && "Craft"}
                      </span>
                    </span>

                    <div className="trynow-stage-tools">
                      {(viewMode === "model" || viewMode === "garment") && (
                        <button
                          type="button"
                          className={`trynow-tool-btn ${zoomed ? "active" : ""}`}
                          onClick={() => {
                            setZoomed((z) => !z);
                          }}
                          aria-pressed={zoomed}
                          title={zoomed ? "Reset magnification" : "Inspect silhouette at 2×"}
                        >
                          {zoomed ? <ZoomOut size={12} /> : <ZoomIn size={12} />}
                          <span>{zoomed ? "Reset 1×" : "Zoom 2×"}</span>
                        </button>
                      )}

                      {viewMode === "compare" && (
                        <button
                          type="button"
                          className={`trynow-tool-btn ${compareLayout === "side" ? "active" : ""}`}
                          onClick={() =>
                            setCompareLayout((m) => (m === "wipe" ? "side" : "wipe"))
                          }
                          title="Switch between Wipe Overlay and Side-by-Side 1:1"
                        >
                          {compareLayout === "wipe" ? (
                            <>
                              <Columns2 size={12} />
                              <span>1:1 Side</span>
                            </>
                          ) : (
                            <>
                              <SlidersHorizontal size={12} />
                              <span>Wipe</span>
                            </>
                          )}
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
                          title="Isolate active piece on stage"
                        >
                          <RotateCcw size={11} />
                          <span>Isolate</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="trynow-tool-btn trynow-mobile-expand-btn"
                        onClick={() => setMobileStageExpanded((v) => !v)}
                        aria-label={
                          mobileStageExpanded ? "Compact stage height" : "Expand stage height"
                        }
                        title={mobileStageExpanded ? "Compact stage" : "Expand stage"}
                      >
                        {mobileStageExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                      </button>
                    </div>
                  </div>

                  {/* Visual Stage Canvas Container */}
                  <div
                    className={`trynow-stage-viewport ${
                      assetStatus === "error" && viewMode !== "details" ? "is-errored" : ""
                    }`}
                  >
                    {/* Loading Overlay */}
                    {assetStatus === "loading" && viewMode !== "details" && (
                      <div className="trynow-loading-pill" role="status" aria-live="polite">
                        <span className="trynow-spinner" />
                        <span>Decoding verified studio frame…</span>
                      </div>
                    )}

                    {/* Error State (Clears previous stale image + offers Garment fallback & Retry) */}
                    {assetStatus === "error" && viewMode !== "details" ? (
                      <div className="trynow-error-state" role="alert">
                        <AlertCircle size={24} />
                        <strong>Verified studio frame failed to load</strong>
                        <p>
                          Check your network connection, retry loading this frame, or inspect the
                          garment packshot directly.
                        </p>
                        <div className="trynow-error-actions">
                          <button type="button" className="button primary" onClick={handleRetryImage}>
                            <RefreshCw size={13} />
                            <span>Retry Load</span>
                          </button>
                          {viewMode === "model" && (
                            <button
                              type="button"
                              className="button"
                              onClick={() => {
                                onViewModeChange("garment");
                                setRetryToken((t) => t + 1);
                              }}
                            >
                              <span>View Garment Plate</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        {viewMode === "model" && (
                          <div
                            className={`trynow-portrait-stage ${zoomed ? "is-zoomed" : ""}`}
                            onPointerMove={updatePanFromPointer}
                            onClick={() => {
                              if (!zoomed) setZoomed(true);
                            }}
                          >
                            <div
                              className="trynow-aspect-frame"
                              style={
                                zoomed
                                  ? {
                                      transform: "scale(2)",
                                      transformOrigin: `${panPercent.x}% ${panPercent.y}%`,
                                    }
                                  : undefined
                              }
                            >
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
                                  initial={
                                    prefersReducedMotion
                                      ? { opacity: 0 }
                                      : { opacity: 0, scale: 0.99 }
                                  }
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={
                                    prefersReducedMotion
                                      ? { duration: 0.01 }
                                      : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                                  }
                                  onAnimationComplete={handleCrossfadeComplete}
                                />
                              )}
                            </div>

                            {zoomed && (
                              <span className="trynow-zoom-hint mono">
                                <Move size={11} />
                                <span>2× Inspect · Move cursor / drag</span>
                              </span>
                            )}
                          </div>
                        )}

                        {viewMode === "garment" && (
                          <div
                            className={`trynow-portrait-stage ${zoomed ? "is-zoomed" : ""}`}
                            onPointerMove={updatePanFromPointer}
                            onClick={() => {
                              if (!zoomed) setZoomed(true);
                            }}
                          >
                            <div
                              className="trynow-aspect-frame"
                              style={
                                zoomed
                                  ? {
                                      transform: "scale(2)",
                                      transformOrigin: `${panPercent.x}% ${panPercent.y}%`,
                                    }
                                  : undefined
                              }
                            >
                              <img
                                src={withRetry(activeProduct.cardImageUrl)}
                                alt={`${activeProduct.name} studio packshot`}
                                className="trynow-stage-img base"
                                draggable={false}
                              />
                            </div>
                            {zoomed && (
                              <span className="trynow-zoom-hint mono">
                                <Move size={11} />
                                <span>2× Inspect · Move cursor / drag</span>
                              </span>
                            )}
                          </div>
                        )}

                        {viewMode === "compare" && (
                          compareLayout === "wipe" ? (
                            <div className="trynow-compare-outer">
                              <div
                                className="trynow-compare-wrap"
                                onPointerDown={(e) => {
                                  isScrubbingRef.current = true;
                                  e.currentTarget.setPointerCapture(e.pointerId);
                                  updateSplitFromPointer(e);
                                }}
                                onPointerMove={(e) => {
                                  if (!isScrubbingRef.current) return;
                                  updateSplitFromPointer(e);
                                }}
                                onPointerUp={() => {
                                  isScrubbingRef.current = false;
                                }}
                                onPointerCancel={() => {
                                  isScrubbingRef.current = false;
                                }}
                              >
                                {/* Right base: Normalized 4:5 On Model */}
                                <div className="trynow-compare-layer model-side">
                                  <img
                                    src={withRetry(activeStageProduct.outfitImageUrl)}
                                    alt={`${activeStageProduct.name} on model`}
                                    draggable={false}
                                  />
                                  <span className="compare-label right">On Model</span>
                                </div>
                                {/* Left clipped: Normalized 4:5 Studio Garment */}
                                <div
                                  className="trynow-compare-layer garment-side"
                                  style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                                >
                                  <img
                                    src={withRetry(activeStageProduct.cardImageUrl)}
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
                                  min={8}
                                  max={92}
                                  value={compareSplit}
                                  onChange={(e) => setCompareSplit(Number(e.target.value))}
                                  className="trynow-compare-range"
                                  aria-label="Compare studio garment and model look"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="trynow-compare-sidebyside">
                              <figure className="compare-dual-card">
                                <span className="compare-label-top mono">01 · Garment</span>
                                <img
                                  src={withRetry(activeStageProduct.cardImageUrl)}
                                  alt={`${activeStageProduct.name} studio packshot`}
                                />
                              </figure>
                              <figure className="compare-dual-card">
                                <span className="compare-label-top mono">02 · On Model</span>
                                <img
                                  src={withRetry(activeStageProduct.outfitImageUrl)}
                                  alt={`${activeStageProduct.name} worn on model`}
                                />
                              </figure>
                            </div>
                          )
                        )}

                        {viewMode === "details" && (
                          activeDetailIndex !== null && detailCrops[activeDetailIndex] ? (
                            <div className="trynow-detail-lightbox">
                              <div className="detail-lightbox-bar">
                                <button
                                  type="button"
                                  className="detail-back-btn"
                                  onClick={() => setActiveDetailIndex(null)}
                                >
                                  <ChevronLeft size={13} />
                                  <span>All 3 Details</span>
                                </button>
                                <span className="mono detail-counter">
                                  0{activeDetailIndex + 1} / 0{detailCrops.length}
                                </span>
                                <div className="detail-nav-arrows">
                                  <button
                                    type="button"
                                    aria-label="Previous craft detail"
                                    onClick={() =>
                                      setActiveDetailIndex((i) =>
                                        i === null
                                          ? 0
                                          : (i - 1 + detailCrops.length) % detailCrops.length
                                      )
                                    }
                                  >
                                    <ChevronLeft size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Next craft detail"
                                    onClick={() =>
                                      setActiveDetailIndex((i) =>
                                        i === null ? 0 : (i + 1) % detailCrops.length
                                      )
                                    }
                                  >
                                    <ChevronRight size={14} />
                                  </button>
                                </div>
                              </div>
                              <div className="detail-lightbox-imgwrap">
                                <img
                                  src={detailCrops[activeDetailIndex]}
                                  alt={`${activeProduct.name} macro detail ${
                                    activeDetailIndex + 1
                                  }`}
                                />
                              </div>
                              <div className="detail-lightbox-caption">
                                <span className="mono">
                                  0{activeDetailIndex + 1} · Macro Inspection
                                </span>
                                <strong>
                                  {activeProduct.materials?.[activeDetailIndex] ||
                                    "Atelier Construction"}
                                </strong>
                              </div>
                            </div>
                          ) : (
                            <div className="trynow-details-grid">
                              {detailCrops.length > 0 ? (
                                detailCrops.map((src, idx) => {
                                  const isTileErr = failedDetails[src];
                                  return (
                                    <button
                                      key={src}
                                      type="button"
                                      className="trynow-detail-tile"
                                      onClick={() => {
                                        if (!isTileErr) setActiveDetailIndex(idx);
                                      }}
                                      aria-label={`Inspect ${
                                        activeProduct.materials?.[idx] || `detail ${idx + 1}`
                                      } full screen`}
                                    >
                                      {isTileErr ? (
                                        <div className="detail-tile-error">
                                          <AlertCircle size={16} />
                                          <span>Detail unavailable</span>
                                        </div>
                                      ) : (
                                        <img
                                          src={src}
                                          alt={`${activeProduct.name} craft detail ${idx + 1}`}
                                          loading="eager"
                                          onError={() =>
                                            setFailedDetails((prev) => ({ ...prev, [src]: true }))
                                          }
                                        />
                                      )}
                                      <div className="detail-tile-caption">
                                        <span className="mono">0{idx + 1}</span>
                                        <span className="detail-cap-text">
                                          {activeProduct.materials?.[idx] ||
                                            "Atelier Construction"}
                                        </span>
                                        <span className="detail-cap-zoom mono">Inspect →</span>
                                      </div>
                                    </button>
                                  );
                                })
                              ) : (
                                <div className="trynow-portrait-stage">
                                  <div className="trynow-aspect-frame">
                                    <img
                                      src={activeProduct.cardImageUrl}
                                      alt={activeProduct.name}
                                      className="trynow-stage-img base"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </>
                    )}
                  </div>

                  {/* Dedicated Bottom Multi-Piece Bar (Outside stage photo bounds) */}
                  {equippedProducts.length > 0 && (
                    <div className="trynow-stage-footer">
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
                  )}
                </div>
              </div>

              {/* ── RIGHT COLUMN: Atelier Controls, Sizing & Pairing ── */}
              <div className="trynow-panel-col">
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
                          <span className="eyebrow">
                            {activeProduct.category} · {activeProduct.color}
                          </span>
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

                      {/* Size Selector + Highlighted Size Chart */}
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
                        <p className="trynow-fit-note">{fitNoteForSlot(activeProduct.slot)}</p>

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
                                    <tr
                                      key={row.size}
                                      className={
                                        currentSize === row.size ? "is-selected-row" : ""
                                      }
                                    >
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
                                    <tr
                                      key={row.size}
                                      className={
                                        currentSize === row.size ? "is-selected-row" : ""
                                      }
                                    >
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
                          <div className="trynow-block-head">
                            <span className="eyebrow">Craft &amp; Composition</span>
                            {detailCrops.length > 0 && viewMode !== "details" && (
                              <button
                                type="button"
                                className="trynow-fitguide-toggle"
                                onClick={() => onViewModeChange("details")}
                              >
                                <span>Inspect Macro Weave →</span>
                              </button>
                            )}
                          </div>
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
                      {/* Compact Live 3-Slot Summary Strip */}
                      <div className="trynow-pair-look-strip">
                        {SLOT_ORDER.map(({ slot, label }) => {
                          const slotItem = outfit[slot];
                          const isStage = slotItem?.id === activeProduct.id;
                          return (
                            <button
                              key={slot}
                              type="button"
                              className={`pair-strip-slot ${slotItem ? "filled" : ""} ${
                                isStage ? "on-stage" : ""
                              }`}
                              onClick={() => {
                                if (slotItem) {
                                  setActivePreviewProduct(slotItem);
                                } else {
                                  setPairSlot(slot);
                                }
                              }}
                              title={
                                slotItem
                                  ? `${label}: ${slotItem.name}`
                                  : `Filter ${label} pieces`
                              }
                            >
                              {slotItem ? (
                                <img src={slotItem.cardImageUrl} alt={slotItem.name} />
                              ) : (
                                <span className="strip-empty-dot">+</span>
                              )}
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>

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
                            <div
                              key={item.id}
                              className={`trynow-pair-card ${equipped ? "equipped" : ""} ${
                                onStage ? "on-stage" : ""
                              }`}
                            >
                              <button
                                type="button"
                                className="pair-card-select"
                                onClick={() => handleEquipAndPreview(item)}
                              >
                                <div className="pair-thumb">
                                  <img
                                    src={item.cardImageUrl}
                                    alt={item.name}
                                    loading="lazy"
                                  />
                                </div>
                                <div className="pair-info">
                                  <div className="pair-info-badges">
                                    <span className="pair-slot-cat mono">{item.slot}</span>
                                    {onStage ? (
                                      <span className="pair-status-tag is-stage">On Stage</span>
                                    ) : equipped ? (
                                      <span className="pair-status-tag is-inlook">In Look</span>
                                    ) : null}
                                  </div>
                                  <strong>{item.name}</strong>
                                  <span>
                                    {item.color} · ₹{item.price.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </button>
                              {equipped && (
                                <button
                                  type="button"
                                  className="pair-unequip-btn"
                                  onClick={() => unequip(item.slot)}
                                  aria-label={`Remove ${item.name} from look`}
                                  title="Remove from look"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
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

                {/* ── Pinned Bottom Action Bar (Always Visible) ── */}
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
