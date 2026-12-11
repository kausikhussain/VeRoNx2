"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, Sparkles, UserRound, X } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useTryNow } from "@/components/try-now/TryNowContext";
import { products } from "@/data/products";
import { CartDrawer } from "./CartDrawer";

const NAV_ITEMS = [
  { href: "/shop", label: "Shop" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/look/aw26", label: "Collections" },
  { href: "/sale", label: "Sale" },
];

export function Header() {
  const pathname = usePathname();
  const { openTryNow } = useTryNow();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null);

  const cartCount = useCartStore((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.ids.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      if (searchOpen) searchInputRef.current?.focus();
      else if (menuOpen) mobileCloseBtnRef.current?.focus();
    }, 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (prevFocus && document.body.contains(prevFocus)) {
        prevFocus.focus();
      }
    };
  }, [searchOpen, menuOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.color || "").toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.materials?.some((m) => m.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [searchQuery]);

  return (
    <>
      <header className={scrolled ? "scrolled" : ""}>
        <Link href="/" className="wordmark">
          VeRoN
        </Link>

        <nav aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href.startsWith("/look") && pathname.startsWith("/look"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="head-actions">
          <button
            type="button"
            className="header-trynow-pill"
            onClick={(e) => openTryNow(null, { trigger: e.currentTarget })}
            aria-label="Open Try Now Studio"
            title="Launch Try Now Studio"
          >
            <Sparkles size={13} strokeWidth={1.6} />
            <span>Try Now</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search collection"
            title="Search"
          >
            <Search size={17} strokeWidth={1.5} />
          </button>
          <span className="currency">INR</span>
          <Link href="/wishlist" aria-label={`Wishlist (${wishlistCount})`} title="Wishlist">
            <Heart size={17} strokeWidth={1.5} />
            {wishlistCount > 0 && <b className="wish-badge">{wishlistCount}</b>}
          </Link>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Shopping bag (${cartCount})`}
            title="Cart"
          >
            <ShoppingBag size={17} strokeWidth={1.5} />
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>
          <Link className="account" href="/account" aria-label="Account" title="Account">
            <UserRound size={17} strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            className="menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open mobile menu"
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* ── Cart Drawer ─────────────────────────────────────── */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* ── Mobile Menu ─────────────────────────────────────── */}
      {menuOpen && (
        <div
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            ref={mobileCloseBtnRef}
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={22} strokeWidth={1.5} />
          </button>
          <Link onClick={() => setMenuOpen(false)} href="/shop">
            Shop Collection
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/new-arrivals">
            New Arrivals
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/look/aw26">
            Collections
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/sale">
            Private Sale
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/wishlist">
            Wishlist ({wishlistCount})
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/account">
            Atelier Profile
          </Link>
          <Link onClick={() => setMenuOpen(false)} href="/client-care">
            Client Care
          </Link>
          <button
            type="button"
            className="button primary mobile-menu-trynow"
            onClick={() => {
              setMenuOpen(false);
              openTryNow(null);
            }}
          >
            <Sparkles size={14} strokeWidth={1.6} />
            <span>Launch Try Now Studio</span>
          </button>
        </div>
      )}

      {/* ── Live Collection Search Overlay ──────────────────── */}
      {searchOpen && (
        <div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search VeRoN catalog"
        >
          <div className="search-overlay-inner">
            <div className="search-overlay-top">
              <p className="eyebrow">Search the Collection ({products.length} pieces)</p>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trench coats, wool blazers, corduroy, indigo…"
              aria-label="Search garments"
            />
            <span className="search-hint">
              {searchQuery.trim()
                ? `${searchResults.length} matching ${
                    searchResults.length === 1 ? "piece" : "pieces"
                  } · Press Esc to close`
                : "Featured suggestions · Type to filter by garment, fabric, or color"}
            </span>

            <div className="search-results-grid">
              {searchResults.map((p) => (
                <div key={p.id} className="search-result-card">
                  <Link
                    href={`/product/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="search-result-link"
                  >
                    <img src={p.cardImageUrl} alt={p.name} />
                    <div>
                      <strong>{p.name}</strong>
                      <span>
                        {p.category} · {p.color}
                      </span>
                      <b>₹{p.price.toLocaleString("en-IN")}</b>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className="search-result-trynow"
                    onClick={(e) => {
                      setSearchOpen(false);
                      openTryNow(p, { trigger: e.currentTarget });
                    }}
                  >
                    Try Now
                  </button>
                </div>
              ))}
              {searchResults.length === 0 && (
                <p className="search-no-results">
                  No garments found matching &ldquo;{searchQuery}&rdquo;. Try &ldquo;trench&rdquo;,
                  &ldquo;leather&rdquo;, &ldquo;wool&rdquo;, or &ldquo;trousers&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
