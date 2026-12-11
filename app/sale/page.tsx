import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FilteredCollectionView } from "@/components/products/FilteredCollectionView";
import { products } from "@/data/products";

export default function Sale() {
  const saleItems = products.filter((p) => p.isSale);

  return (
    <>
      <Header />
      <FilteredCollectionView
        eyebrow={`Private Sale · Archive Release (${saleItems.length} Pieces)`}
        title="The considered edit."
        subtitle="Exceptional atelier outerwear and trousers offered for a brief seasonal window."
        products={saleItems}
      />
      <Footer />
    </>
  );
}
