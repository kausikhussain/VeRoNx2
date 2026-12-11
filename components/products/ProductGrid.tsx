"use client";
import { useState } from "react";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { QuickViewModal } from "./QuickViewModal";

export function ProductGrid({
  products,
  onTryOn,
  onQuickView,
  cardDisplay = "garment",
}: {
  products: Product[];
  onTryOn?: (p: Product) => void;
  onQuickView?: (p: Product) => void;
  cardDisplay?: "garment" | "model";
}) {
  const [localQuickView, setLocalQuickView] = useState<Product | null>(null);
  const handleQuickView = onQuickView ?? ((p: Product) => setLocalQuickView(p));

  return (
    <>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onQuickStage={onTryOn}
            onQuickView={handleQuickView}
            cardDisplay={cardDisplay}
          />
        ))}
      </div>
      {!onQuickView && (
        <QuickViewModal
          product={localQuickView}
          onClose={() => setLocalQuickView(null)}
        />
      )}
    </>
  );
}
