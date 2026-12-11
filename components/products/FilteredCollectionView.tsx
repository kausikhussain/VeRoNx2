"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Columns2, RotateCcw } from "lucide-react";
import { ProductGrid } from "@/components/products/ProductGrid";
import type { Product, OutfitSlot } from "@/types";

const SLOT_FILTERS: { key: "all" | OutfitSlot; label: string }[] = [
  { key: "all", label: "All Pieces" },
  { key: "outerwear", label: "Outerwear" },
  { key: "top", label: "Tops" },
  { key: "bottom", label: "Bottoms" },
];

export function FilteredCollectionView({
  eyebrow,
  title,
  subtitle,
  products,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  products: Product[];
}) {
  const [slot, setSlot] = useState<"all" | OutfitSlot>("all");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [cardDisplay, setCardDisplay] = useState<"garment" | "model">("garment");

  const filtered = useMemo(() => {
    return products
      .filter((p) => slot === "all" || p.slot === slot)
      .sort((a, b) =>
        sort === "price-asc"
          ? a.price - b.price
          : sort === "price-desc"
          ? b.price - a.price
          : 0
      );
  }, [products, slot, sort]);

  return (
    <main className="listing">
      <div className="listing-head-row">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="serif">{title}</h1>
          <p>{subtitle}</p>
        </div>
        <Link href="/shop" className="button">
          Open Fitting Room <ArrowUpRight size={13} strokeWidth={1.5} />
        </Link>
      </div>

      <div className="collection-toolbar">
        <div className="category-pills" role="tablist" aria-label="Filter collection">
          {SLOT_FILTERS.map((cat) => {
            const count =
              cat.key === "all"
                ? products.length
                : products.filter((p) => p.slot === cat.key).length;
            if (cat.key !== "all" && count === 0) return null;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={slot === cat.key}
                className={`filter-pill ${slot === cat.key ? "selected" : ""}`}
                onClick={() => setSlot(cat.key)}
              >
                <span>{cat.label}</span>
                <span className="pill-count">({count})</span>
              </button>
            );
          })}
          {slot !== "all" && (
            <button
              type="button"
              className="filter-reset-btn"
              onClick={() => setSlot("all")}
            >
              <RotateCcw size={10} strokeWidth={1.5} />
              Reset
            </button>
          )}
        </div>

        <div className="collection-toolbar-right">
          <div className="view-mode-switch" role="group" aria-label="Card display angle">
            <button
              type="button"
              className={`view-switch-btn ${cardDisplay === "garment" ? "active" : ""}`}
              onClick={() => setCardDisplay("garment")}
            >
              Garment
            </button>
            <button
              type="button"
              className={`view-switch-btn ${cardDisplay === "model" ? "active" : ""}`}
              onClick={() => setCardDisplay("model")}
            >
              <Columns2 size={11} />
              <span>Model</span>
            </button>
          </div>

          <div className="sort-control">
            <label htmlFor="collection-sort" className="sort-label">
              Sort:
            </label>
            <div className="select-wrapper">
              <select
                id="collection-sort"
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value as "featured" | "price-asc" | "price-desc")
                }
                aria-label="Sort items"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
              <ChevronDown size={11} className="select-arrow" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      <ProductGrid products={filtered} cardDisplay={cardDisplay} />
    </main>
  );
}
