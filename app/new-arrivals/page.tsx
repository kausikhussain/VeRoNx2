import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FilteredCollectionView } from "@/components/products/FilteredCollectionView";
import { products } from "@/data/products";

export default function NewArrivals() {
  const newItems = products.filter((p) => p.isNew);

  return (
    <>
      <Header />
      <FilteredCollectionView
        eyebrow={`Just In · AW26 (${newItems.length} Pieces)`}
        title="New arrivals"
        subtitle="Curated seasonal silhouettes for the months ahead, paired 1:1 from studio garment to model fit."
        products={newItems}
      />
      <Footer />
    </>
  );
}
