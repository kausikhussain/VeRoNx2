"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  RotateCcw,
  ShoppingBag,
  Check,
  Bookmark,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Mannequin } from "./Mannequin";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useCartStore } from "@/store/cartStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import type { Product } from "@/types";

export function FittingRoom() {
  const {
    outfit,
    activePreviewProduct,
    setActivePreviewProduct,
    resetOutfit,
    unequip,
    savedLooks,
    saveCurrentLook,
    loadSavedLook,
    deleteSavedLook,
  } = useWardrobeStore();
  const addItem = useCartStore((s) => s.addItem);
  const { openTryNow } = useTryNow();

  const [addedNotice, setAddedNotice] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const savedCloseBtnRef = useRef<HTMLButtonElement>(null);

  const look = Object.values(outfit).filter(Boolean) as Product[];
  const count = look.length;
  const total = look.reduce((sum, p) => sum + p.price, 0);

  useEffect(() => {
    if (!savedDrawerOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => savedCloseBtnRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSavedDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      if (prevFocus && document.body.contains(prevFocus)) {
        prevFocus.focus();
      }
    };
  }, [savedDrawerOpen]);

  const addCompleteLook = () => {
    if (look.length === 0) return;
    look.forEach((p) => addItem(p));
    setAddedNotice(true);
    window.setTimeout(() => setAddedNotice(false), 2400);
  };

  const handleSaveLook = () => {
    if (count === 0) return;
    saveCurrentLook();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <aside className="fitting-room" aria-label="Virtual Fitting Studio">
      {/* ── Studio Header ───────────────────────────────────── */}
      <div className="fit-head">
        <div>
          <span className="eyebrow">Virtual Styling Studio</span>
          <div className="fit-title">
            <span className="live-dot" />
            Live Preview
          </div>
        </div>
        <div className="fit-head-right">
          {savedLooks.length > 0 && (
            <button
              type="button"
              className="saved-looks-trigger"
              onClick={() => setSavedDrawerOpen(true)}
              title="View saved looks"
            >
              <Bookmark size={11} strokeWidth={1.6} />
              <span>Saved ({savedLooks.length})</span>
            </button>
          )}
          <span className="fit-count">
            {count === 0
              ? "Awaiting Selection"
              : `${String(count).padStart(2, "0")} ${count === 1 ? "PIECE" : "PIECES"}`}
          </span>
        </div>
      </div>

      {/* ── Cinematic Model Stage ───────────────────────────── */}
      <div className="studio-shell">
        <div className="studio-glow" />
        <div className="model-stage">
          <Mannequin />
        </div>
      </div>

      {/* ── Compact Look Summary ────────────────────────────── */}
      {count > 0 && (
        <div className="look-summary">
          <div className="look-header">
            <span className="eyebrow">
              Your Look · {count} {count === 1 ? "piece" : "pieces"} · ₹
              {total.toLocaleString("en-IN")}
            </span>
            <div className="look-header-actions">
              <button
                type="button"
                className="save-look-btn"
                onClick={handleSaveLook}
                title="Save this outfit configuration"
              >
                {savedNotice ? (
                  <>
                    <Check size={11} strokeWidth={2} />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark size={11} strokeWidth={1.5} />
                    <span>Save Look</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="start-over"
                onClick={resetOutfit}
                title="Reset to empty studio"
              >
                <RotateCcw size={10} strokeWidth={1.5} />
                <span>Start over</span>
              </button>
            </div>
          </div>

          <div className="outfit-chips">
            {look.map((product) => {
              const isPreviewed = activePreviewProduct?.id === product.id;
              return (
                <div
                  key={product.id}
                  className={`chip ${isPreviewed ? "is-previewed" : ""}`}
                  title={`Click to preview ${product.name} on model`}
                >
                  <button
                    type="button"
                    className="chip-select-btn"
                    onClick={() => setActivePreviewProduct(product)}
                  >
                    <img src={product.cardImageUrl} alt={product.name} />
                    <span>{product.name}</span>
                  </button>
                  <button
                    type="button"
                    className="chip-remove-btn"
                    onClick={() => unequip(product.slot)}
                    title={`Remove ${product.name}`}
                    aria-label={`Remove ${product.name}`}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          <div className="look-footer-actions">
            <button
              type="button"
              className={`button add-look-btn ${addedNotice ? "added" : ""}`}
              onClick={addCompleteLook}
            >
              {addedNotice ? (
                <>
                  <Check size={13} strokeWidth={2} />
                  <span>Added to bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={13} strokeWidth={1.5} />
                  <span>Add look · ₹{total.toLocaleString("en-IN")}</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="button trynow-studio-btn"
              onClick={(e) =>
                openTryNow(activePreviewProduct || look[0], { trigger: e.currentTarget })
              }
              title="Open full Try Now studio"
            >
              <Sparkles size={12} strokeWidth={1.6} />
              <span>Try Now</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Saved Looks Drawer (Portaled cleanly to body) ───── */}
      {savedDrawerOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="saved-looks-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Saved Wardrobe Looks"
          >
            <div
              className="saved-looks-backdrop"
              onClick={() => setSavedDrawerOpen(false)}
            />
            <div className="saved-looks-panel" onClick={(e) => e.stopPropagation()}>
              <div className="saved-looks-header">
                <div>
                  <span className="eyebrow">Curated Wardrobe</span>
                  <h3 className="serif">Saved Looks ({savedLooks.length})</h3>
                </div>
                <button
                  ref={savedCloseBtnRef}
                  type="button"
                  className="close-btn"
                  onClick={() => setSavedDrawerOpen(false)}
                  aria-label="Close saved looks"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <div className="saved-looks-list">
                {savedLooks.length === 0 ? (
                  <p className="empty-saved-hint">
                    No saved looks yet. Use &ldquo;Save Look&rdquo; to store your outfit
                    combinations.
                  </p>
                ) : (
                  savedLooks.map((item) => {
                    const items = Object.values(item.outfit).filter(Boolean) as Product[];
                    return (
                      <div key={item.id} className="saved-look-card">
                        <div className="saved-look-meta">
                          <div>
                            <strong>{item.name}</strong>
                            <span className="date">
                              {item.date} · {items.length}{" "}
                              {items.length === 1 ? "piece" : "pieces"}
                            </span>
                          </div>
                          <span className="price">
                            ₹{item.totalPrice.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="saved-look-thumbs">
                          {items.map((prod) => (
                            <img
                              key={prod.id}
                              src={prod.cardImageUrl}
                              alt={prod.name}
                              title={prod.name}
                            />
                          ))}
                        </div>

                        <div className="saved-look-actions">
                          <button
                            type="button"
                            className="button primary restore-btn"
                            onClick={() => {
                              loadSavedLook(item.id);
                              setSavedDrawerOpen(false);
                            }}
                          >
                            <Sparkles size={11} strokeWidth={1.5} />
                            <span>Load in Studio</span>
                          </button>
                          <button
                            type="button"
                            className="button"
                            onClick={(e) => {
                              setSavedDrawerOpen(false);
                              openTryNow(items[0], {
                                lookProducts: items,
                                trigger: e.currentTarget,
                              });
                            }}
                          >
                            <span>Try Now</span>
                          </button>
                          <button
                            type="button"
                            className="delete-look-btn"
                            onClick={() => deleteSavedLook(item.id)}
                            title="Delete saved look"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={13} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </aside>
  );
}
