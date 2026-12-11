"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export function CartDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { items, increaseQuantity, decreaseQuantity, removeItem } = useCartStore();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const subtotal = items.reduce((n, i) => n + i.product.price * i.quantity, 0);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (prevFocus && document.body.contains(prevFocus)) {
        prevFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="drawer-overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.div
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="drawer-header">
              <div>
                <span className="eyebrow">Your Selection</span>
                <h3 className="serif drawer-title">Shopping Bag ({count})</h3>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="drawer-close"
                onClick={onClose}
                aria-label="Close bag"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {items.length > 0 ? (
              <>
                <div className="drawer-items">
                  {items.map(({ product, quantity, size }) => {
                    const lineSize = size || product.sizes[1] || product.sizes[0] || "M";
                    return (
                      <div className="drawer-item" key={`${product.id}-${lineSize}`}>
                        <img src={product.cardImageUrl} alt={product.name} />
                        <div className="drawer-item-info">
                          <Link href={`/product/${product.slug}`} onClick={onClose}>
                            <h4>{product.name}</h4>
                          </Link>
                          <p className="drawer-item-cat">
                            {product.category} · Size {lineSize}
                          </p>
                          <div className="drawer-item-bottom">
                            <div className="drawer-qty">
                              <button
                                type="button"
                                onClick={() => decreaseQuantity(product.id, lineSize)}
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span>{quantity}</span>
                              <button
                                type="button"
                                onClick={() => increaseQuantity(product.id, lineSize)}
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                            <strong>
                              ₹{(product.price * quantity).toLocaleString("en-IN")}
                            </strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="drawer-remove"
                          onClick={() => removeItem(product.id, lineSize)}
                          aria-label={`Remove ${product.name}`}
                          title="Remove"
                        >
                          <X size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="drawer-footer">
                  <div className="drawer-summary">
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Delivery</span>
                      <span className="complimentary">Complimentary</span>
                    </div>
                    <hr />
                    <div className="summary-row total-row">
                      <span>Total</span>
                      <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                    </div>
                  </div>

                  <Link
                    className="button primary drawer-checkout-btn"
                    href="/checkout"
                    onClick={onClose}
                  >
                    Proceed to Checkout <ArrowUpRight size={13} strokeWidth={1.5} />
                  </Link>
                  <Link className="drawer-view-bag" href="/cart" onClick={onClose}>
                    View Detailed Bag
                  </Link>
                </div>
              </>
            ) : (
              <div className="drawer-empty">
                <ShoppingBag size={36} strokeWidth={1} />
                <p>Your shopping bag is currently empty.</p>
                <Link className="button primary" href="/shop" onClick={onClose}>
                  Explore Collection <ArrowUpRight size={13} strokeWidth={1.5} />
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
