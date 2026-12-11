import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { byId } from "@/data/products";
import { TryNowTriggerButton } from "@/components/home/HomeInteractive";
import type { Product } from "@/types";

const CURATED_LOOKS = [
  {
    id: "look-01",
    aliases: ["1", "look-01"],
    tag: "LOOK 01 · ARCHITECTURAL TAILORING",
    title: "Stone Gabardine & Charcoal Waffle",
    notes:
      "Double-breasted stone trench draped over dense waffle-knit wool and clean straight-leg trousers.",
    itemIds: ["veron-1", "veron-28", "veron-6"],
  },
  {
    id: "look-02",
    aliases: ["2", "look-02"],
    tag: "LOOK 02 · WARM CAMEL & ESPRESSO",
    title: "Camel Wool Blazer & Wide Corduroy",
    notes:
      "Relaxed single-breasted camel tailoring paired with tartan brushed flannel and deep espresso corduroy.",
    itemIds: ["veron-7", "veron-16", "veron-15"],
  },
  {
    id: "look-03",
    aliases: ["3", "look-03"],
    tag: "LOOK 03 · FIELD UTILITY",
    title: "Olive Field Blouson & Heavy Fleece",
    notes:
      "Four-pocket olive twill field jacket layered over ivory French terry and articulated cargo trousers.",
    itemIds: ["veron-25", "veron-30", "veron-24"],
  },
];

export function generateStaticParams() {
  return [
    { id: "aw26" },
    { id: "1" },
    { id: "2" },
    { id: "3" },
    { id: "look-01" },
    { id: "look-02" },
    { id: "look-03" },
  ];
}

export default async function LookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const resolvedId = id.toLowerCase();

  const resolvedLooks = CURATED_LOOKS.map((entry) => ({
    ...entry,
    items: entry.itemIds.map((pid) => byId(pid)).filter(Boolean) as Product[],
  }));

  const isEditorialAll = resolvedId === "aw26";
  const focusedLook = resolvedLooks.find((l) => l.aliases.includes(resolvedId));

  if (!isEditorialAll && !focusedLook) {
    return notFound();
  }

  const orderedLooks = focusedLook
    ? [focusedLook, ...resolvedLooks.filter((l) => l.id !== focusedLook.id)]
    : resolvedLooks;
  const heroLook = focusedLook || resolvedLooks[0];

  return (
    <>
      <Header />
      <main>
        <section className="look-page">
          <span className="eyebrow">
            {focusedLook ? focusedLook.tag : "VeRoN / AW26 EDITORIAL"}
          </span>
          <h1 className="serif">
            {focusedLook ? (
              focusedLook.title
            ) : (
              <>
                Notes on
                <br />
                soft structure.
              </>
            )}
          </h1>
          <p>
            {focusedLook
              ? focusedLook.notes
              : "Autumn / Winter 2026 explores calibrated volume, deep tonal contrast, and a wardrobe built to become more personal with time. Launch any curated pairing directly in the Try Now Studio."}
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
            <TryNowTriggerButton
              product={heroLook.items[0]}
              lookProducts={heroLook.items}
              label={`Try ${focusedLook ? focusedLook.title.split("&")[0].trim() : "Look 01"} Now`}
            />
            <Link href="/shop" className="button">
              Open Fitting Studio <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
            {focusedLook && (
              <Link href="/look/aw26" className="button">
                All AW26 Pairings
              </Link>
            )}
          </div>
        </section>

        <section className="lookbook-grid-section">
          <div className="section-title">
            <div>
              <span className="eyebrow">Curated Editions</span>
              <h2 className="serif">
                {focusedLook ? "Look breakdown & pairings." : "Three seasonal pairings."}
              </h2>
            </div>
          </div>

          <div className="lookbook-list">
            {orderedLooks.map((look) => {
              const primary = look.items[0];
              const total = look.items.reduce((s, p) => s + p.price, 0);
              const isSpotlight = focusedLook?.id === look.id;
              return (
                <article
                  key={look.id}
                  id={look.id}
                  className={`lookbook-card ${isSpotlight ? "is-spotlight" : ""}`}
                >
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
