"use client";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useCartStore } from "@/store/cartStore";
import { ArrowUpRight } from "lucide-react";

export default function Cart() {
  const { items, increaseQuantity, decreaseQuantity, removeItem } = useCartStore();
  const subtotal = items.reduce((n, i) => n + i.product.price * i.quantity, 0);

  return (
    <>
      <Header />
      <main className="commerce">
        <span className="eyebrow">Your Selection</span>
        <h1 className="serif">Shopping bag</h1>

        {items.length ? (
          <div className="bag">
            <section>
              {items.map(({ product, quantity, size }) => {
                const lineSize = size || product.sizes[1] || product.sizes[0] || "M";
                return (
                  <article className="bag-item" key={`${product.id}-${lineSize}`}>
                    <Link href={`/product/${product.slug}`}>
                      <img src={product.cardImageUrl} alt={product.name} />
                    </Link>
                    <div>
                      <Link href={`/product/${product.slug}`}>
                        <h3>{product.name}</h3>
                      </Link>
                      <p>
                        {product.colors[0]} · Size {lineSize}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id, lineSize)}
                        className="remove-btn"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="qty">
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
                    <strong>₹{(product.price * quantity).toLocaleString("en-IN")}</strong>
                  </article>
                );
              })}
            </section>

            <aside className="order">
              <span className="eyebrow" style={{ marginBottom: "12px" }}>
                Order Summary
              </span>
              <p>
                <span>Subtotal</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </p>
              <p>
                <span>Delivery</span>
                <span>Complimentary</span>
              </p>
              <hr />
              <h3>
                <span>Total</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </h3>
              <Link className="button primary" href="/checkout">
                Proceed to checkout <ArrowUpRight size={13} strokeWidth={1.5} />
              </Link>
            </aside>
          </div>
        ) : (
          <div className="empty">
            <p>Your bag is currently empty.</p>
            <Link className="button primary" href="/shop">
              Explore the collection <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
