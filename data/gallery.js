export const MAIN_COLLECTION_KEYS = {
  THAMBULAM: "Thambulam",
  JEWELLERY: "Antique Jewellery",
  SAREES: "Sarees",
  KURTA_SETS: "Kurta Sets",
};

export const VALID_MAIN_COLLECTIONS = [
  MAIN_COLLECTION_KEYS.THAMBULAM,
  MAIN_COLLECTION_KEYS.JEWELLERY,
  MAIN_COLLECTION_KEYS.SAREES,
  MAIN_COLLECTION_KEYS.KURTA_SETS,
];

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

export const SAREES_CATEGORIES = [
  "Cotton Sarees",
  "Handloom Cotton Sarees",
  "Mysore Silk Sarees",
  "Ilkal & Kasuti Sarees",
  "Bridal Silk Sarees",
  "Chanderi & Organza Sarees",
  "Linen & Tissue Sarees",
  "Festive Handloom Sarees",
];

export const KURTA_CATEGORIES = [
  "Cotton Kurta Sets",
  "Cotton Silk Kurta Sets",
  "Chanderi & Organza Kurta Sets",
  "Linen & Handloom Kurta Sets",
  "Silk & Brocade Kurta Sets",
  "Festive Kurta Sets",
  "Anarkali & Ethnic Sets",
  "Haldi & Mehendi Kurta Sets",
];

export const SAREES_CLOTH_TYPES = [
  "Pure Cotton",
  "Handloom Cotton",
  "Mulmul Cotton",
  "Mysore Silk",
  "Pure Silk",
  "Ilkal & Kasuti",
  "Kanjeevaram Silk",
  "Banarasi Silk",
  "Chanderi Silk",
  "Cotton Silk",
  "Organza",
  "Tissue Silk",
  "Linen",
  "Georgette",
];

export const KURTA_CLOTH_TYPES = [
  "Pure Cotton",
  "Mulmul Cotton",
  "Handloom Cotton",
  "Cotton Silk",
  "Silk & Brocade",
  "Chanderi Silk",
  "Chanderi Cotton",
  "Organza",
  "Linen",
  "Muslin Silk",
  "Georgette",
  "Rayon / Modal Blend",
];

export const CLOTH_TYPES_BY_COLLECTION = {
  [MAIN_COLLECTION_KEYS.SAREES]: SAREES_CLOTH_TYPES,
  [MAIN_COLLECTION_KEYS.KURTA_SETS]: KURTA_CLOTH_TYPES,
};

export function requiresClothType(mainCollection) {
  return (
    mainCollection === MAIN_COLLECTION_KEYS.SAREES ||
    mainCollection === MAIN_COLLECTION_KEYS.KURTA_SETS
  );
}

export const MAIN_COLLECTIONS = {
  [MAIN_COLLECTION_KEYS.THAMBULAM]: {
    key: MAIN_COLLECTION_KEYS.THAMBULAM,
    label: "Thambulam & Wedding Collections",
    shortLabel: "Thambulam",
    cardTitle: "Thambulam Collection",
    href: "/thambulam",
    coverImage: "/images/hero/hero-thambulam.jpg",
    subtitle: "Karnataka Tambula, Bagina & Ceremonial Trays",
    description:
      "Handcrafted wedding Thambulam plates, Seer & Bagina arrangements, traditional gift trays, and auspicious return gifts.",
    categories: THAMBULAM_CATEGORIES,
  },
  [MAIN_COLLECTION_KEYS.JEWELLERY]: {
    key: MAIN_COLLECTION_KEYS.JEWELLERY,
    label: "Antique & Traditional Jewellery",
    shortLabel: "Antique Jewellery",
    cardTitle: "Antique Jewellery",
    href: "/jewellery",
    coverImage: "/images/collections/jewellery/bridal-set.jpg",
    subtitle: "Temple, Kemp, Lakshmi & Bridal Heirlooms",
    description:
      "Close-up curated antique gold, Kemp stone, Lakshmi temple harams, Nakshi bangles, jhumkas, and Karnataka bridal sets.",
    categories: JEWELLERY_CATEGORIES,
  },
  [MAIN_COLLECTION_KEYS.SAREES]: {
    key: MAIN_COLLECTION_KEYS.SAREES,
    label: "Traditional & Bridal Sarees",
    shortLabel: "Sarees",
    cardTitle: "Sarees",
    href: "/sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Mysore Silk, Ilkal & Handloom Drapes",
    description:
      "Timeless Karnataka Mysore Silk, Ilkal Kasuti weaves, and bridal silk sarees curated for auspicious occasions.",
    categories: SAREES_CATEGORIES,
  },
  [MAIN_COLLECTION_KEYS.KURTA_SETS]: {
    key: MAIN_COLLECTION_KEYS.KURTA_SETS,
    label: "Festive & Ethnic Kurta Sets",
    shortLabel: "Kurta Sets",
    cardTitle: "Kurta Sets",
    href: "/kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Silk, Brocade & Celebratory Ensembles",
    description:
      "Graceful festive kurta sets, brocade ethnic silhouettes, and celebratory outfits crafted for weddings and rituals.",
    categories: KURTA_CATEGORIES,
  },
};

export const GALLERY_CATEGORIES = [
  "All",
  ...THAMBULAM_CATEGORIES,
  ...JEWELLERY_CATEGORIES,
  ...SAREES_CATEGORIES,
  ...KURTA_CATEGORIES,
];

export const CATEGORY_DETAILS = {
  // A. Thambulam & Traditional Wedding Collections
  "Wedding Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "wedding-thambulam",
    coverImage: "/images/hero/hero-thambulam.jpg",
    subtitle: "Dhare Muhurta, Seer & Bagina Trays",
    description:
      "Mysore Silk, fragrant Mysore Mallige, and antique brass accents curated for grand Karnataka weddings.",
  },
  "Traditional Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "traditional-thambulam",
    coverImage: "/images/collections/thambulam/traditional-thambulam.jpg",
    subtitle: "Veelyada Ele & Arishina-Kumkuma Sets",
    description:
      "Timeless Nakshi brass platters with betel leaves, areca nuts, turmeric roots, and sacred motifs.",
  },
  "Premium Thambulam": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "premium-thambulam",
    coverImage: "/images/collections/thambulam/premium-thambulam.jpg",
    subtitle: "Heirloom Silver & Mysore Palace Editions",
    description:
      "Carved German silver platters, velvet linings, and heritage keepsakes for revered elders and VIP guests.",
  },
  "Return Gifts": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "return-gifts",
    coverImage: "/images/collections/thambulam/return-gifts.jpg",
    subtitle: "Auspicious Bagina & Guest Keepsakes",
    description:
      "Ilkal brocade potli bags, artisanal brass deepas, and Mysore sandalwood gift hampers.",
  },
  "Traditional Gift Trays": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "traditional-gift-trays",
    coverImage: "/images/collections/thambulam/traditional-gift-trays.jpg",
    subtitle: "Ceremonial Silk & Dry Fruit Hampers",
    description:
      "Bespoke embroidered gift trays tailored for Varapuja, Odi-Akki, and auspicious family gifting.",
  },
  "Special Occasion Decorations": {
    mainCollection: MAIN_COLLECTION_KEYS.THAMBULAM,
    slug: "special-occasion-decorations",
    coverImage: "/images/collections/thambulam/special-occasions.jpg",
    subtitle: "Seemantha, Nischitartha & Gruhapravesha",
    description:
      "Custom festive trays adorned with green glass bangles, lotus blossoms, and auspicious Nanda Deepas.",
  },

  // B. Antique & Traditional Jewellery Collections
  "Antique Gold Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "antique-gold-jewellery",
    coverImage: "/images/collections/jewellery/kemp-choker.jpg",
    subtitle: "22k Matte Antique Finish",
    description:
      "Rich matte antique gold creations celebrating intricate granulation, filigree, and heritage artistry.",
  },
  "Temple Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "temple-jewellery",
    coverImage: "/images/collections/jewellery/temple-haram.jpg",
    subtitle: "Sacred Nakshi & Gopuram Motifs",
    description:
      "Classical South Indian temple jewellery crafted with divine reliefs, peacocks, and heritage finish.",
  },
  "Traditional Necklaces & Harams": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "traditional-necklaces-harams",
    coverImage: "/images/collections/jewellery/temple-haram.jpg",
    subtitle: "Kasu Mala, Manga Mala & Long Harams",
    description:
      "Layered coin harams, mango-motif necklaces, and statement chokers designed for bridal grandeur.",
  },
  "Antique Bangles & Bracelets": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "antique-bangles-bracelets",
    coverImage: "/images/collections/jewellery/antique-bangles.jpg",
    subtitle: "Nakshi Kadas & Kemp Valayal",
    description:
      "Hand-carved antique gold kadas and stone-studded bangles with timeless temple motifs.",
  },
  "Jhumkas & Traditional Earrings": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "jhumkas-traditional-earrings",
    coverImage: "/images/collections/jewellery/lakshmi-jhumka.jpg",
    subtitle: "Temple Bells & Pearl Mattal",
    description:
      "Sculpted antique gold jhumkas paired with pearl-strung ear chains for effortless bridal grace.",
  },
  "Maang Tikka & Head Ornaments": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "maang-tikka-head-ornaments",
    coverImage: "/images/collections/jewellery/maang-tikka.jpg",
    subtitle: "Netti Chutti, Surya & Chandra",
    description:
      "Regal Karnataka bridal headpieces and temple hair ornaments studded with Kemp stones and pearls.",
  },
  "Kemp Stone Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "kemp-stone-jewellery",
    coverImage: "/images/collections/jewellery/kemp-choker.jpg",
    subtitle: "Ruby & Emerald Cabochon Classics",
    description:
      "Authentic deep-red and emerald Kemp stones set in antique gold with delicate ghungroo drops.",
  },
  "Lakshmi Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "lakshmi-jewellery",
    coverImage: "/images/collections/jewellery/temple-haram.jpg",
    subtitle: "Ashtalakshmi & Coin Treasures",
    description:
      "Auspicious Goddess Lakshmi embossed harams, pendants, and jhumkas symbolising prosperity.",
  },
  "Traditional Bridal Jewellery Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "traditional-bridal-jewellery-sets",
    coverImage: "/images/collections/jewellery/bridal-set.jpg",
    subtitle: "Complete Muhurta Ensembles",
    description:
      "Coordinated bridal haram, choker, oddiyanam, jhumkas, and bangles styled for Karnataka weddings.",
  },
  "Karnataka Heritage Jewellery": {
    mainCollection: MAIN_COLLECTION_KEYS.JEWELLERY,
    slug: "karnataka-heritage-jewellery",
    coverImage: "/images/collections/jewellery/bridal-set.jpg",
    subtitle: "Mysore & Coastal Kannada Classics",
    description:
      "Signature Karnataka heirloom silhouettes inspired by Mysore royal courts and heritage temples.",
  },

  // C. Traditional & Bridal Sarees
  "Cotton Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "cotton-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Breathable Pure Cotton Weaves",
    description:
      "Graceful pure cotton sarees featuring traditional borders, temple motifs, and effortless all-day elegance.",
  },
  "Handloom Cotton Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "handloom-cotton-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Artisanal Loomed Cotton Drapes",
    description:
      "Handwoven cotton sarees celebrating crisp craftsmanship, zari selvedges, and heritage motifs.",
  },
  "Mysore Silk Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "mysore-silk-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Pure Zari & Heritage Borders",
    description:
      "Lustrous Mysore Silk sarees woven with classic gold zari borders for weddings and auspicious ceremonies.",
  },
  "Ilkal & Kasuti Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "ilkal-kasuti-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "North Karnataka Handloom Craft",
    description:
      "Authentic Ilkal and Kasuti embroidered weaves celebrating timeless Karnataka textile heritage.",
  },
  "Bridal Silk Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "bridal-silk-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Muhurta & Reception Drapes",
    description:
      "Opulent bridal silk sarees paired seamlessly with Dhavitara antique temple jewellery.",
  },
  "Chanderi & Organza Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "chanderi-organza-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Sheer Festive Shimmer & Zari",
    description:
      "Lightweight Chanderi silk and embroidered organza sarees designed for receptions and celebratory occasions.",
  },
  "Linen & Tissue Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "linen-tissue-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Crisp Contemporary Heritage",
    description:
      "Refined pure linen and metallic tissue sarees blending breathable comfort with festive radiance.",
  },
  "Festive Handloom Sarees": {
    mainCollection: MAIN_COLLECTION_KEYS.SAREES,
    slug: "festive-handloom-sarees",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    subtitle: "Graceful Celebration Weaves",
    description:
      "Lightweight handloom and cotton-silk drapes ideal for Seemantha, Nischitartha, and family festivities.",
  },

  // D. Festive & Ethnic Kurta Sets
  "Cotton Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "cotton-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Pure Cotton & Breathable Everyday Elegance",
    description:
      "Soft pure cotton and mulmul kurta sets accented with delicate prints, lace trims, and coordinated dupattas.",
  },
  "Cotton Silk Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "cotton-silk-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Soft Luster & Ceremonial Comfort",
    description:
      "Cotton-silk kurta sets crafted with subtle sheen, antique gota work, and graceful silhouettes for pujas and gatherings.",
  },
  "Chanderi & Organza Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "chanderi-organza-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Gossamer Weaves & Delicate Zari",
    description:
      "Airy Chanderi and organza kurta sets featuring handcrafted embroidery and scalloped dupattas.",
  },
  "Linen & Handloom Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "linen-handloom-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Textured Artisanal Ensembles",
    description:
      "Earthy handloom and breathable linen kurta sets styled for timeless daytime festivities.",
  },
  "Festive Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "festive-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Embroidered Ceremonial Ensembles",
    description:
      "Refined kurta sets adorned with antique zari accents and coordinated dupattas.",
  },
  "Silk & Brocade Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "silk-brocade-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Rich Heritage Silhouettes",
    description:
      "Regal silk and brocade kurta ensembles tailored for pujas, engagements, and wedding festivities.",
  },
  "Anarkali & Ethnic Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "anarkali-ethnic-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Flowing Traditional Grace",
    description:
      "Classic flared Anarkali and ethnic kurta sets crafted in cream, maroon, and antique gold tones.",
  },
  "Haldi & Mehendi Kurta Sets": {
    mainCollection: MAIN_COLLECTION_KEYS.KURTA_SETS,
    slug: "haldi-mehendi-kurta-sets",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    subtitle: "Pre-Wedding Ceremony Outfits",
    description:
      "Vibrant, comfortable ethnic kurta sets curated for Haldi, Mehendi, and intimate family gatherings.",
  },
};

const JEWELLERY_CATEGORY_SET = new Set(
  JEWELLERY_CATEGORIES.map((c) => c.toLowerCase())
);
const SAREES_CATEGORY_SET = new Set(
  SAREES_CATEGORIES.map((c) => c.toLowerCase())
);
const KURTA_CATEGORY_SET = new Set(
  KURTA_CATEGORIES.map((c) => c.toLowerCase())
);

/**
 * Resolves the main collection ("Thambulam", "Antique Jewellery", "Sarees", or "Kurta Sets")
 * from an explicit value or by matching the subcategory name.
 */
export function inferMainCollection(category, explicitMainCollection) {
  if (VALID_MAIN_COLLECTIONS.includes(explicitMainCollection)) {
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

  if (
    SAREES_CATEGORY_SET.has(normalizedCat) ||
    normalizedCat.includes("saree") ||
    normalizedCat.includes("ilkal") ||
    normalizedCat.includes("mysore silk")
  ) {
    return MAIN_COLLECTION_KEYS.SAREES;
  }

  if (
    KURTA_CATEGORY_SET.has(normalizedCat) ||
    normalizedCat.includes("kurta") ||
    normalizedCat.includes("anarkali")
  ) {
    return MAIN_COLLECTION_KEYS.KURTA_SETS;
  }

  return MAIN_COLLECTION_KEYS.THAMBULAM;
}

/**
 * Static baseline products cleared so all products are managed freshly
 * through the Admin Panel and Cloudinary storage.
 */
export const galleryItems = [];
