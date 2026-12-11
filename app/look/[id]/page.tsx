import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { byId } from "@/data/products";
import { TryNowTriggerButton } from "@/components/home/HomeInteractive";
import type { Product } from "@/types";

export default function LookPage() {
  const curatedLooks = [
    {
      id: "look-01",
      tag: "LOOK 01 · ARCHITECTURAL TAILORING",
      title: "Stone Gabardine & Charcoal Waffle",
      notes:
        "Double-breasted stone trench draped over dense waffle-knit wool and clean straight-leg trousers.",
      items: ["veron-1", "veron-28", "veron-6"].map((id) => byId(id)).filter(Boolean) as Product[],
    },
    {
      id: "look-02",
      tag: "LOOK 02 · WARM CAMEL & ESPRESSO",
      title: "Camel Wool Blazer & Wide Corduroy",
      notes:
        "Relaxed single-breasted camel tailoring paired with tartan brushed flannel and deep espresso corduroy.",
      items: ["veron-7", "veron-16", "veron-15"].map((id) => byId(id)).filter(Boolean) as Product[],
    },
    {
      id: "look-03",
      tag: "LOOK 03 · FIELD UTILITY",
      title: "Olive Field Blouson & Heavy Fleece",
      notes:
        "Four-pocket olive twill field jacket layered over ivory French terry and articulated cargo trousers.",
      items: ["veron-25", "veron-30", "veron-24"].map((id) => byId(id)).filter(Boolean) as Product[],
    },
  ];

  return (
    <>
      <Header />
      <main>
        <section className="look-page">
          <span className="eyebrow">VeRoN / AW26 EDITORIAL</span>
          <h1 className="serif">
            Notes on
            <br />
            soft structure.
          </h1>
          <p>
            Autumn / Winter 2026 explores calibrated volume, deep tonal contrast, and a wardrobe
            built to become more personal with time. Launch any curated pairing directly in the Try
            Now Studio.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
            <TryNowTriggerButton
              product={curatedLooks[0].items[0]}
              lookProducts={curatedLooks[0].items}
              label="Try Look 01 Now"
            />
            <Link href="/shop" className="button">
              Open Fitting Studio <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
        </section>

        <section className="lookbook-grid-section">
          <div className="section-title">
            <div>
              <span className="eyebrow">Curated Editions</span>
              <h2 className="serif">Three seasonal pairings.</h2>
            </div>
          </div>

          <div className="lookbook-list">
            {curatedLooks.map((look) => {
              const primary = look.items[0];
              const total = look.items.reduce((s, p) => s + p.price, 0);
              return (
                <article key={look.id} className="lookbook-card">
                  <div className="lookbook-hero-img">
                    <img src={primary.outfitImageUrl} alt={look.title} loading="lazy" />
                  </div>
                  <div className="lookbook-details">
                    <span className="eyebrow">{look.tag}</span>
                    <h3 className="serif">{look.title}</h3>
                    <p className="lookbook-notes">{look.notes}</p>

                    <div className="lookbook-pieces">
                      {look.items.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          className="lookbook-piece-row"
                        >
                          <img src={item.cardImageUrl} alt={item.name} />
                          <div>
                            <strong>{item.name}</strong>
                            <span>
                              {item.category} · {item.color}
                            </span>
                          </div>
                          <span className="price">₹{item.price.toLocaleString("en-IN")}</span>
                        </Link>
                      ))}
                    </div>

                    <div className="lookbook-actions">
                      <TryNowTriggerButton
                        product={primary}
                        lookProducts={look.items}
                        label={`Try Full Look · ₹${total.toLocaleString("en-IN")}`}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
