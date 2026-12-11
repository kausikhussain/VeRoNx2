"use client";
import { useState, type KeyboardEvent } from "react";
import { Sparkles, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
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
  const [zoomed, setZoomed] = useState(false);
  const [panOrigin, setPanOrigin] = useState("50% 40%");

  const current = slides[activeIdx] || slides[0];
  const isDetail = current.key.startsWith("detail");

  const goPrev = () => {
    setZoomed(false);
    setActiveIdx((i) => (i - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setZoomed(false);
    setActiveIdx((i) => (i + 1) % slides.length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div className="pdp-gallery" onKeyDown={handleKeyDown}>
      <div
        className={`pdp-image ${zoomed ? "is-zoomed" : ""}`}
        onMouseMove={(e) => {
          if (!zoomed) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = Math.max(10, Math.min(90, ((e.clientX - r.left) / r.width) * 100));
          const y = Math.max(10, Math.min(90, ((e.clientY - r.top) / r.height) * 100));
          setPanOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
        }}
        onMouseLeave={() => {
          if (zoomed) setPanOrigin("50% 40%");
        }}
      >
        <img
          src={current.src}
          alt={`${product.name} — ${current.label}`}
          className={isDetail ? "is-detail" : "is-fullbleed"}
          style={
            zoomed
              ? { transform: "scale(1.85)", transformOrigin: panOrigin }
              : undefined
          }
          onClick={() => setZoomed((z) => !z)}
        />
        {product.badge && <small className="product-badge">{product.badge}</small>}

        <div className="pdp-gallery-hud-top">
          <button
            type="button"
            className={`pdp-zoom-pill ${zoomed ? "active" : ""}`}
            onClick={() => setZoomed((z) => !z)}
            aria-pressed={zoomed}
            title={zoomed ? "Exit inspect zoom" : "Zoom into fabric & drape"}
          >
            {zoomed ? <ZoomOut size={12} /> : <ZoomIn size={12} />}
            <span>{zoomed ? "Reset 1×" : "Inspect 1.8×"}</span>
          </button>
        </div>

        <button
          type="button"
          className="pdp-nav-arrow prev"
          onClick={goPrev}
          aria-label="Previous angle"
        >
          <ChevronLeft size={16} strokeWidth={1.6} />
        </button>
        <button
          type="button"
          className="pdp-nav-arrow next"
          onClick={goNext}
          aria-label="Next angle"
        >
          <ChevronRight size={16} strokeWidth={1.6} />
        </button>

        <button
          type="button"
          className="pdp-stage-trynow-pill"
          onClick={(e) =>
            openTryNow(product, {
              initialView:
                current.key === "card"
                  ? "garment"
                  : isDetail
                  ? "details"
                  : "model",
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
            onClick={() => {
              setZoomed(false);
              setActiveIdx(idx);
            }}
          >
            <img src={slide.src} alt={slide.label} />
            <span>{slide.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
