"use client";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { useTryNow } from "@/components/try-now/TryNowContext";
import type { Product } from "@/types";

export function TryNowTriggerButton({
  product,
  lookProducts,
  label = "Try Now",
  variant = "primary",
  className = "",
}: {
  product?: Product | null;
  lookProducts?: Product[];
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const { openTryNow } = useTryNow();

  return (
    <button
      type="button"
      className={`button ${variant === "primary" ? "primary" : ""} ${className}`.trim()}
      onClick={(e) =>
        openTryNow(product, {
          lookProducts,
          trigger: e.currentTarget,
        })
      }
    >
      <Sparkles size={13} strokeWidth={1.6} />
      <span>{label}</span>
    </button>
  );
}

export function HomeStudioPreview({
  featured,
}: {
  featured: Product;
}) {
  const { openTryNow } = useTryNow();

  return (
    <div className="fit-preview-showcase">
      <div className="fit-preview-pair">
        <div className="fit-preview-card garment">
          <span className="fit-card-tag mono">01 · Garment</span>
          <img src={featured.cardImageUrl} alt={featured.name} />
        </div>
        <div className="fit-preview-card model">
          <span className="fit-card-tag mono">02 · Verified Fit</span>
          <img src={featured.outfitImageUrl} alt={`${featured.name} on model`} />
        </div>
      </div>
      <div className="fit-preview-bar">
        <div>
          <span className="eyebrow">1:1 Paired Fit</span>
          <strong>{featured.name}</strong>
        </div>
        <button
          type="button"
          className="button primary"
          onClick={(e) => openTryNow(featured, { trigger: e.currentTarget })}
        >
          <span>Try Now</span>
          <ArrowUpRight size={13} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
