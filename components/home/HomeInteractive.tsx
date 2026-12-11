"use client";
import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, SlidersHorizontal, Columns2 } from "lucide-react";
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
  featuredList,
}: {
  featuredList: Product[];
}) {
  const { openTryNow } = useTryNow();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<"dual" | "split">("dual");
  const [splitPos, setSplitPos] = useState(50);

  const featured = featuredList[selectedIdx] || featuredList[0];
  if (!featured) return null;

  return (
    <div className="fit-preview-showcase">
      <div className="fit-showcase-toolbar">
        <div className="fit-showcase-picks" role="tablist" aria-label="Featured studio silhouettes">
          {featuredList.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIdx}
              className={`fit-pick-btn ${idx === selectedIdx ? "active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className="mono">0{idx + 1}</span>
              <span>{item.color}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`fit-mode-btn ${previewMode === "split" ? "active" : ""}`}
          onClick={() => setPreviewMode((m) => (m === "dual" ? "split" : "dual"))}
          aria-pressed={previewMode === "split"}
          title={previewMode === "dual" ? "Switch to interactive Split Wipe" : "Switch to Dual 1:1 Plates"}
        >
          {previewMode === "dual" ? (
            <>
              <SlidersHorizontal size={11} />
              <span>Split Wipe</span>
            </>
          ) : (
            <>
              <Columns2 size={11} />
              <span>Dual Plates</span>
            </>
          )}
        </button>
      </div>

      {previewMode === "dual" ? (
        <div className="fit-preview-pair">
          <button
            type="button"
            className="fit-preview-card garment"
            onClick={(e) =>
              openTryNow(featured, { initialView: "garment", trigger: e.currentTarget })
            }
            aria-label={`Inspect ${featured.name} garment plate in Try Now`}
          >
            <span className="fit-card-tag mono">01 · Garment</span>
            <img src={featured.cardImageUrl} alt={featured.name} />
          </button>
          <button
            type="button"
            className="fit-preview-card model"
            onClick={(e) =>
              openTryNow(featured, { initialView: "model", trigger: e.currentTarget })
            }
            aria-label={`Inspect ${featured.name} worn fit in Try Now`}
          >
            <span className="fit-card-tag mono">02 · Verified Fit</span>
            <img src={featured.outfitImageUrl} alt={`${featured.name} on model`} />
          </button>
        </div>
      ) : (
        <div className="fit-inline-split">
          <div className="fit-inline-split-frame">
            <img
              src={featured.outfitImageUrl}
              alt={`${featured.name} on model`}
              className="fit-split-base"
              draggable={false}
            />
            <div
              className="fit-split-overlay"
              style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
            >
              <img
                src={featured.cardImageUrl}
                alt={`${featured.name} packshot`}
                draggable={false}
              />
            </div>
            <div
              className="fit-split-line"
              style={{ left: `${splitPos}%` }}
              aria-hidden="true"
            >
              <span className="fit-split-handle">
                <SlidersHorizontal size={11} />
              </span>
            </div>
            <span className="fit-card-tag mono" style={{ left: 10, top: 10 }}>
              Garment
            </span>
            <span className="fit-card-tag mono" style={{ right: 10, left: "auto", top: 10 }}>
              On Model
            </span>
            <input
              type="range"
              min={12}
              max={88}
              value={splitPos}
              onChange={(e) => setSplitPos(Number(e.target.value))}
              className="fit-split-range"
              aria-label="Compare garment and model fit"
            />
          </div>
        </div>
      )}

      <div className="fit-preview-bar">
        <div className="fit-bar-meta">
          <span className="eyebrow">
            1:1 Paired Fit · ₹{featured.price.toLocaleString("en-IN")}
          </span>
          <Link href={`/product/${featured.slug}`} className="fit-bar-title">
            {featured.name}
          </Link>
        </div>
        <button
          type="button"
          className="button primary"
          onClick={(e) =>
            openTryNow(featured, {
              initialView: previewMode === "split" ? "compare" : "model",
              trigger: e.currentTarget,
            })
          }
        >
          <span>Try Now</span>
          <ArrowUpRight size={13} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
