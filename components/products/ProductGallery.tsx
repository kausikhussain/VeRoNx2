"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useTryNow } from "@/components/try-now/TryNowContext";
import type { Product } from "@/types";

export function ProductGallery({ product }: { product: Product }) {
  const { openTryNow } = useTryNow();
  const slides = [
    { key: "card", label: "Studio Garment", src: product.cardImageUrl },
    { key: "model", label: "On Model", src: product.outfitImageUrl },
    ...(product.detailImages || []).map((src, i) => ({
      key: `detail-${i}`,
      label: `Detail 0${i + 1}`,
      src,
    })),
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const current = slides[activeIdx] || slides[0];

  return (
    <div className="pdp-gallery">
      <div className="pdp-image">
        <img
          src={current.src}
          alt={`${product.name} — ${current.label}`}
          className={current.key.startsWith("detail") ? "is-detail" : "is-contain"}
        />
        {product.badge && <small className="product-badge">{product.badge}</small>}
        <button
          type="button"
          className="pdp-stage-trynow-pill"
          onClick={(e) =>
            openTryNow(product, {
              initialView: current.key === "card" ? "garment" : current.key.startsWith("detail") ? "details" : "model",
              trigger: e.currentTarget,
            })
          }
        >
          <Sparkles size={12} strokeWidth={1.6} />
          <span>Try Now</span>
        </button>
      </div>

      <div className="pdp-thumbs" role="tablist" aria-label="Product angles">
        {slides.map((slide, idx) => (
          <button
            key={slide.key}
            type="button"
            role="tab"
            aria-selected={activeIdx === idx}
            className={`pdp-thumb-btn ${activeIdx === idx ? "active" : ""}`}
            onClick={() => setActiveIdx(idx)}
          >
            <img src={slide.src} alt={slide.label} />
            <span>{slide.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
