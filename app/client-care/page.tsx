import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function ClientCarePage() {
  return (
    <>
      <Header />
      <main className="care-page">
        <span className="eyebrow">VeRoN Client Services</span>
        <h1 className="serif">Atelier Care &amp; Guidance.</h1>
        <p className="care-lead">
          Everything you need to know about sizing, fabric preservation, complimentary delivery, and
          curated fittings across the VeRoN AW26 collection.
        </p>

        <div className="care-grid">
          <section id="shipping" className="care-card">
            <span className="eyebrow">01 · Logistics</span>
            <h2 className="serif">Shipping &amp; Returns</h2>
            <p>
              All VeRoN Essentials and Atelier outerwear orders include complimentary tracked courier
              delivery. Unworn garments with original tags may be returned or exchanged within 14
              days of delivery.
            </p>
          </section>

          <section id="care" className="care-card">
            <span className="eyebrow">02 · Garment Longevity</span>
            <h2 className="serif">Care Guide</h2>
            <p>
              Wool overcoats, blazers, and brushed flannel overshirts should be brushed lightly with
              a soft garment brush and dry-cleaned sparingly. Heavyweight cotton fleece and denim
              trousers retain shape best when washed cold inside-out and air-dried flat.
            </p>
          </section>

          <section id="size-guide" className="care-card">
            <span className="eyebrow">03 · Fit Architecture</span>
            <h2 className="serif">Size Guide</h2>
            <p>
              Outerwear is proportioned for effortless layering over heavyweight knitwear (S: 38&Prime;,
              M: 40&Prime;, L: 42&Prime;, XL: 44&Prime; chest). Tailored bottoms follow standard waist sizing
              from 28 to 36 with relaxed architectural leg volume.
            </p>
          </section>

          <section id="contact" className="care-card">
            <span className="eyebrow">04 · Concierge</span>
            <h2 className="serif">Atelier Assistance</h2>
            <p>
              For sizing questions or look pairing recommendations, explore the interactive Try Now
              Studio directly on any piece or browse our full collection in the Fitting Room.
            </p>
            <Link href="/shop" className="text-link">
              Enter Fitting Room <ArrowUpRight size={13} strokeWidth={1.5} />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
