"use client";
import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowUpRight, Check, Heart, Sparkles, Ruler } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import type { Product } from "@/types";

export function ProductDetailActions({ product }: { product: Product }) {
  const { openTryNow } = useTryNow();
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[1] || product.sizes[0] || "M"
  );
  const [added, setAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const isEquipped = useWardrobeStore((s) =>
    Object.values(s.outfit).some((item) => item?.id === product.id)
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const liked = useWishlistStore((s) => s.ids.includes(product.id));

  const handleAddToBag = () => {
    addItem(product, selectedSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="pdp-interactive">
      {/* ── Size Selector ─────────────────────────────────── */}
      <div style={{ margin: "24px 0 16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
          }}
        >
          <span className="eyebrow" style={{ fontSize: "9px" }}>
            Select Size · {selectedSize}
          </span>
          <button
            type="button"
            className="pdp-size-guide-btn"
            onClick={() => setSizeGuideOpen((v) => !v)}
            aria-expanded={sizeGuideOpen}
          >
            <Ruler size={11} />
            <span>{sizeGuideOpen ? "Hide Size Guide" : "Size Guide"}</span>
          </button>
        </div>
        <div className="sizes">
          {product.sizes.map((size) => (
            <button
              key={size}
              type="button"
              className={selectedSize === size ? "selected" : ""}
              onClick={() => setSelectedSize(size)}
              aria-pressed={selectedSize === size}
            >
              {size}
            </button>
          ))}
        </div>

        {sizeGuideOpen && (
          <div className="trynow-fitguide-card" style={{ marginTop: "12px" }}>
            <span className="eyebrow" style={{ marginBottom: "8px" }}>
              {product.slot === "bottom"
                ? "Tailored Bottoms Fit Chart"
                : "Atelier Outerwear & Tops Fit Chart"}
            </span>
            {product.slot === "bottom" ? (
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
                  {[
                    { size: "28", waist: "29 in", hip: "37 in", inseam: "30.5 in" },
                    { size: "30", waist: "31 in", hip: "39 in", inseam: "31.0 in" },
                    { size: "32", waist: "33 in", hip: "41 in", inseam: "31.5 in" },
                    { size: "34", waist: "35 in", hip: "43 in", inseam: "32.0 in" },
                    { size: "36", waist: "37 in", hip: "45 in", inseam: "32.5 in" },
                  ].map((r) => (
                    <tr key={r.size} className={selectedSize === r.size ? "is-selected-row" : ""}>
                      <td>{r.size}</td>
                      <td>{r.waist}</td>
                      <td>{r.hip}</td>
                      <td>{r.inseam}</td>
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
                  {[
                    { size: "S", chest: "38 in", shoulder: "17.5 in", length: "26.5 in" },
                    { size: "M", chest: "40 in", shoulder: "18.3 in", length: "27.5 in" },
                    { size: "L", chest: "42 in", shoulder: "19.1 in", length: "28.5 in" },
                    { size: "XL", chest: "44 in", shoulder: "20.0 in", length: "29.5 in" },
                  ].map((r) => (
                    <tr key={r.size} className={selectedSize === r.size ? "is-selected-row" : ""}>
                      <td>{r.size}</td>
                      <td>{r.chest}</td>
                      <td>{r.shoulder}</td>
                      <td>{r.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* ── Primary Action Buttons ─────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "24px" }}>
        <button
          type="button"
          className="button primary pdp-trynow-hero"
          onClick={(e) => openTryNow(product, { trigger: e.currentTarget })}
          style={{
            width: "100%",
            height: "46px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <Sparkles size={14} strokeWidth={1.6} />
          <span>{isEquipped ? "Try Now (On Stage)" : "Try Now — Live Fit Atelier"}</span>
        </button>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            className={`button pdp-add-btn ${added ? "added" : ""}`}
            onClick={handleAddToBag}
            style={{
              flex: 1,
              height: "44px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {added ? (
              <>
                <Check size={14} strokeWidth={2} />
                <span>Added ({selectedSize})</span>
              </>
            ) : (
              <>
                <ShoppingBag size={14} strokeWidth={1.5} />
                <span>
                  Add to Bag ({selectedSize}) · ₹{product.price.toLocaleString("en-IN")}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            className={`button secondary pdp-wishlist-btn ${liked ? "liked" : ""}`}
            onClick={() => toggleWishlist(product.id)}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            style={{
              width: "44px",
              height: "44px",
              display: "grid",
              placeItems: "center",
              color: liked ? "var(--accent)" : "var(--muted)",
            }}
          >
            <Heart size={15} strokeWidth={1.5} fill={liked ? "currentColor" : "none"} />
          </button>
        </div>

        <Link href={`/shop?tryOn=${product.slug}`} className="pdp-studio-sublink">
          <span>Or pair inside full Shop Fitting Room</span>
          <ArrowUpRight size={12} strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}
