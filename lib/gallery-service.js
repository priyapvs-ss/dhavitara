import {
  DEFAULT_COLLECTIONS,
  galleryItems as staticGalleryItems,
  getCollectionHref,
  inferMainCollection,
  resolveCollectionForItem,
} from "@/data/gallery";
import { getCloudinaryConfigStatus, getCloudinaryStore } from "./cloudinary";

/**
 * Normalizes a static gallery item so UI components receive consistent
 * `mainCollection`, `collectionId`, and `images[]` fields.
 */
function normalizeStaticItem(item) {
  const mainCollection = inferMainCollection(item.category, item.mainCollection);
  const url = item.image || item.imageUrl;
  return {
    ...item,
    productId: item.id,
    publicIds: [],
    collectionId: item.collectionId || null,
    mainCollection,
    image: url,
    imageUrl: url,
    images: [
      {
        id: item.id,
        publicId: null,
        url,
        alt: item.alt || item.name,
        photoIndex: 0,
      },
    ],
    clothType: item.clothType || null,
    archived: Boolean(item.archived),
    isSample: Boolean(item.isSample),
    source: item.source || "local",
  };
}

/**
 * Groups raw Cloudinary image assets sharing the same `productId`
 * into a single product card with an ordered `images[]` gallery.
 */
export function groupCloudinaryItemsByProduct(rawItems = [], collections = null) {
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
    const matchedCollection = Array.isArray(collections)
      ? resolveCollectionForItem(cover, collections)
      : null;
    const mainCollection =
      matchedCollection?.name ||
      cover.mainCollection ||
      inferMainCollection(cover.category, cover.mainCollection);
    const latestUploadedAt = sortedPhotos.reduce((latest, p) => {
      const t = p.uploadedAt ? Date.parse(p.uploadedAt) : 0;
      return t > latest ? t : latest;
    }, 0);

    groupedProducts.push({
      id: productId,
      productId,
      publicId: cover.publicId,
      publicIds: sortedPhotos.map((p) => p.publicId).filter(Boolean),
      collectionId: matchedCollection?.collectionId || cover.collectionId || null,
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
      archived: sortedPhotos.every((p) => Boolean(p.archived)),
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
 * Merges static baseline collection defaults with dynamic Cloudinary collection records.
 * Supports editing defaults, deleting defaults via tombstones, and adding unlimited custom collections.
 */
export function mergeCollectionsWithDefaults(cloudCollections = []) {
  const byId = new Map();

  for (const def of DEFAULT_COLLECTIONS) {
    byId.set(def.collectionId, {
      ...def,
      subcategories: [...(def.subcategories || [])],
      legacyNames: [...(def.legacyNames || [])],
      previousNames: [],
      deleted: false,
    });
  }

  for (const cloud of cloudCollections) {
    const cid = cloud.collectionId;
    const base = byId.get(cid);

    if (cloud.deleted) {
      if (base) {
        byId.set(cid, {
          ...base,
          ...cloud,
          deleted: true,
        });
      }
      continue;
    }

    if (base) {
      const mergedSubcategories =
        Array.isArray(cloud.subcategories) && cloud.subcategories.length > 0
          ? cloud.subcategories
          : cloud.updatedAt
            ? []
            : base.subcategories;

      const mergedPrevNames = [
        ...new Set([
          ...(base.legacyNames || []),
          ...(cloud.previousNames || []),
          base.name,
        ]),
      ];

      const merged = {
        ...base,
        ...cloud,
        legacyHref: base.legacyHref,
        subcategories: mergedSubcategories,
        legacySubcategories: base.legacySubcategories || [],
        legacyNames: base.legacyNames || [],
        previousNames: mergedPrevNames,
        isDefault: true,
        deleted: false,
      };
      merged.href = getCollectionHref(merged);
      byId.set(cid, merged);
    } else {
      const merged = {
        ...cloud,
        legacyNames: [],
        isDefault: false,
        deleted: false,
      };
      merged.href = getCollectionHref(merged);
      byId.set(cid, merged);
    }
  }

  return [...byId.values()]
    .filter((c) => !c.deleted)
    .sort((a, b) => {
      const orderA = Number.isFinite(Number(a.sortOrder)) ? Number(a.sortOrder) : 100;
      const orderB = Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 100;
      if (orderA !== orderB) return orderA - orderB;
      return String(a.name).localeCompare(String(b.name));
    });
}

function buildActiveCollectionCategories(preferredOrder, items, collectionId) {
  const scopedItems = collectionId
    ? items.filter((item) => item.collectionId === collectionId)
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

function mergeUniqueLabels(baseList = [], extraList = []) {
  const seen = new Set();
  const out = [];
  for (const raw of [...baseList, ...extraList]) {
    const val = String(raw || "").trim();
    if (val && val !== "All" && !seen.has(val.toLowerCase())) {
      seen.add(val.toLowerCase());
      out.push(val);
    }
  }
  return out;
}

/**
 * Lightweight loader returning active collections for global Navigation/Layout.
 */
export async function getMergedCollections({ bypassCache = false } = {}) {
  const status = getCloudinaryConfigStatus();
  if (!status.configured) {
    return mergeCollectionsWithDefaults([]);
  }

  try {
    const store = getCloudinaryStore();
    const rawCollections = await store.listCollections({ bypassCache });
    return mergeCollectionsWithDefaults(rawCollections);
  } catch {
    return mergeCollectionsWithDefaults([]);
  }
}

/**
 * Fetches live collections and gallery items from Cloudinary (when configured),
 * links every product dynamically by collectionId / collection history,
 * separates archived items, and returns active public + admin datasets.
 */
export async function getMergedGalleryData({ bypassCache = false } = {}) {
  let rawCloudCollections = [];
  let rawDynamicItems = [];
  let cloudConfigured = false;
  let cloudError = null;

  const status = getCloudinaryConfigStatus();
  if (status.configured) {
    cloudConfigured = true;
    try {
      const store = getCloudinaryStore();
      const [cols, imgs] = await Promise.all([
        store.listCollections({ bypassCache }),
        store.listImages({ bypassCache }),
      ]);
      rawCloudCollections = cols;
      rawDynamicItems = imgs;
    } catch (err) {
      cloudError = err?.message || "Unable to fetch Cloudinary gallery assets.";
    }
  }

  const collections = mergeCollectionsWithDefaults(rawCloudCollections);
  const groupedDynamic = groupCloudinaryItemsByProduct(rawDynamicItems);
  const normalizedStatic = staticGalleryItems.map(normalizeStaticItem);
  const combined = [...groupedDynamic, ...normalizedStatic];

  const activeItems = [];
  const archivedItems = [];

  for (const item of combined) {
    const matchedCol = resolveCollectionForItem(item, collections);

    if (item.archived || !matchedCol) {
      archivedItems.push({
        ...item,
        archived: true,
        collectionId: matchedCol ? matchedCol.collectionId : item.collectionId,
        mainCollection: matchedCol
          ? matchedCol.name
          : item.mainCollection || "Archived Collection",
        collectionHref: matchedCol ? matchedCol.href : "/gallery",
      });
      continue;
    }

    activeItems.push({
      ...item,
      archived: false,
      collectionId: matchedCol.collectionId,
      collectionSlug: matchedCol.slug,
      collectionHref: matchedCol.href,
      mainCollection: matchedCol.name,
    });
  }

  // Enrich each active collection with product count & combined preferred category list
  const enrichedCollections = collections.map((col) => {
    const count = activeItems.filter(
      (i) => i.collectionId === col.collectionId
    ).length;
    return {
      ...col,
      productCount: count,
    };
  });

  const allPreferredOrder = [];
  for (const col of enrichedCollections) {
    allPreferredOrder.push(
      ...(col.subcategories || []),
      ...(col.legacySubcategories || [])
    );
  }

  const categories = buildActiveCollectionCategories(
    allPreferredOrder,
    activeItems,
    null
  );

  const categoriesByCollection = {};
  const adminCategoriesByCollection = {};

  for (const col of enrichedCollections) {
    const preferred = [
      ...(col.subcategories || []),
      ...(col.legacySubcategories || []),
    ];
    const activeCats = buildActiveCollectionCategories(
      preferred,
      activeItems,
      col.collectionId
    );
    categoriesByCollection[col.name] = activeCats;
    categoriesByCollection[col.collectionId] = activeCats;

    const activeOnly = activeCats.filter((c) => c !== "All");
    adminCategoriesByCollection[col.name] = mergeUniqueLabels(
      col.subcategories || [],
      activeOnly
    );
  }

  return {
    collections: enrichedCollections,
    items: activeItems,
    dynamicItems: activeItems.filter((i) => i.source === "cloudinary"),
    archivedItems,
    categories,
    categoriesByCollection,
    adminCategoriesByCollection,
    cloudConfigured,
    cloudError,
  };
}
