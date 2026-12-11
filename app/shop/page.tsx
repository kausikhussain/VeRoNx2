"use client";
import { useMemo, useCallback, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  ChevronDown,
  RotateCcw,
  Search,
  X,
  Sparkles,
  Columns2,
} from "lucide-react";
import { FittingRoom } from "@/components/fitting-room/FittingRoom";
import { ProductGrid } from "@/components/products/ProductGrid";
import { QuickViewModal } from "@/components/products/QuickViewModal";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { products, bySlug } from "@/data/products";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import type { Product } from "@/types";

const categories = [
  { key: "all", label: "All Pieces" },
  { key: "outerwear", label: "Outerwear" },
  { key: "top", label: "Tops" },
  { key: "bottom", label: "Bottoms" },
];

function ShopContent({ initialCategory }: { initialCategory: string }) {
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState(initialCategory);
  const [editorialTag, setEditorialTag] = useState<"all" | "new" | "sale">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [cardDisplay, setCardDisplay] = useState<"garment" | "model">("garment");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const equip = useWardrobeStore((s) => s.equipItem);
  const outfit = useWardrobeStore((s) => s.outfit);
  const activePreviewProduct = useWardrobeStore((s) => s.activePreviewProduct);
  const { openTryNow } = useTryNow();

  const equippedList = useMemo(
    () => Object.values(outfit).filter(Boolean) as Product[],
    [outfit]
  );

  // Sync when arriving via /shop?tryOn=<slug>
  useEffect(() => {
    const tryOnSlug = searchParams.get("tryOn");
    if (tryOnSlug) {
      const targetProduct = bySlug(tryOnSlug);
      if (targetProduct) {
        equip(targetProduct);
      }
    }
  }, [searchParams, equip]);

  const stageProduct = useCallback(
    (p: Product) => {
      equip(p);
    },
    [equip]
  );

  const shown = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        const slotMatch = filter === "all" || p.slot === filter;
        const tagMatch =
          editorialTag === "all" ||
          (editorialTag === "new" && p.isNew) ||
          (editorialTag === "sale" && p.isSale);
        const queryMatch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.color || "").toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.materials?.some((m) => m.toLowerCase().includes(q));
        return slotMatch && tagMatch && queryMatch;
      })
      .sort((a, b) =>
        sort === "price-asc"
          ? a.price - b.price
          : sort === "price-desc"
          ? b.price - a.price
          : sort === "new"
          ? Number(b.isNew) - Number(a.isNew)
          : 0
      );
  }, [filter, editorialTag, searchQuery, sort]);

  const hasActiveFilters = filter !== "all" || editorialTag !== "all" || searchQuery.trim() !== "";

  const resetAllFilters = () => {
    setFilter("all");
    setEditorialTag("all");
    setSearchQuery("");
    setSort("featured");
  };

  return (
    <>
      <Header />
      <main className="shop-shell">
        <FittingRoom />

        <section className="discovery" id="catalog-section">
          {/* ── Editorial Section Title ────────────────────── */}
          <div className="shop-title">
            <div>
              <span className="eyebrow">VeRoN Atelier · Autumn / Winter 2026</span>
              <h1 className="serif">Essentials Catalog</h1>
              <p>
                {shown.length} {shown.length === 1 ? "piece" : "pieces"} shown · Click a garment
                to stage live or hover to preview worn fit
              </p>
            </div>
            <div className="filter-summary-badge">
              <SlidersHorizontal size={12} strokeWidth={1.6} />
              <span>{products.length} Verified Pairs</span>
            </div>
          </div>

          {/* ── Discovery Controls: Search, Categories, Quick Tags, View Mode & Sort ─ */}
          <div className="shop-controls-stack">
            <div className="shop-search-row">
              <div className="shop-search-box">
                <Search size={14} strokeWidth={1.6} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search coats, knitwear, leather, color or fabric…"
                  aria-label="Filter Essentials catalog"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="shop-search-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear catalog search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="shop-quick-tags" role="group" aria-label="Collection highlights">
                <button
                  type="button"
                  className={`quick-tag-pill ${editorialTag === "new" ? "active" : ""}`}
                  onClick={() => setEditorialTag((t) => (t === "new" ? "all" : "new"))}
                >
                  New Arrivals
                </button>
                <button
                  type="button"
                  className={`quick-tag-pill ${editorialTag === "sale" ? "active" : ""}`}
                  onClick={() => setEditorialTag((t) => (t === "sale" ? "all" : "sale"))}
                >
                  Private Sale
                </button>
              </div>
            </div>

            <div className="filters-bar">
              <div className="category-pills" role="tablist" aria-label="Product categories">
                {categories.map(({ key, label }) => {
                  const count =
                    key === "all"
                      ? products.length
                      : products.filter((p) => p.slot === key).length;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={filter === key}
                      className={`filter-pill ${filter === key ? "selected" : ""}`}
                      onClick={() => setFilter(key)}
                    >
                      <span>{label}</span>
                      <span className="pill-count">({count})</span>
                    </button>
                  );
                })}

                {hasActiveFilters && (
                  <button
                    type="button"
                    className="filter-reset-btn"
                    onClick={resetAllFilters}
                    title="Reset all filters"
                  >
                    <RotateCcw size={10} strokeWidth={1.5} />
                    Reset
                  </button>
                )}
              </div>

              <div className="shop-right-controls">
                <div className="view-mode-switch" role="group" aria-label="Grid card view">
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
                  <label htmlFor="sort-select" className="sort-label">
                    Sort:
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="sort-select"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      aria-label="Sort collection"
                    >
                      <option value="featured">Featured</option>
                      <option value="new">New arrivals</option>
                      <option value="price-asc">Price: low to high</option>
                      <option value="price-desc">Price: high to low</option>
                    </select>
                    <ChevronDown size={11} className="select-arrow" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Product Grid / Empty State ────────────────── */}
          {shown.length > 0 ? (
            <ProductGrid
              products={shown}
              onTryOn={(p) => stageProduct(p)}
              onQuickView={(p) => setQuickViewProduct(p)}
              cardDisplay={cardDisplay}
            />
          ) : (
            <div className="shop-empty-results">
              <p>No garments match your current filter selection.</p>
              <button type="button" className="button primary" onClick={resetAllFilters}>
                Show all {products.length} pieces
              </button>
            </div>
          )}
        </section>

        {/* Mobile Floating Studio Launcher (Always reachable while scrolling catalog) */}
        <div className="mobile-studio-dock">
          <button
            type="button"
            className="mobile-studio-pill"
            onClick={(e) =>
              openTryNow(activePreviewProduct || equippedList[0] || products[0], {
                trigger: e.currentTarget,
              })
            }
          >
            <Sparkles size={13} strokeWidth={1.6} />
            <span>
              {equippedList.length > 0
                ? `Try Now Studio (${equippedList.length} ${
                    equippedList.length === 1 ? "piece" : "pieces"
                  })`
                : "Launch Try Now Studio"}
            </span>
          </button>
        </div>

        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </main>
      <Footer />
    </>
  );
}

function ShopWithParams() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get("category") || "all";
  const initialCategory = categories.some((c) => c.key === catParam) ? catParam : "all";
  return <ShopContent key={initialCategory} initialCategory={initialCategory} />;
}

export default function Shop() {
  return (
    <Suspense fallback={<div className="studio-loading" />}>
      <ShopWithParams />
    </Suspense>
  );
}
