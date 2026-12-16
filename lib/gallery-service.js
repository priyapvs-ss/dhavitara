import {
  JEWELLERY_CATEGORIES,
  KURTA_CATEGORIES,
  KURTA_CLOTH_TYPES,
  MAIN_COLLECTION_KEYS,
  SAREES_CATEGORIES,
  SAREES_CLOTH_TYPES,
  THAMBULAM_CATEGORIES,
  galleryItems as staticGalleryItems,
  inferMainCollection,
} from "@/data/gallery";
import { getCloudinaryConfigStatus, getCloudinaryStore } from "./cloudinary";

/**
 * Normalizes a static gallery item so UI components receive consistent
 * `mainCollection` and `images[]` fields.
 */
function normalizeStaticItem(item) {
  const mainCollection = inferMainCollection(item.category, item.mainCollection);
  const url = item.image || item.imageUrl;
  return {
    ...item,
    productId: item.id,
    publicIds: [],
    mainCollection,
    image: url,
    imageUrl: url,
    clothType: item.clothType || null,
    images: [
      {
        id: item.id,
        publicId: null,
        url,
        alt: item.alt || item.name,
        photoIndex: 0,
      },
    ],
    isSample: Boolean(item.isSample),
    source: item.source || "local",
  };
}

/**
 * Groups raw Cloudinary image assets sharing the same `productId`
 * into a single product card with an ordered `images[]` gallery.
 */
export function groupCloudinaryItemsByProduct(rawItems = []) {
  const groupsMap = new Map();

  for (const raw of rawItems) {
    const productId = raw.productId || raw.publicId || raw.id;
    if (!groupsMap.has(productId)) {
      groupsMap.set(productId, []);
    }
    groupsMap.get(productId).push(raw);
  }

  const groupedProducts = [];

  for (const [productId, photos] of groupsMap.entries()) {
    const sortedPhotos = [...photos].sort((a, b) => {
      const idxA = Number.isFinite(Number(a.photoIndex)) ? Number(a.photoIndex) : 0;
      const idxB = Number.isFinite(Number(b.photoIndex)) ? Number(b.photoIndex) : 0;
      if (idxA !== idxB) return idxA - idxB;

      const timeA = a.uploadedAt ? Date.parse(a.uploadedAt) : 0;
      const timeB = b.uploadedAt ? Date.parse(b.uploadedAt) : 0;
      return timeA - timeB;
    });

    const cover = sortedPhotos[0];
    const mainCollection = inferMainCollection(
      cover.category,
      cover.mainCollection
    );
    const latestUploadedAt = sortedPhotos.reduce((latest, p) => {
      const t = p.uploadedAt ? Date.parse(p.uploadedAt) : 0;
      return t > latest ? t : latest;
    }, 0);

    groupedProducts.push({
      id: productId,
      productId,
      publicId: cover.publicId,
      publicIds: sortedPhotos.map((p) => p.publicId).filter(Boolean),
      mainCollection,
      name: cover.name,
      category: cover.category,
      clothType: cover.clothType || null,
      price: cover.price || null,
      image: cover.imageUrl || cover.image,
      imageUrl: cover.imageUrl || cover.image,
      images: sortedPhotos.map((p, idx) => ({
        id: p.publicId || `${productId}-${idx}`,
        publicId: p.publicId,
        url: p.imageUrl || p.image,
        alt: p.alt || `${cover.name} — Photo ${idx + 1}`,
        photoIndex: Number.isFinite(Number(p.photoIndex))
          ? Number(p.photoIndex)
          : idx,
        uploadedAt: p.uploadedAt || null,
      })),
      alt: cover.alt || `${cover.name} — ${cover.category}`,
      description: cover.description,
      featured: sortedPhotos.some((p) => Boolean(p.featured)),
      tag: cover.tag || "New Arrival",
      uploadedAt: cover.uploadedAt || null,
      _sortTime: latestUploadedAt,
      isSample: false,
      source: "cloudinary",
    });
  }

  groupedProducts.sort((a, b) => b._sortTime - a._sortTime);
  return groupedProducts.map(({ _sortTime, ...rest }) => rest);
}

/**
 * Builds public filter categories dynamically from actual uploaded/present items
 * so empty static subcategories with 0 products are not shown on public pages.
 * Preferred preset ordering is preserved for any categories that have products.
 */
function buildActiveCollectionCategories(preferredOrder, items, collectionKey) {
  const scopedItems = collectionKey
    ? items.filter((item) => item.mainCollection === collectionKey)
    : items;

  const presentSet = new Set();
  for (const item of scopedItems) {
    if (item.category && item.category !== "All") {
      presentSet.add(item.category);
    }
  }

  const ordered = [];
  for (const cat of preferredOrder) {
    if (presentSet.has(cat)) {
      ordered.push(cat);
      presentSet.delete(cat);
    }
  }
  for (const customCat of presentSet) {
    ordered.push(customCat);
  }

  return ["All", ...ordered];
}

/**
 * Fetches live gallery items from Cloudinary (when configured), groups multi-photo
 * uploads by productId, and merges them with any baseline designs from data/gallery.js.
 */
export async function getMergedGalleryData({ bypassCache = false } = {}) {
  let rawDynamicItems = [];
  let cloudConfigured = false;
  let cloudError = null;

  const status = getCloudinaryConfigStatus();
  if (status.configured) {
    cloudConfigured = true;
    try {
      const store = getCloudinaryStore();
      rawDynamicItems = await store.listImages({ bypassCache });
    } catch (err) {
      cloudError = err?.message || "Unable to fetch Cloudinary gallery assets.";
    }
  }

  const normalizedDynamic = groupCloudinaryItemsByProduct(rawDynamicItems);
  const normalizedStatic = staticGalleryItems.map(normalizeStaticItem);
  const allItems = [...normalizedDynamic, ...normalizedStatic];

  const allPreferredOrder = [
    ...THAMBULAM_CATEGORIES,
    ...JEWELLERY_CATEGORIES,
    ...SAREES_CLOTH_TYPES,
    ...SAREES_CATEGORIES,
    ...KURTA_CLOTH_TYPES,
    ...KURTA_CATEGORIES,
  ];

  const categories = buildActiveCollectionCategories(
    allPreferredOrder,
    allItems,
    null
  );

  const categoriesByCollection = {
    [MAIN_COLLECTION_KEYS.THAMBULAM]: buildActiveCollectionCategories(
      THAMBULAM_CATEGORIES,
      allItems,
      MAIN_COLLECTION_KEYS.THAMBULAM
    ),
    [MAIN_COLLECTION_KEYS.JEWELLERY]: buildActiveCollectionCategories(
      JEWELLERY_CATEGORIES,
      allItems,
      MAIN_COLLECTION_KEYS.JEWELLERY
    ),
    [MAIN_COLLECTION_KEYS.SAREES]: buildActiveCollectionCategories(
      [...SAREES_CLOTH_TYPES, ...SAREES_CATEGORIES],
      allItems,
      MAIN_COLLECTION_KEYS.SAREES
    ),
    [MAIN_COLLECTION_KEYS.KURTA_SETS]: buildActiveCollectionCategories(
      [...KURTA_CLOTH_TYPES, ...KURTA_CATEGORIES],
      allItems,
      MAIN_COLLECTION_KEYS.KURTA_SETS
    ),
  };

  return {
    items: allItems,
    dynamicItems: normalizedDynamic,
    categories,
    categoriesByCollection,
    cloudConfigured,
    cloudError,
  };
}
