import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { products } from "@/data/products";
import { ProductGrid } from "@/components/products/ProductGrid";
import { HomeStudioPreview, TryNowTriggerButton } from "@/components/home/HomeInteractive";

export default function Home() {
  const featuredStudioPiece = products.find((p) => p.id === "veron-1") || products[0];
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);

  const pillars = [
    {
      title: "Outerwear",
      subtitle: "Trench coats, suede truckers & tailored wool overcoats",
      count: products.filter((p) => p.slot === "outerwear").length,
      image: products.find((p) => p.id === "veron-13")?.outfitImageUrl || products[2].outfitImageUrl,
      href: "/shop?category=outerwear",
    },
    {
      title: "Tops & Knitwear",
      subtitle: "Heavyweight waffle knits, hoodies & utility overshirts",
      count: products.filter((p) => p.slot === "top").length,
      image: products.find((p) => p.id === "veron-28")?.outfitImageUrl || products[1].outfitImageUrl,
      href: "/shop?category=top",
    },
    {
      title: "Tailored Bottoms",
      subtitle: "Pleated wool trousers, corduroys & field cargos",
      count: products.filter((p) => p.slot === "bottom").length,
      image: products.find((p) => p.id === "veron-20")?.outfitImageUrl || products[5].outfitImageUrl,
      href: "/shop?category=bottom",
    },
  ];

  return (
    <>
      <Header />
      <main>
        {/* ── Hero ────────────────────────────────────────── */}
        <section className="hero">
          <div className="campaign-art">
            <img
              src="/images/hero-campaign.jpg"
              alt="VeRoN Autumn/Winter 2026 Campaign"
            />
          </div>
          <div className="hero-copy">
            <span className="eyebrow">Autumn / Winter 2026</span>
            <h1 className="serif">
              Dress
              <br />
              the moment.
            </h1>
            <p>
              Build your look. Try every verified garment layer on stage before you buy.
            </p>
            <div className="hero-actions">
              <TryNowTriggerButton
                product={featuredStudioPiece}
                label="Try Now Studio"
                variant="primary"
              />
              <Link className="button" href="/shop">
                Explore Fitting Room <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Intro ───────────────────────────────────────── */}
        <section className="intro">
          <span className="eyebrow">A more considered wardrobe</span>
          <h2 className="serif">
            Every piece begins with a point of view. Every look becomes entirely your own.
          </h2>
        </section>

        {/* ── Feature Fit ─────────────────────────────────── */}
        <section className="feature-fit">
          <div>
            <span className="eyebrow">The VeRoN fitting studio</span>
            <h2 className="serif">
              Try it on
              <br />
              before you buy it.
            </h2>
            <p>
              Select real garments from the Essentials catalog. Inspect macro craft details,
              compare hanger vs. model drape, and pair complete 3-piece looks live.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
              <TryNowTriggerButton
                product={featuredStudioPiece}
                label="Open Try Now"
                variant="primary"
              />
              <Link className="text-link" href="/shop">
                Enter full shop studio <ArrowUpRight size={13} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
          <div className="fit-preview">
            <HomeStudioPreview featured={featuredStudioPiece} />
          </div>
        </section>

        {/* ── Curated Category Pillars ────────────────────── */}
        <section className="pillars-section">
          <div className="section-title">
            <div>
              <span className="eyebrow">Wardrobe Architecture</span>
              <h2 className="serif">Explore by silhouette.</h2>
            </div>
            <Link href="/shop" className="text-link">
              All {products.length} pieces <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
          <div className="pillars-grid">
            {pillars.map((pillar) => (
              <Link key={pillar.title} href={pillar.href} className="pillar-card">
                <div className="pillar-media">
                  <img src={pillar.image} alt={pillar.title} loading="lazy" />
                </div>
                <div className="pillar-caption">
                  <span className="eyebrow">{pillar.count} Verified Pieces</span>
                  <h3 className="serif">{pillar.title}</h3>
                  <p>{pillar.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── New Arrivals ────────────────────────────────── */}
        <section className="rail">
          <div className="section-title">
            <div>
              <span className="eyebrow">New arrivals</span>
              <h2 className="serif">Selected for now.</h2>
            </div>
            <Link href="/new-arrivals" className="text-link">
              View all <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
          <ProductGrid products={newArrivals} />
        </section>

        {/* ── Editorial ───────────────────────────────────── */}
        <section className="editorial">
          <div className="editorial-art">
            <img
              src="/images/editorial-autumn.jpg"
              alt="The Autumn Edit"
              loading="lazy"
            />
          </div>
          <div>
            <span className="eyebrow">The collection</span>
            <h2 className="serif">
              An exercise in
              <br />
              quiet confidence.
            </h2>
            <Link className="button" href="/look/aw26">
              Explore AW26 Lookbook <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
