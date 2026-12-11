"use client";
import Link from "next/link";
import { ArrowUpRight, Sparkles, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useOrderStore } from "@/store/orderStore";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import { products } from "@/data/products";
import type { Product } from "@/types";

export default function Account() {
  const orders = useOrderStore((s) => s.orders);
  const savedLooks = useWardrobeStore((s) => s.savedLooks);
  const deleteSavedLook = useWardrobeStore((s) => s.deleteSavedLook);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const { openTryNow } = useTryNow();

  const wishlisted = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <>
      <Header />
      <main className="account-page">
        <span className="eyebrow">Client Services · Atelier Profile</span>
        <h1 className="serif">A considered record.</h1>
        <p style={{ color: "var(--muted)", maxWidth: "560px", marginBottom: "30px" }}>
          Review your local saved fitting room looks, wishlist selections, and preview order
          reservations in one place.
        </p>

        <div className="account-grid">
          <section>
            <h2>Reservations ({orders.length})</h2>
            {orders.length === 0 ? (
              <p>No preview reservations recorded yet. Your next wardrobe piece is waiting.</p>
            ) : (
              <div className="account-mini-list">
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} className="account-mini-row">
                    <div>
                      <strong>{order.id}</strong>
                      <span>
                        {order.createdAt} · {order.items.length} item(s)
                      </span>
                    </div>
                    <span>₹{order.total.toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            )}
            <Link href="/shop">
              Shop the collection <ArrowUpRight size={11} strokeWidth={1.5} />
            </Link>
          </section>

          <section>
            <h2>Saved Looks ({savedLooks.length})</h2>
            {savedLooks.length === 0 ? (
              <p>Save outfit combinations in the Fitting Room or Try Now Studio to revisit them here.</p>
            ) : (
              <div className="account-mini-list">
                {savedLooks.slice(0, 3).map((look) => {
                  const lookItems = Object.values(look.outfit).filter(Boolean) as Product[];
                  return (
                    <div key={look.id} className="account-mini-row">
                      <div>
                        <strong>{look.name}</strong>
                        <span>₹{look.totalPrice.toLocaleString("en-IN")}</span>
                      </div>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                        <button
                          type="button"
                          className="account-inline-btn"
                          onClick={(e) =>
                            openTryNow(lookItems[0], {
                              lookProducts: lookItems,
                              trigger: e.currentTarget,
                            })
                          }
                        >
                          <Sparkles size={11} /> Try Now
                        </button>
                        <button
                          type="button"
                          className="account-inline-del"
                          onClick={() => deleteSavedLook(look.id)}
                          aria-label={`Delete ${look.name}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <Link href="/shop">
              Open fitting studio <ArrowUpRight size={11} strokeWidth={1.5} />
            </Link>
          </section>

          <section>
            <h2>Wishlist ({wishlisted.length})</h2>
            {wishlisted.length === 0 ? (
              <p>Atelier pieces you mark with a heart will be collected here for comparison.</p>
            ) : (
              <div className="account-mini-list">
                {wishlisted.slice(0, 3).map((item) => (
                  <div key={item.id} className="account-mini-row">
                    <div>
                      <strong>{item.name}</strong>
                      <span>₹{item.price.toLocaleString("en-IN")}</span>
                    </div>
                    <button
                      type="button"
                      className="account-inline-btn"
                      onClick={(e) => openTryNow(item, { trigger: e.currentTarget })}
                    >
                      <Sparkles size={11} /> Try Now
                    </button>
                  </div>
                ))}
              </div>
            )}
            <Link href="/wishlist">
              View wishlist <ArrowUpRight size={11} strokeWidth={1.5} />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
