export const MAIN_COLLECTION_KEYS = {
  THAMBULAM: "Thambulam",
  JEWELLERY: "Antique Jewellery",
};

export const THAMBULAM_CATEGORIES = [
  "Wedding Thambulam",
  "Traditional Thambulam",
  "Premium Thambulam",
  "Return Gifts",
  "Traditional Gift Trays",
  "Special Occasion Decorations",
];

export const JEWELLERY_CATEGORIES = [
  "Antique Gold Jewellery",
  "Temple Jewellery",
  "Traditional Necklaces & Harams",
  "Antique Bangles & Bracelets",
  "Jhumkas & Traditional Earrings",
  "Maang Tikka & Head Ornaments",
  "Kemp Stone Jewellery",
  "Lakshmi Jewellery",
  "Traditional Bridal Jewellery Sets",
  "Karnataka Heritage Jewellery",
];

export const MAIN_COLLECTIONS = {
  [MAIN_COLLECTION_KEYS.THAMBULAM]: {
    key: MAIN_COLLECTION_KEYS.THAMBULAM,
    label: "Thambulam & Wedding Collections",
    shortLabel: "Thambulam",
    href: "/thambulam",
    subtitle: "Karnataka Tambula, Bagina & Ceremonial Trays",
    description:
      "Handcrafted wedding Thambulam plates, Seer & Bagina arrangements, traditional gift trays, and auspicious return gifts.",
    categories: THAMBULAM_CATEGORIES,
  },
  [MAIN_COLLECTION_KEYS.JEWELLERY]: {
    key: MAIN_COLLECTION_KEYS.JEWELLERY,
    label: "Antique & Traditional Jewellery",
    shortLabel: "Antique Jewellery",
    href: "/jewellery",
    subtitle: "Temple, Kemp, Lakshmi & Bridal Heirlooms",
    description:
      "Close-up curated antique gold, Kemp stone, Lakshmi temple harams, Nakshi bangles, jhumkas, and Karnataka bridal sets.",
    categories: JEWELLERY_CATEGORIES,
  },
};

export const GALLERY_CATEGORIES = [
  "All",
  ...THAMBULAM_CATEGORIES,
  ...JEWELLERY_CATEGORIES,
];

export const CATEGORY_DETAILS = {
  // A. Thambulam & Traditional Wedding Collections
  "Wedding Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "wedding-thambulam",
    subtitle: "Dhare Muhurta, Seer & Bagina Trays",
    description:
      "Mysore Silk, fragrant Mysore Mallige, and antique brass accents curated for grand Karnataka weddings.",
  },
  "Traditional Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "traditional-thambulam",
    subtitle: "Veelyada Ele & Arishina-Kumkuma Sets",
    description:
      "Timeless Nakshi brass platters with betel leaves, areca nuts, turmeric roots, and sacred motifs.",
  },
  "Premium Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "premium-thambulam",
    subtitle: "Heirloom Silver & Mysore Palace Editions",
    description:
      "Carved German silver platters, velvet linings, and heritage keepsakes for revered elders and VIP guests.",
  },
  "Return Gifts": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "return-gifts",
    subtitle: "Auspicious Bagina & Guest Keepsakes",
    description:
      "Ilkal brocade potli bags, artisanal brass deepas, and Mysore sandalwood gift hampers.",
  },
  "Traditional Gift Trays": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "traditional-gift-trays",
    subtitle: "Ceremonial Silk & Dry Fruit Hampers",
    description:
      "Bespoke embroidered gift trays tailored for Varapuja, Odi-Akki, and auspicious family gifting.",
  },
  "Special Occasion Decorations": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "special-occasion-decorations",
    subtitle: "Seemantha, Nischitartha & Gruhapravesha",
    description:
      "Custom festive trays adorned with green glass bangles, lotus blossoms, and auspicious Nanda Deepas.",
  },

  // B. Antique & Traditional Jewellery Collections
  "Antique Gold Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "antique-gold-jewellery",
    subtitle: "22k Matte Antique Finish",
    description:
      "Rich matte antique gold creations celebrating intricate granulation, filigree, and heritage artistry.",
  },
  "Temple Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "temple-jewellery",
    subtitle: "Sacred Nakshi & Gopuram Motifs",
    description:
      "Classical South Indian temple jewellery crafted with divine reliefs, peacocks, and heritage finish.",
  },
  "Traditional Necklaces & Harams": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "traditional-necklaces-harams",
    subtitle: "Kasu Mala, Manga Mala & Long Harams",
    description:
      "Layered coin harams, mango-motif necklaces, and statement chokers designed for bridal grandeur.",
  },
  "Antique Bangles & Bracelets": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "antique-bangles-bracelets",
    subtitle: "Nakshi Kadas & Kemp Valayal",
    description:
      "Hand-carved antique gold kadas and stone-studded bangles with timeless temple motifs.",
  },
  "Jhumkas & Traditional Earrings": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "jhumkas-traditional-earrings",
    subtitle: "Temple Bells & Pearl Mattal",
    description:
      "Sculpted antique gold jhumkas paired with pearl-strung ear chains for effortless bridal grace.",
  },
  "Maang Tikka & Head Ornaments": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "maang-tikka-head-ornaments",
    subtitle: "Netti Chutti, Surya & Chandra",
    description:
      "Regal Karnataka bridal headpieces and temple hair ornaments studded with Kemp stones and pearls.",
  },
  "Kemp Stone Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "kemp-stone-jewellery",
    subtitle: "Ruby & Emerald Cabochon Classics",
    description:
      "Authentic deep-red and emerald Kemp stones set in antique gold with delicate ghungroo drops.",
  },
  "Lakshmi Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "lakshmi-jewellery",
    subtitle: "Ashtalakshmi & Coin Treasures",
    description:
      "Auspicious Goddess Lakshmi embossed harams, pendants, and jhumkas symbolising prosperity.",
  },
  "Traditional Bridal Jewellery Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "traditional-bridal-jewellery-sets",
    subtitle: "Complete Muhurta Ensembles",
    description:
      "Coordinated bridal haram, choker, oddiyanam, jhumkas, and bangles styled for Karnataka weddings.",
  },
  "Karnataka Heritage Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "karnataka-heritage-jewellery",
    subtitle: "Mysore & Coastal Kannada Classics",
    description:
      "Signature Karnataka heirloom silhouettes inspired by Mysore royal courts and heritage temples.",
  },
};

const JEWELLERY_CATEGORY_SET = new Set(
  JEWELLERY_CATEGORIES.map((c) => c.toLowerCase())
);

/**
 * Resolves the main collection ("Thambulam" or "Antique Jewellery")
 * from an explicit value or by matching the subcategory name.
 */
export function inferMainCollection(category, explicitMainCollection) {
  if (
    explicitMainCollection === MAIN_COLLECTION_KEYS.JEWELLERY ||
    explicitMainCollection === MAIN_COLLECTION_KEYS.THAMBULAM
  ) {
    return explicitMainCollection;
  }

  const normalizedCat = String(category || "").trim().toLowerCase();
  if (
    JEWELLERY_CATEGORY_SET.has(normalizedCat) ||
    normalizedCat.includes("jewel") ||
    normalizedCat.includes("haram") ||
    normalizedCat.includes("jhumka") ||
    normalizedCat.includes("bangle") ||
    normalizedCat.includes("kemp") ||
    normalizedCat.includes("lakshmi") ||
    normalizedCat.includes("tikka")
  ) {
    return MAIN_COLLECTION_KEYS.JEWELLERY;
  }

  return MAIN_COLLECTION_KEYS.THAMBULAM;
}

/**
 * Master gallery dataset.
 * Local baseline images live under `public/images/`.
 * `price` is optional — omit or set to null to display "Price on Request".
 * `isSample: true` marks initial sample display items for the Antique Jewellery showcase.
 */
export const galleryItems = [
  // ==========================================
  // A. Thambulam & Traditional Wedding Items
  // ==========================================
  {
    id: "wed-01",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Wedding Thambulam Design 01",
    category: "Wedding Thambulam",
    price: "₹1,450 / set",
    image: "/images/wedding-thambulam/wedding-thambulam-01.jpg",
    alt: "Royal maroon and antique gold Mysore Silk bordered Karnataka wedding Tambula tray with painted coconut and veelyada ele betel leaves",
    description:
      "Mysore Silk maroon and antique gold bordered wedding platter styled with a hand-painted bridal kalasha coconut, neatly folded veelyada ele betel leaves, brass arishina-kumkuma bowls, and fresh Mysore Mallige buds.",
    featured: true,
    tag: "Bridal Favorite",
    isSample: false,
  },
  {
    id: "wed-02",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Wedding Thambulam Design 02",
    category: "Wedding Thambulam",
    price: "₹1,650 / set",
    image: "/images/wedding-thambulam/wedding-thambulam-02.jpg",
    alt: "Pastel pink and gold floral Karnataka Wedding Bagina Tambula platter with pearl-trimmed potli and lotus accents",
    description:
      "Soft blush pink and gold floral Bagina Tambula platter featuring lotus accents, a pearl-trimmed silk potli pouch, mirror-work coconut, and fragrant rose petals for Dhare Muhurta.",
    featured: true,
    tag: "Signature",
    isSample: false,
  },
  {
    id: "trad-01",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Traditional Thambulam Design 01",
    category: "Traditional Thambulam",
    price: "₹850 / set",
    image: "/images/traditional-thambulam/traditional-thambulam-01.jpg",
    alt: "Classic Karnataka Nakshi brass Tambula plate with fresh veelyada ele betel leaves, mango leaves, turmeric, and Mysore Mallige",
    description:
      "Authentic Karnataka Nakshi brass Tambula plate arranged with fresh veelyada ele betel leaves, adike areca nuts, whole turmeric roots, mango leaves, kumkuma box, and strung Mysore Mallige jasmine.",
    featured: true,
    tag: "Bestseller",
    isSample: false,
  },
  {
    id: "trad-02",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Traditional Thambulam Design 02",
    category: "Traditional Thambulam",
    price: "₹750 / set",
    image: "/images/traditional-thambulam/traditional-thambulam-02.jpg",
    alt: "Handwoven bamboo Morada Bagina and gold-bordered traditional Tambula basket set with turmeric coconut and brass deepa",
    description:
      "Handwoven bamboo Morada-inspired and gold-bordered Tambula basket set with an arishina-anointed sacred coconut, betel leaf fan arrangement, banana, and warm brass deepa.",
    featured: false,
    tag: "Classic Heritage",
    isSample: false,
  },
  {
    id: "prem-01",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Premium Thambulam Design 01",
    category: "Premium Thambulam",
    price: "₹2,400 / set",
    image: "/images/premium-thambulam/premium-thambulam-01.jpg",
    alt: "Carved German silver and antique gold Tambula platter with royal maroon velvet lining and peacock arishina-kumkuma bowls",
    description:
      "Carved German silver and antique gold Tambula platter lined with royal maroon velvet, complete with embossed peacock arishina-kumkuma bowls, pearl-beaded coconut cover, and saffron Mysore Silk wrap.",
    featured: true,
    tag: "Heirloom",
    isSample: false,
  },
  {
    id: "prem-02",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Premium Thambulam Design 02",
    category: "Premium Thambulam",
    price: null,
    image: "/images/premium-thambulam/premium-thambulam-02.jpg",
    alt: "Mysore Palace heritage inspired Tambula hamper tray with gold filigree border and crystal lotus deepa",
    description:
      "Opulent Mysore heritage inspired Tambula hamper tray framed with antique gold filigree, featuring a crystal-studded lotus deepa, Mysore Silk brocade potli, sandalwood, and fresh pink lotus buds.",
    featured: true,
    tag: "Royal Edition",
    isSample: false,
  },
  {
    id: "ret-01",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Return Gift Hamper Design 01",
    category: "Return Gifts",
    price: "₹650 / box",
    image: "/images/return-gifts/return-gifts-01.jpg",
    alt: "Curated Karnataka wedding return gift set with Ilkal brocade silk potli bags, engraved brass deepas, and ivory keepsake box",
    description:
      "Curated Maduve guest keepsake featuring Ilkal-inspired brocade silk potli bags in deep maroon and gold, miniature engraved brass deepas, and a custom gold-foiled ivory gift box.",
    featured: true,
    tag: "Guest Favorite",
    isSample: false,
  },
  {
    id: "ret-02",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Return Gift Hamper Design 02",
    category: "Return Gifts",
    price: "₹580 / hamper",
    image: "/images/return-gifts/return-gifts-02.jpg",
    alt: "Artisanal brass kumkuma bharani, Mysore sandalwood soap, and attar vial inside a pastel pink silk gift basket",
    description:
      "Artisanal brass kumkuma bharani paired with pure Mysore sandalwood soap and traditional attar inside a gold-trimmed woven jute and pastel pink silk gift hamper.",
    featured: false,
    tag: "Eco-Luxury",
    isSample: false,
  },
  {
    id: "spec-01",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Seemantha & Nischitartha Tambula 01",
    category: "Special Occasion Decorations",
    price: "₹1,250 / set",
    image: "/images/special-occasion-decorations/special-occasion-01.jpg",
    alt: "Karnataka Nischitartha and Seemantha Bale Shastra Tambula tray with green and gold glass bangles and jasmine garlands",
    description:
      "Auspicious Nischitartha and Seemantha Bale Shastra bangle tray adorned with green and gold glass bangles, arishina-painted coconut, Mysore Mallige garlands, and rose petals on cream silk.",
    featured: false,
    tag: "Seemantha Special",
    isSample: false,
  },
  {
    id: "spec-02",
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    name: "Gruhapravesha Uruli Tambula 02",
    category: "Special Occasion Decorations",
    price: null,
    image: "/images/special-occasion-decorations/special-occasion-02.jpg",
    alt: "Gruhapravesha auspicious Tambula uruli centerpiece with floating pink lotus blossoms and brass Nanda Deepa lamp",
    description:
      "Sacred Gruhapravesha centerpiece pairing a traditional brass uruli filled with floating pink lotus blossoms, a brass Nanda Deepa lamp, and decorated Rangoli Tambula platter.",
    featured: false,
    tag: "Housewarming",
    isSample: false,
  },

  // ==========================================
  // B. Antique & Traditional Jewellery (Sample Display Collection)
  // ==========================================
  {
    id: "jew-sample-01",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Ashtalakshmi Kasu Haram (Sample)",
    category: "Lakshmi Jewellery",
    price: null,
    image: "/images/antique-jewellery/temple-haram-01.jpg",
    alt: "Close-up of antique gold Karnataka temple Lakshmi Kasu Mala haram necklace with fine gold granulation on cream Mysore silk",
    description:
      "Sample display piece showcasing a classic Karnataka Lakshmi Kasu Mala haram in matte antique gold with embossed temple coin motifs and delicate pearl drops.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
  {
    id: "jew-sample-02",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Mysore Kemp Stone Choker (Sample)",
    category: "Kemp Stone Jewellery",
    price: null,
    image: "/images/antique-jewellery/kemp-choker-01.jpg",
    alt: "Close-up of traditional ruby-red and emerald Kemp stone antique gold choker necklace with hanging gold ghungroo beads",
    description:
      "Sample display piece featuring cabochon ruby-red and emerald Kemp stones framed in antique gold filigree, finished with traditional pearl clusters and ghungroo beads.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
  {
    id: "jew-sample-03",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Temple Lakshmi Jhumkas & Mattal (Sample)",
    category: "Jhumkas & Traditional Earrings",
    price: null,
    image: "/images/antique-jewellery/lakshmi-jhumka-01.jpg",
    alt: "Close-up of antique gold temple Lakshmi Jhumka earrings with pearl-strung ear chains on cream silk",
    description:
      "Sample display piece highlighting sculpted Nakshi temple Lakshmi jhumkas paired with delicate pearl-studded ear chains and fine gold bell drops.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
  {
    id: "jew-sample-04",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Carved Nakshi Temple Bangles (Sample)",
    category: "Antique Bangles & Bracelets",
    price: null,
    image: "/images/antique-jewellery/antique-bangles-01.jpg",
    alt: "Close-up of carved antique gold Nakshi temple bangles and Kemp-studded kadas on cream and maroon silk",
    description:
      "Sample display piece displaying hand-carved peacock and Lakshmi Nakshi kadas in rich antique gold patina accented with ruby and green Kemp stones.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
  {
    id: "jew-sample-05",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Bridal Netti Chutti & Surya Chandra (Sample)",
    category: "Maang Tikka & Head Ornaments",
    price: null,
    image: "/images/antique-jewellery/maang-tikka-01.jpg",
    alt: "Close-up of traditional Karnataka bridal Kemp Maang Tikka Netti Chutti with Surya and Chandra ornaments",
    description:
      "Sample display piece of heritage Karnataka bridal head ornaments combining an intricate Kemp-studded Netti Chutti with classic Surya and Chandra hair accents.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
  {
    id: "jew-sample-06",
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    name: "Karnataka Bridal Heritage Ensemble (Sample)",
    category: "Traditional Bridal Jewellery Sets",
    price: null,
    image: "/images/antique-jewellery/bridal-set-01.jpg",
    alt: "Close-up of complete Karnataka bridal antique gold and temple jewellery set on deep maroon velvet",
    description:
      "Sample display piece illustrating a coordinated Muhurta bridal ensemble including temple haram, Kemp choker, jhumkas, carved kadas, and oddiyanam.",
    featured: true,
    tag: "Sample Display",
    isSample: true,
  },
];
