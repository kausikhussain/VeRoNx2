"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, Eye, Check, Layers } from "lucide-react";
import type { Product } from "@/types";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useTryNow } from "@/components/try-now/TryNowContext";

function HangerIcon({ size = 12 }: { size?: number }) {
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

export function ProductCard({
  product,
  onQuickStage,
  onQuickView,
  cardDisplay = "garment",
}: {
  product: Product;
  /** Optional handler for instant studio preview when clicking the card image inside /shop */
  onQuickStage?: (product: Product) => void;
  /** Optional handler for Quick View modal */
  onQuickView?: (product: Product) => void;
  /** Global card visual angle mode */
  cardDisplay?: "garment" | "model";
}) {
  const { openTryNow } = useTryNow();
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const liked = useWishlistStore((state) => state.ids.includes(product.id));
  const addItem = useCartStore((state) => state.addItem);
  const equipped = useWardrobeStore((state) =>
    Object.values(state.outfit).some((item) => item?.id === product.id)
  );
  const isCurrentlyPreviewed = useWardrobeStore(
    (state) => state.activePreviewProduct?.id === product.id
  );

  const [justAdded, setJustAdded] = useState(false);

  const handleAddToBag = () => {
    addItem(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const handleTryNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    openTryNow(product, {
      initialView: cardDisplay === "model" ? "model" : "model",
      trigger: e.currentTarget,
    });
  };

  const showModelFirst = cardDisplay === "model";

  const photoMedia = (
    <div className={`photo-stack ${showModelFirst ? "mode-model" : "mode-garment"}`}>
      <img
        data-product-image
        src={product.cardImageUrl}
        alt={product.name}
        className="photo-layer layer-garment"
        loading="lazy"
      />
      <img
        src={product.outfitImageUrl}
        alt={`${product.name} worn on model`}
        className="photo-layer layer-model"
        loading="lazy"
      />
    </div>
  );

  return (
    <article
      className={`product-card ${equipped ? "is-equipped" : ""} ${
        isCurrentlyPreviewed ? "is-active-preview" : ""
      }`}
    >
      <div className="product-photo">
        {onQuickStage ? (
          <button
            type="button"
            className="photo-btn"
            onClick={() => onQuickStage(product)}
            aria-label={`Stage ${product.name} in Live Preview`}
            title={`Click to stage ${product.name} in Live Preview`}
          >
            {photoMedia}
          </button>
        ) : (
          <Link
            href={`/product/${product.slug}`}
            className="photo-btn"
            aria-label={`View ${product.name}`}
          >
            {photoMedia}
          </Link>
        )}

        {equipped ? (
          <span className="equipped-badge">
            <span className="equipped-dot" />
            {isCurrentlyPreviewed ? "On Stage" : "In Look"}
          </span>
        ) : product.badge ? (
          <small className="product-badge">{product.badge}</small>
        ) : null}

        <div className="top-card-actions">
          {onQuickStage && (
            <button
              type="button"
              className={`quickstage-hint-pill ${isCurrentlyPreviewed ? "active" : ""}`}
              onClick={() => onQuickStage(product)}
              title="Stage in Fitting Room"
              aria-label={`Stage ${product.name} on model`}
            >
              <Layers size={11} strokeWidth={1.6} />
            </button>
          )}
          {onQuickView && (
            <button
              type="button"
              className="quickview-btn"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              title="Quick view"
            >
              <Eye size={13} strokeWidth={1.6} />
            </button>
          )}
          <button
            type="button"
            className={`heart ${liked ? "liked" : ""}`}
            onClick={() => toggleWishlist(product.id)}
            aria-label={
              liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
            }
            title={liked ? "Saved in wishlist" : "Save to wishlist"}
          >
            <Heart size={13} strokeWidth={1.6} fill={liked ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="card-actions">
          <button
            type="button"
            className={`try-on ${equipped ? "equipped" : ""}`}
            onClick={handleTryNow}
            aria-label={`Try Now: ${product.name}`}
          >
            <HangerIcon size={12} />
            <span>Try Now</span>
          </button>
          <button
            type="button"
            className={`add-bag-icon-btn ${justAdded ? "added" : ""}`}
            onClick={handleAddToBag}
            aria-label={`Add ${product.name} to bag`}
            title="Add to bag"
          >
            {justAdded ? (
              <Check size={13} strokeWidth={2} />
            ) : (
              <ShoppingBag size={13} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      <div className="product-info">
        <Link href={`/product/${product.slug}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>
        <p>
          <span className="product-category">
            {product.category} · {product.color}
          </span>
          <span className="product-rating">
            <Star size={9.5} fill="currentColor" strokeWidth={0} /> {product.rating.toFixed(1)}
          </span>
        </p>
        <strong>
          ₹{product.price.toLocaleString("en-IN")}
          {product.originalPrice && (
            <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
          )}
        </strong>
      </div>
    </article>
  );
}
