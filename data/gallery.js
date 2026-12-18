export const MAIN_COLLECTION_KEYS = {
  THAMBULAM: "Thambulam",
  JEWELLERY: "Antique Jewellery",
  SAREES: "Sarees",
  KURTA_SETS: "Kurta Sets",
};

export const DEFAULT_COLLECTION_IDS = {
  THAMBULAM: "col-thambulam",
  JEWELLERY: "col-antique-jewellery",
  SAREES: "col-sarees",
  KURTA_SETS: "col-kurta-sets",
};

export const DEFAULT_COLLECTION_COVER_FALLBACK =
  "/images/hero/hero-thambulam.jpg";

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

export const DEFAULT_COLLECTIONS = [
  {
    collectionId: DEFAULT_COLLECTION_IDS.THAMBULAM,
    slug: "thambulam",
    legacyHref: "/thambulam",
    href: "/thambulam",
    name: MAIN_COLLECTION_KEYS.THAMBULAM,
    title: "Thambulam & Traditional Wedding Collections",
    shortLabel: "Thambulam",
    cardTitle: "Thambulam Collection",
    eyebrow: "Karnataka Ceremonial Artistry",
    subtitle: "Karnataka Tambula, Bagina & Ceremonial Trays",
    description:
      "Explore handcrafted Karnataka Wedding Thambulam plates, Tambula & Bagina arrangements, traditional gift trays, and auspicious return gifts styled with Mysore Silk, fresh Mysore Mallige, and antique brass.",
    coverImage: "/images/hero/hero-thambulam.jpg",
    fieldLabel: "Subcategory",
    usesClothType: false,
    sortOrder: 0,
    subcategories: THAMBULAM_CATEGORIES,
    legacyNames: ["Thambulam", "Thambulam & Wedding Collections"],
    isDefault: true,
  },
  {
    collectionId: DEFAULT_COLLECTION_IDS.JEWELLERY,
    slug: "jewellery",
    legacyHref: "/jewellery",
    href: "/jewellery",
    name: MAIN_COLLECTION_KEYS.JEWELLERY,
    title: "Antique & Traditional Jewellery Collections",
    shortLabel: "Antique Jewellery",
    cardTitle: "Antique Jewellery",
    eyebrow: "Heirloom Craftsmanship",
    subtitle: "Temple, Kemp, Lakshmi & Bridal Heirlooms",
    description:
      "Discover close-up curated Antique Gold, Temple, Kemp Stone, and Lakshmi Jewellery — from regal Kasu Harams and Nakshi bangles to jhumkas, Netti Chutti head ornaments, and complete Karnataka bridal ensembles.",
    coverImage: "/images/collections/jewellery/bridal-set.jpg",
    fieldLabel: "Subcategory",
    usesClothType: false,
    sortOrder: 1,
    subcategories: JEWELLERY_CATEGORIES,
    legacyNames: ["Antique Jewellery", "Antique & Traditional Jewellery"],
    isDefault: true,
  },
  {
    collectionId: DEFAULT_COLLECTION_IDS.SAREES,
    slug: "sarees",
    legacyHref: "/sarees",
    href: "/sarees",
    name: MAIN_COLLECTION_KEYS.SAREES,
    title: "Traditional & Bridal Sarees",
    shortLabel: "Sarees",
    cardTitle: "Sarees",
    eyebrow: "Karnataka Handloom & Silk",
    subtitle: "Mysore Silk, Ilkal & Handloom Drapes",
    description:
      "Explore curated Mysore Silk, Ilkal & Kasuti weaves, pure cotton, and bridal silk sarees crafted with rich zari borders for weddings and auspicious celebrations.",
    coverImage: "/images/collections/sarees/sarees-cover.jpg",
    fieldLabel: "Cloth Type",
    usesClothType: true,
    sortOrder: 2,
    subcategories: SAREES_CLOTH_TYPES,
    legacySubcategories: SAREES_CATEGORIES,
    legacyNames: ["Sarees", "Traditional & Bridal Sarees"],
    isDefault: true,
  },
  {
    collectionId: DEFAULT_COLLECTION_IDS.KURTA_SETS,
    slug: "kurta-sets",
    legacyHref: "/kurta-sets",
    href: "/kurta-sets",
    name: MAIN_COLLECTION_KEYS.KURTA_SETS,
    title: "Festive & Ethnic Kurta Sets",
    shortLabel: "Kurta Sets",
    cardTitle: "Kurta Sets",
    eyebrow: "Celebratory Ethnic Wear",
    subtitle: "Cotton, Silk & Celebratory Ensembles",
    description:
      "Discover pure cotton, silk, brocade, and embroidered Kurta Sets designed for engagements, Haldi, Mehendi, pujas, and traditional family festivities.",
    coverImage: "/images/collections/kurta-sets/kurta-sets-cover.jpg",
    fieldLabel: "Cloth Type",
    usesClothType: true,
    sortOrder: 3,
    subcategories: KURTA_CLOTH_TYPES,
    legacySubcategories: KURTA_CATEGORIES,
    legacyNames: ["Kurta Sets", "Festive & Ethnic Kurta Sets"],
    isDefault: true,
  },
];

export const VALID_MAIN_COLLECTIONS = DEFAULT_COLLECTIONS.map((c) => c.name);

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

export const MAIN_COLLECTIONS = Object.fromEntries(
  DEFAULT_COLLECTIONS.map((c) => [c.name, c])
);

export const GALLERY_CATEGORIES = [
  "All",
  ...THAMBULAM_CATEGORIES,
  ...JEWELLERY_CATEGORIES,
  ...SAREES_CATEGORIES,
  ...KURTA_CATEGORIES,
];

export function slugifyCollectionName(value) {
  return (
    String(value || "")
      .trim()
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "collection"
  );
}

export function getCollectionHref(col) {
  if (!col) return "/gallery";
  if (col.legacyHref) return col.legacyHref;
  if (col.collectionId === DEFAULT_COLLECTION_IDS.THAMBULAM) return "/thambulam";
  if (col.collectionId === DEFAULT_COLLECTION_IDS.JEWELLERY) return "/jewellery";
  if (col.collectionId === DEFAULT_COLLECTION_IDS.SAREES) return "/sarees";
  if (col.collectionId === DEFAULT_COLLECTION_IDS.KURTA_SETS) return "/kurta-sets";
  return `/collections/${encodeURIComponent(col.slug || slugifyCollectionName(col.name))}`;
}

export function inferMainCollection(category, explicitMainCollection) {
  if (VALID_MAIN_COLLECTIONS.includes(explicitMainCollection)) {
    return explicitMainCollection;
  }

  const normalizedCat = String(category || "").trim().toLowerCase();
  if (
    JEWELLERY_CATEGORIES.some((c) => c.toLowerCase() === normalizedCat) ||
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
    SAREES_CATEGORIES.some((c) => c.toLowerCase() === normalizedCat) ||
    normalizedCat.includes("saree") ||
    normalizedCat.includes("ilkal") ||
    normalizedCat.includes("mysore silk")
  ) {
    return MAIN_COLLECTION_KEYS.SAREES;
  }

  if (
    KURTA_CATEGORIES.some((c) => c.toLowerCase() === normalizedCat) ||
    normalizedCat.includes("kurta") ||
    normalizedCat.includes("anarkali")
  ) {
    return MAIN_COLLECTION_KEYS.KURTA_SETS;
  }

  if (explicitMainCollection && String(explicitMainCollection).trim()) {
    return String(explicitMainCollection).trim();
  }

  return MAIN_COLLECTION_KEYS.THAMBULAM;
}

/**
 * Resolves the active collection record for a product item.
 * Matches by immutable collectionId first, then slug, then name/legacyNames/previousNames.
 */
export function resolveCollectionForItem(item, collections = DEFAULT_COLLECTIONS) {
  if (!Array.isArray(collections) || collections.length === 0) return null;

  const itemColId = String(item?.collectionId || "").trim();
  if (itemColId) {
    const byId = collections.find((c) => c.collectionId === itemColId);
    if (byId) return byId;
  }

  const rawMain = String(item?.mainCollection || "").trim().toLowerCase();
  if (rawMain) {
    const byName = collections.find((c) => {
      if (c.name.toLowerCase() === rawMain) return true;
      if (c.slug.toLowerCase() === rawMain) return true;
      if (
        Array.isArray(c.previousNames) &&
        c.previousNames.some((n) => String(n).toLowerCase() === rawMain)
      ) {
        return true;
      }
      if (
        Array.isArray(c.legacyNames) &&
        c.legacyNames.some((n) => String(n).toLowerCase() === rawMain)
      ) {
        return true;
      }
      return false;
    });
    if (byName) return byName;
  }

  // Fallback keyword inference only when explicit collectionId is missing
  if (!itemColId) {
    const inferredName = inferMainCollection(item?.category, item?.mainCollection);
    const byInferred = collections.find(
      (c) => c.name.toLowerCase() === String(inferredName).toLowerCase()
    );
    if (byInferred) return byInferred;
  }

  return null;
}

/**
 * Static baseline products cleared so all products are managed freshly
 * through the Admin Panel and Cloudinary storage.
 */
export const galleryItems = [];
