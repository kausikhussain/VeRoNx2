"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Heart, ShoppingBag, Star, ArrowUpRight, Check, Columns2 } from "lucide-react";
import type { Product } from "@/types";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useTryNow } from "@/components/try-now/TryNowContext";

function HangerIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <path d="M12 7a2.5 2.5 0 0 1 2.5-2.5c1.38 0 2.5 1.12 2.5 2.5 0 1.25-.8 2-2 2.5L12 11" />
      <path d="M2.5 17.5L12 11l9.5 6.5" />
      <line x1="2.5" y1="17.5" x2="21.5" y2="17.5" />
    </svg>
  );
}

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { openTryNow } = useTryNow();
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const wishlistIds = useWishlistStore((state) => state.ids);
  const addItem = useCartStore((state) => state.addItem);
  const outfit = useWardrobeStore((state) => state.outfit);

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [angleMode, setAngleMode] = useState<Record<string, "garment" | "model">>({});
  const [added, setAdded] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const liked = product ? wishlistIds.includes(product.id) : false;
  const equipped = product
    ? Object.values(outfit).some((item) => item?.id === product.id)
    : false;

  const activeSize = product
    ? selectedSizes[product.id] || product.sizes[1] || product.sizes[0] || "M"
    : "M";

  const activeAngle = product ? angleMode[product.id] || "garment" : "garment";

  useEffect(() => {
    if (!product) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (prevFocus && document.body.contains(prevFocus)) {
        prevFocus.focus();
      }
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="quickview-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
        >
          <motion.div
            className="quickview-modal"
            onClick={(e) => e.stopPropagation()}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 18 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="quickview-close"
              onClick={onClose}
              aria-label="Close quick view"
            >
              <X size={18} strokeWidth={1.5} />
            </button>

            <div className="quickview-grid">
              <div className="quickview-image">
                <img
                  src={activeAngle === "model" ? product.outfitImageUrl : product.cardImageUrl}
                  alt={product.name}
                />
                {equipped && (
                  <span className="equipped-badge">
                    <span className="equipped-dot" />
                    In Current Look
                  </span>
                )}
                <div className="quickview-angle-switch">
                  <button
                    type="button"
                    className={activeAngle === "garment" ? "active" : ""}
                    onClick={() =>
                      setAngleMode((prev) => ({ ...prev, [product.id]: "garment" }))
                    }
                  >
                    Garment
                  </button>
                  <button
                    type="button"
                    className={activeAngle === "model" ? "active" : ""}
                    onClick={() =>
                      setAngleMode((prev) => ({ ...prev, [product.id]: "model" }))
                    }
                  >
                    <Columns2 size={10} />
                    <span>On Model</span>
                  </button>
                </div>
              </div>

              <div className="quickview-content">
                <span className="eyebrow">
                  {product.category} · {product.color}
                </span>
                <h2 className="serif quickview-title">{product.name}</h2>

                <div className="quickview-rating">
                  <div className="stars">
                    <Star size={11} fill="currentColor" strokeWidth={0} />
                    <span>{product.rating.toFixed(1)}</span>
                  </div>
                  <span className="review-count">({product.reviewCount} client reviews)</span>
                </div>

                <div className="quickview-price">
                  <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                  {product.originalPrice && (
                    <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
                  )}
                </div>

                <p className="quickview-description">{product.description}</p>

                {product.sizes && product.sizes.length > 0 && (
                  <div className="quickview-sizes">
                    <span
                      className="eyebrow"
                      style={{ fontSize: "8.5px", marginBottom: "8px" }}
                    >
                      Select Size · {activeSize}
                    </span>
                    <div className="sizes">
                      {product.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={activeSize === s ? "selected" : ""}
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product.id]: s }))
                          }
                          aria-pressed={activeSize === s}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="quickview-actions">
                  <button
                    type="button"
                    className={`button primary try-on-btn ${equipped ? "equipped" : ""}`}
                    onClick={() => {
                      const target = product;
                      const initialView = activeAngle === "garment" ? "garment" : "model";
                      onClose();
                      openTryNow(target, { initialView });
                    }}
                    aria-label={`Try Now: ${product.name}`}
                  >
                    <HangerIcon size={14} />
                    <span>Try Now</span>
                  </button>

                  <button
                    type="button"
                    className={`button add-bag-btn ${added ? "added" : ""}`}
                    onClick={() => {
                      addItem(product, activeSize);
                      setAdded(true);
                      window.setTimeout(() => {
                        setAdded(false);
                        onClose();
                      }, 700);
                    }}
                    aria-label={`Add ${product.name} size ${activeSize} to bag`}
                  >
                    {added ? <Check size={14} /> : <ShoppingBag size={14} strokeWidth={1.5} />}
                    <span>{added ? "Added" : `Add (${activeSize})`}</span>
                  </button>

                  <button
                    type="button"
                    className={`wishlist-btn ${liked ? "liked" : ""}`}
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart size={16} strokeWidth={1.5} fill={liked ? "currentColor" : "none"} />
                  </button>
                </div>

                <Link
                  href={`/product/${product.slug}`}
                  onClick={onClose}
                  className="quickview-full-link"
                >
                  <span>Inspect full product &amp; craft details</span>
                  <ArrowUpRight size={12} strokeWidth={1.5} />
                </Link>

                {product.materials && (
                  <div className="quickview-materials">
                    <span
                      className="eyebrow"
                      style={{ fontSize: "8.5px", marginBottom: "4px" }}
                    >
                      Materials &amp; Care
                    </span>
                    <p>{product.materials.join(" · ")}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
