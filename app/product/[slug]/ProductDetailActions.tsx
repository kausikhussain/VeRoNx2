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
                  <tr><td>28</td><td>29 in</td><td>37 in</td><td>30.5 in</td></tr>
                  <tr><td>30</td><td>31 in</td><td>39 in</td><td>31.0 in</td></tr>
                  <tr><td>32</td><td>33 in</td><td>41 in</td><td>31.5 in</td></tr>
                  <tr><td>34</td><td>35 in</td><td>43 in</td><td>32.0 in</td></tr>
                  <tr><td>36</td><td>37 in</td><td>45 in</td><td>32.5 in</td></tr>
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
                  <tr><td>S</td><td>38 in</td><td>17.5 in</td><td>26.5 in</td></tr>
                  <tr><td>M</td><td>40 in</td><td>18.3 in</td><td>27.5 in</td></tr>
                  <tr><td>L</td><td>42 in</td><td>19.1 in</td><td>28.5 in</td></tr>
                  <tr><td>XL</td><td>44 in</td><td>20.0 in</td><td>29.5 in</td></tr>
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
