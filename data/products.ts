import type { Product, Outfit } from "@/types";
import { assetManifest } from "./manifest";

const metadataDetails: Record<
  string,
  {
    materials: string[];
    description: string;
    badge?: string;
    isNew?: boolean;
    isSale?: boolean;
  }
> = {
  "veron-1": {
    badge: "New Arrival",
    isNew: true,
    materials: ["Water-Repellent Cotton Gabardine", "Double-Breasted Horn Buttons", "Buckled Storm Cuffs"],
    description: "Architectural double-breasted trench coat cut in stone cotton gabardine with an adjustable waist belt and storm flap.",
  },
  "veron-2": {
    isNew: false,
    materials: ["100% Brushed Cotton Flannel", "Four Patch Utility Pockets", "Horn Buttons"],
    description: "Structured forest-and-black buffalo check overshirt tailored with clean boxy shoulders and four utility pockets.",
  },
  "veron-3": {
    isNew: false,
    materials: ["Technical Ripstop Nylon", "Water-Repellent Coating", "Matte Metallic Zips"],
    description: "Precision-tailored matte black flight bomber with sleeve zip utility pocket, ribbed collar, and architectural silhouette.",
  },
  "veron-4": {
    isNew: false,
    materials: ["420gsm Organic Cotton Fleece", "Tonal Metal-Tipped Drawcord", "Reinforced Rib Cuffs"],
    description: "Structured heavyweight fleece joggers cut with clean tapered lines, welt pockets, and tonal metal-tipped drawstrings.",
  },
  "veron-5": {
    badge: "Bestseller",
    isNew: true,
    materials: ["Textured Jacquard Virgin Wool", "Notch Lapels", "Bemberg Cupro Lining"],
    description: "Three-button tailored charcoal overcoat crafted in textured tonal jacquard wool with welt pockets and clean drape.",
  },
  "veron-6": {
    isNew: false,
    materials: ["Wool-Blend Gabardine", "Single Front Pleats", "Concealed Trouser Hook"],
    description: "Enduring straight-leg tailored trousers designed with pressed front creases and crisp full-length proportions.",
  },
  "veron-7": {
    badge: "Atelier Edition",
    isNew: true,
    materials: ["Italian Virgin Wool Blend", "Notch Lapels & Patch Pockets", "Bemberg Cupro Lining"],
    description: "Single-breasted structured blazer in warm camel wool, tailored with relaxed patch pockets and sculptural drape.",
  },
  "veron-8": {
    isNew: false,
    materials: ["Raw Indigo Cotton Twill", "Flat-Front Waistband", "Side Slash Pockets"],
    description: "Tailored trouser-cut indigo denim with a flat-front waistband, pressed leg crease, and clean side slash pockets.",
  },
  "veron-9": {
    isNew: false,
    materials: ["Heavy Cotton Canvas", "Storm Hood & Flap Pockets", "Concealed Snap Placket"],
    description: "Weather-ready cobalt utility field parka equipped with four bellowed flap pockets and an adjustable storm hood.",
  },
  "veron-10": {
    badge: "Essential",
    isNew: false,
    materials: ["14oz Selvedge Denim", "Custom Engraved Rivets", "Classic 5-Pocket Styling"],
    description: "Classic straight-leg denim jeans rendered in a subtle vintage stonewash with authentic fade characteristics.",
  },
  "veron-11": {
    badge: "Limited Drop",
    isNew: true,
    materials: ["Heavyweight Wool Melange", "Contrasting Off-White Sleeves", "Striped Rib Knit"],
    description: "Heritage collegiate varsity bomber modernized in high-contrast monochrome with striped rib-knit collar and cuffs.",
  },
  "veron-12": {
    isNew: false,
    materials: ["Supple Brushed Suede", "Twin Chest Flap Pockets", "Matte Snap Fasteners"],
    description: "Timeless earth-brown suede trucker jacket with structured collar, dual buttoned chest pockets, and clean cropped hem.",
  },
  "veron-13": {
    badge: "Atelier Leather",
    isNew: false,
    materials: ["100% Top-Grain Distressed Leather", "Heavyweight Front Zipper", "Ribbed Wool-Blend Hem"],
    description: "Supple distressed tobacco leather flight jacket with spread collar, angled snap pockets, and rib-knit trim.",
  },
  "veron-14": {
    isNew: false,
    materials: ["Brushed Tobacco Wool Blend", "Belted Tab Cuffs", "Full Satin Lining"],
    description: "Relaxed longline wool overcoat in deep tobacco umber, detailed with wide notch lapels and buttoned cuff tabs.",
  },
  "veron-15": {
    isNew: false,
    materials: ["Wide-Wale Cotton Corduroy", "Double Front Pleats", "Deep Angled Pockets"],
    description: "Relaxed pleated corduroy trousers in espresso brown with rich vertical texture and a fluid straight drape.",
  },
  "veron-16": {
    isNew: false,
    materials: ["Soft Brushed Flannel", "Twin Flap Chest Pockets", "Dark Horn Buttons"],
    description: "Heavyweight brown-and-taupe plaid overshirt tailored to layer seamlessly over knits or under coats.",
  },
  "veron-17": {
    badge: "Flagship",
    isNew: true,
    materials: ["Full-Grain Lambskin Leather", "Stand Snap Collar", "Quilted Viscose Lining"],
    description: "Streamlined cafe-racer moto jacket crafted from butter-soft lambskin leather in a rich roasted coffee hue.",
  },
  "veron-18": {
    isNew: false,
    materials: ["Matte Ripstop Shell", "High-Loft Quilted Baffles", "Insulated Storm Hood"],
    description: "Warm olive-sage quilted down puffer jacket with high baffle collar, concealed zip placket, and elastic storm cuffs.",
  },
  "veron-19": {
    isNew: false,
    materials: ["Fine Flannel Wool Blend", "Flat-Front Waistband", "Pressed Center Crease"],
    description: "Tailored granite grey flannel trousers with clean flat-front construction, slash pockets, and crisp taper.",
  },
  "veron-20": {
    isNew: false,
    materials: ["Heather Wool-Touch Suiting", "Deep Inverted Pleats", "Wide-Leg Silhouette"],
    description: "Contemporary fluid trousers tailored in heather grey with deep front pleats and generous architectural drape.",
  },
  "veron-21": {
    badge: "Iconic",
    isNew: false,
    materials: ["14oz Rigid Indigo Denim", "Brushed Metal Shank Buttons", "Chest Flap Pockets"],
    description: "Authentic Type III denim trucker jacket featuring felled seams, twin chest flap pockets, and hand-finished stonewash.",
  },
  "veron-22": {
    isNew: false,
    materials: ["Chunky Fisherman Rib Knit", "V-Neck Horn Button Placket", "Patch Waist Pockets"],
    description: "Substantial midnight navy ribbed cardigan knit with deep V-neck placket, tonal horn buttons, and front patch pockets.",
  },
  "veron-23": {
    badge: "New Arrival",
    isNew: true,
    materials: ["Velvety Sandstone Suede", "Concealed Side Pockets", "Buttoned Tab Cuffs"],
    description: "Modern overshirt blouson cut in sandstone suede-finish fabric with clean horn buttons and structured collar.",
  },
  "veron-24": {
    badge: "Bestseller",
    isNew: false,
    materials: ["Durable Cotton Ripstop", "Expandable Bellows Pockets", "Buttoned Pocket Flaps"],
    description: "Tactical olive cargo trousers with articulated leg volume, buttoned thigh utility pockets, and reinforced stitching.",
  },
  "veron-25": {
    isNew: false,
    materials: ["Heavyweight Cotton Twill", "Four Utility Snap Pockets", "Drawcord Internal Waist"],
    description: "Rugged yet refined field blouson in olive drab featuring four buttoned bellows pockets and concealed zip storm placket.",
  },
  "veron-26": {
    isNew: true,
    materials: ["Structured Cotton Gabardine", "Contrast Dark Horn Buttons", "Belted Waist & Cuffs"],
    description: "Classic warm camel double-breasted trench coat with clean storm lapel, belted waist, and tailored longline fall.",
  },
  "veron-27": {
    isNew: false,
    materials: ["Peached Cotton Twill", "Double Front Pleats", "Horn Button Fastening"],
    description: "Warm sand pleated chinos cut with relaxed straight drape and garment-washed softness for everyday refinement.",
  },
  "veron-28": {
    badge: "Winter Flagship",
    isNew: true,
    materials: ["Heavyweight Waffle-Knit Cotton-Wool", "Ribbed Crewneck Collar", "Raglan-Inspired Shoulder"],
    description: "Tactile charcoal waffle-knit sweater crafted with dense three-dimensional stitchwork and structured rib cuffs.",
  },
  "veron-29": {
    badge: "Fresh Drop",
    isNew: true,
    materials: ["Heavy Cotton Twill", "Discreet Cargo Pockets", "Relaxed Tapered Hem"],
    description: "Clean ecru white cargo trousers tailored with concealed side utility pockets, pleated front, and tapered ankle.",
  },
  "veron-30": {
    isNew: false,
    materials: ["480gsm French Terry", "Double-Layered Hood", "Wide Ribbed Trim"],
    description: "Architectural ivory heavyweight hoodie with drop shoulders, seamless kangaroo pocket, and substantial ribbed cuffs.",
  },
  "veron-31": {
    isNew: false,
    materials: ["Brushed Cotton-Wool Blend", "Pressed Double Pleats", "Split Tailored Waistband"],
    description: "Silver heather tailored trousers featuring deep front pleats, fluid wide leg, and clean center crease.",
  },
  "veron-32": {
    isNew: true,
    materials: ["Fluid Twill Suiting", "Double Reverse Pleats", "Extended Waist Tab"],
    description: "Oatmeal wide-leg pleated trousers designed with generous architectural drape and refined tailored waistband.",
  },
};

export const products: Product[] = assetManifest.map((entry, index) => {
  const details = metadataDetails[entry.id] || {
    materials: ["Premium natural fibres", "Responsible European finishing"],
    description: "A considered wardrobe essential from the VeRoN Atelier collection.",
  };

  const isSale = !details.isNew && index % 4 === 0;
  const slug = entry.name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/-$/g, "");

  return {
    id: entry.id,
    slug,
    name: entry.name,
    category: entry.category,
    slot: entry.slot,
    price: entry.price,
    originalPrice: isSale ? Math.round(entry.price * 1.25) : undefined,
    rating: Number((4.6 + (index % 4) * 0.1).toFixed(1)),
    reviewCount: 16 + index * 5,
    cardImageUrl: entry.optimizedCardUrl || entry.essentialsUrl,
    outfitImageUrl: entry.optimizedOutfitUrl || entry.outfitUrl,
    detailImages: entry.detailImages,
    modelLayerUrl: entry.optimizedOutfitUrl || entry.outfitUrl,
    color: entry.color,
    colors: [entry.color],
    sizes: entry.slot === "bottom" ? ["28", "30", "32", "34", "36"] : ["S", "M", "L", "XL"],
    description: details.description,
    materials: details.materials,
    badge: details.badge,
    isNew: Boolean(details.isNew),
    isSale,
    tags: [entry.slot, entry.category, entry.color],
    matchConfidence: entry.matchConfidence,
  };
});

// Clean initial outfit state: intentional empty fitting studio (Awaiting user selection)
export const defaultOutfit: Outfit = {
  outerwear: null,
  top: null,
  bottom: null,
  footwear: null,
  headwear: null,
  accessories: null,
};

export const bySlug = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug);

export const byId = (id: string): Product | undefined =>
  products.find((p) => p.id === id);
