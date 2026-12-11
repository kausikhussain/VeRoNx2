"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, RotateCcw, Layers, Maximize2 } from "lucide-react";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import { assetManifest } from "@/data/manifest";
import type { Product } from "@/types";

export function Mannequin() {
  const prefersReducedMotion = useReducedMotion();
  const { openTryNow } = useTryNow();

  const outfit = useWardrobeStore((state) => state.outfit);
  const activePreviewProduct = useWardrobeStore((state) => state.activePreviewProduct);
  const setActivePreviewProduct = useWardrobeStore((state) => state.setActivePreviewProduct);
  const resetOutfit = useWardrobeStore((state) => state.resetOutfit);

  const equippedProducts = useMemo(
    () => Object.values(outfit).filter(Boolean) as Product[],
    [outfit]
  );
  const hasSelection = equippedProducts.length > 0;

  const targetProduct =
    activePreviewProduct ||
    (hasSelection ? equippedProducts[equippedProducts.length - 1] : null);

  // Double-buffering state (updated only in async callbacks)
  const [layerState, setLayerState] = useState<{
    current: Product | null;
    incoming: Product | null;
  }>({
    current: targetProduct,
    incoming: null,
  });

  const requestIdRef = useRef(0);
  const lastTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!targetProduct) {
      lastTargetIdRef.current = null;
      requestIdRef.current++;
      return;
    }

    if (lastTargetIdRef.current === targetProduct.id) {
      return;
    }
    lastTargetIdRef.current = targetProduct.id;

    const reqId = ++requestIdRef.current;
    let cancelled = false;
    const img = new window.Image();
    img.src = targetProduct.outfitImageUrl;

    const onReady = () => {
      if (cancelled || requestIdRef.current !== reqId) return;
      setLayerState((prev) => {
        if (!prev.current) {
          return { current: targetProduct, incoming: null };
        }
        return { current: prev.current, incoming: targetProduct };
      });
    };

    if (typeof img.decode === "function") {
      img.decode().then(onReady).catch(onReady);
    } else {
      img.onload = onReady;
      img.onerror = onReady;
    }

    return () => {
      cancelled = true;
    };
  }, [targetProduct]);

  const handleCrossfadeComplete = useCallback(() => {
    setLayerState((prev) =>
      prev.incoming ? { current: prev.incoming, incoming: null } : prev
    );
  }, []);

  const currentProduct = targetProduct ? layerState.current || targetProduct : null;
  const incomingProduct = targetProduct ? layerState.incoming : null;
  const activeDisplay = incomingProduct || currentProduct;

  return (
    <div className="studio-stage-inner">
      <AnimatePresence mode="wait">
        {!activeDisplay ? (
          <motion.div
            key="empty-state"
            className="studio-empty-state"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="studio-crosshairs" aria-hidden="true">
              <span className="ch ch-tl">+</span>
              <span className="ch ch-tr">+</span>
              <span className="ch ch-bl">+</span>
              <span className="ch ch-br">+</span>
            </div>

            <div className="empty-silhouette-wrap">
              <svg
                className="empty-silhouette-icon"
                viewBox="0 0 100 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M50 20 C46 20 42 24 46 28 C49 31 52 32 50 38 L18 56 C14 58 14 62 18 64 L82 64 C86 62 86 58 82 56 L50 38"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.35"
                />
                <circle cx="50" cy="18" r="4" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
                <path
                  d="M30 64 L34 105 C35 108 37 110 40 110 L60 110 C63 110 65 108 66 105 L70 64"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.2"
                />
              </svg>
              <div className="empty-glow-spot" />
            </div>

            <div className="empty-copy">
              <span className="eyebrow">Virtual Fitting Studio</span>
              <h2 className="serif">Build your look</h2>
              <p>
                Click any piece in Essentials to stage it live, or launch Try Now for full-screen
                split comparison &amp; macro craft inspection.
              </p>
              <button
                type="button"
                className="button primary empty-trynow-cta"
                onClick={(e) => openTryNow(null, { trigger: e.currentTarget })}
              >
                Open Try Now Studio
              </button>
            </div>
          </motion.div>
        ) : (
          <div key="active-stage" className="studio-model-container">
            {/* Clean Dedicated Top Chrome Bar (never overlaps model head) */}
            <div className="studio-chrome-top">
              <div className="hud-badge">
                <CheckCircle2 size={11} className="hud-icon" strokeWidth={2} />
                <span>Verified 1:1 · {activeDisplay.category}</span>
              </div>
              <div className="studio-chrome-actions">
                <button
                  type="button"
                  className="hud-expand-btn"
                  onClick={(e) => openTryNow(activeDisplay, { trigger: e.currentTarget })}
                  title="Open full Try Now studio"
                  aria-label="Open full Try Now studio"
                >
                  <Maximize2 size={11} strokeWidth={1.6} />
                  <span>Try Now</span>
                </button>
                <button
                  type="button"
                  className="hud-reset-btn"
                  onClick={resetOutfit}
                  title="Reset outfit"
                  aria-label="Reset current outfit"
                >
                  <RotateCcw size={11} strokeWidth={1.5} />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Clean Full-Bleed Portrait Canvas */}
            <div className="studio-model-frame">
              <div className="studio-portrait-box">
                {currentProduct && (
                  <img
                    key={`base-${currentProduct.id}`}
                    src={currentProduct.outfitImageUrl}
                    alt={`${currentProduct.name} Outfit`}
                    className="studio-model-img base-layer"
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    onError={(e) => {
                      const fallback = assetManifest.find(
                        (m) => m.id === currentProduct.id
                      )?.outfitUrl;
                      if (fallback && !e.currentTarget.src.endsWith(fallback)) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />
                )}

                {incomingProduct && (
                  <motion.img
                    key={`incoming-${incomingProduct.id}`}
                    src={incomingProduct.outfitImageUrl}
                    alt={`${incomingProduct.name} Outfit`}
                    className="studio-model-img incoming-layer"
                    draggable={false}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                    }
                    onAnimationComplete={handleCrossfadeComplete}
                  />
                )}
              </div>
            </div>

            {/* Dedicated Bottom Chrome Strip (never obscures model footwear) */}
            <div className="studio-chrome-bottom">
              {equippedProducts.length > 1 ? (
                <div className="multi-piece-bar">
                  <div className="multi-piece-label">
                    <Layers size={10} strokeWidth={1.5} />
                    <span>Stage:</span>
                  </div>
                  <div className="multi-piece-chips">
                    {equippedProducts.map((p) => {
                      const isActive = p.id === activeDisplay.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`piece-tab ${isActive ? "active" : ""}`}
                          onClick={() => setActivePreviewProduct(p)}
                          title={`Preview ${p.name}`}
                        >
                          <span className="piece-dot" />
                          <span>{p.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="single-piece-hud">
                  <span className="hud-eyebrow">Featuring</span>
                  <strong className="hud-title">{activeDisplay.name}</strong>
                  <span className="hud-color">
                    {activeDisplay.color} · ₹{activeDisplay.price.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
