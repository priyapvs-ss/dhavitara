"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Upload,
  Trash2,
  Pencil,
  LogOut,
  ImagePlus,
  Images,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Cloud,
  X,
  Star,
  Plus,
  Layers,
  FolderPlus,
  Archive,
  RotateCcw,
} from "lucide-react";
import { getCollectionHref, resolveCollectionForItem } from "@/data/gallery";
import GalleryImage from "./GalleryImage";
import TomSelectField from "./TomSelectField";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function mergeCategoryOptions(baseList = [], extraList = []) {
  const seen = new Set();
  const merged = [];
  for (const c of [...baseList, ...extraList]) {
    const clean = String(c || "").trim();
    if (clean && clean.toLowerCase() !== "all" && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      merged.push(clean);
    }
  }
  return merged;
}

function buildCategoriesMap(
  collectionsList = [],
  serverMap = {},
  itemsList = []
) {
  const map = {};
  for (const col of collectionsList) {
    const fromServer = serverMap[col.name] || [];
    const fromItems = itemsList
      .filter((item) => {
        const matched = resolveCollectionForItem(item, collectionsList);
        return matched?.collectionId === col.collectionId;
      })
      .flatMap((item) => [item.category, item.clothType])
      .filter(Boolean);

    map[col.collectionId] = mergeCategoryOptions(
      col.subcategories || [],
      [...fromServer, ...fromItems]
    );
  }
  return map;
}

function generateProductId() {
  return `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getCollectionAccentHref(col) {
  return col?.href || getCollectionHref(col);
}

export default function AdminDashboard({
  initialSession,
  initialAuthConfigured,
  initialCloudStatus,
  initialCollections = [],
  initialCloudItems = [],
  initialArchivedItems = [],
  initialCategoriesByCollection = {},
}) {
  const router = useRouter();

  // Auth state
  const [authenticated, setAuthenticated] = useState(
    Boolean(initialSession?.authenticated)
  );
  const [adminUser, setAdminUser] = useState(initialSession?.username || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Studio section tab: "products" | "collections"
  const [studioTab, setStudioTab] = useState("products");

  // Cloudinary status, collections & grouped products state
  const [cloudStatus, setCloudStatus] = useState(initialCloudStatus);
  const [collections, setCollections] = useState(initialCollections);
  const [cloudItems, setCloudItems] = useState(initialCloudItems);
  const [archivedItems, setArchivedItems] = useState(initialArchivedItems);
  const [categoriesMap, setCategoriesMap] = useState(() =>
    buildCategoriesMap(
      initialCollections,
      initialCategoriesByCollection,
      initialCloudItems
    )
  );
  // Filter: "All" | "archived" | <collectionId>
  const [cloudFilter, setCloudFilter] = useState("All");

  // Upload mode: "new" (new grouped product) | "existing" (append photos to existing product)
  const [uploadMode, setUploadMode] = useState("new");
  const [targetProductId, setTargetProductId] = useState("");

  // Upload form state (1 or multiple photos grouped under ONE product; no default auto-selected)
  const [uploadQueue, setUploadQueue] = useState([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [clothType, setClothType] = useState("");
  const [designName, setDesignName] = useState("");
  const [price, setPrice] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadSummary, setUploadSummary] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Edit Product modal state
  const [editTarget, setEditTarget] = useState(null);
  const [editCollectionId, setEditCollectionId] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editClothType, setEditClothType] = useState("");
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editTag, setEditTag] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFeatured, setEditFeatured] = useState(false);
  const [editPhotos, setEditPhotos] = useState([]);
  const [editErrors, setEditErrors] = useState({});
  const [removingPhotoId, setRemovingPhotoId] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Product modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Create / Edit Collection modal state
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [colName, setColName] = useState("");
  const [colSubtitle, setColSubtitle] = useState("");
  const [colDescription, setColDescription] = useState("");
  const [colUsesClothType, setColUsesClothType] = useState(false);
  const [colSubcategories, setColSubcategories] = useState([]);
  const [colSubcategoryDraft, setColSubcategoryDraft] = useState("");
  const [colCoverFile, setColCoverFile] = useState(null);
  const [colCoverPreview, setColCoverPreview] = useState("");
  const [colErrors, setColErrors] = useState({});
  const [savingCollection, setSavingCollection] = useState(false);

  // Safe Delete Collection modal state
  const [deleteColTarget, setDeleteColTarget] = useState(null);
  const [deleteColMode, setDeleteColMode] = useState("reassign");
  const [deleteColTargetId, setDeleteColTargetId] = useState("");
  const [deletingCollection, setDeletingCollection] = useState(false);

  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const uploadCardRef = useRef(null);
  const appendNextSelectRef = useRef(false);
  const batchProductIdRef = useRef(null);
  const queueUrlsRef = useRef(new Set());
  const coverPreviewObjectUrlRef = useRef(null);

  useEffect(() => {
    const urls = queueUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
      if (coverPreviewObjectUrlRef.current) {
        URL.revokeObjectURL(coverPreviewObjectUrlRef.current);
      }
    };
  }, []);

  // Keep selectedCollectionId valid when collections list updates
  useEffect(() => {
    if (
      selectedCollectionId &&
      !collections.some((c) => c.collectionId === selectedCollectionId)
    ) {
      setSelectedCollectionId("");
      setSelectedCategory("");
      setClothType("");
    }
  }, [collections, selectedCollectionId]);

  // Keep cloudFilter valid if filtered collection was deleted
  useEffect(() => {
    if (
      cloudFilter !== "All" &&
      cloudFilter !== "archived" &&
      !collections.some((c) => c.collectionId === cloudFilter)
    ) {
      setCloudFilter("All");
    }
  }, [collections, cloudFilter]);

  // Keep targetProductId valid when cloudItems updates without auto-selecting a default
  useEffect(() => {
    if (cloudItems.length === 0) {
      setTargetProductId("");
      if (uploadMode === "existing") setUploadMode("new");
      return;
    }
    if (
      targetProductId &&
      !cloudItems.some((item) => (item.productId || item.id) === targetProductId)
    ) {
      setTargetProductId("");
    }
  }, [cloudItems, targetProductId, uploadMode]);

  const selectedCollection = useMemo(
    () =>
      collections.find((c) => c.collectionId === selectedCollectionId) || null,
    [collections, selectedCollectionId]
  );

  const editSelectedCollection = useMemo(
    () => collections.find((c) => c.collectionId === editCollectionId) || null,
    [collections, editCollectionId]
  );

  const selectedExistingProduct = useMemo(
    () =>
      cloudItems.find(
        (item) => (item.productId || item.id) === targetProductId
      ) || null,
    [cloudItems, targetProductId]
  );

  const existingProductOptions = useMemo(
    () =>
      cloudItems.map((item) => {
        const key = item.productId || item.id;
        const count = item.images?.length || 1;
        return {
          value: key,
          label: item.name,
          meta: `${item.mainCollection} • ${item.category} • ${count} ${
            count === 1 ? "photo" : "photos"
          }`,
        };
      }),
    [cloudItems]
  );

  const deleteColOptions = useMemo(() => {
    if (!deleteColTarget) return [];
    return collections
      .filter((c) => c.collectionId !== deleteColTarget.collectionId)
      .map((dest) => ({
        value: dest.collectionId,
        label: dest.name,
        meta: `${dest.usesClothType ? "Cloth Type" : "Subcategory"} collection`,
      }));
  }, [collections, deleteColTarget]);

  const activeFieldLabel = selectedCollection
    ? selectedCollection.fieldLabel ||
      (selectedCollection.usesClothType ? "Cloth Type" : "Subcategory")
    : "Subcategory";

  const editFieldLabel = editSelectedCollection
    ? editSelectedCollection.fieldLabel ||
      (editSelectedCollection.usesClothType ? "Cloth Type" : "Subcategory")
    : "Subcategory";

  const activeSubcategories = useMemo(() => {
    if (!selectedCollection) return [];
    return categoriesMap[selectedCollection.collectionId] || selectedCollection.subcategories || [];
  }, [categoriesMap, selectedCollection]);

  const editSubcategories = useMemo(() => {
    if (!editSelectedCollection) return [];
    return (
      categoriesMap[editSelectedCollection.collectionId] ||
      editSelectedCollection.subcategories ||
      []
    );
  }, [categoriesMap, editSelectedCollection]);

  const activeClothTypes = useMemo(() => {
    if (!selectedCollection?.usesClothType) return [];
    return activeSubcategories;
  }, [selectedCollection, activeSubcategories]);

  const editClothTypes = useMemo(() => {
    if (!editSelectedCollection?.usesClothType) return [];
    return editSubcategories;
  }, [editSelectedCollection, editSubcategories]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearEditError = (field) => {
    setEditErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearColError = (field) => {
    setColErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const getProductCountForCollection = (colId) => {
    return cloudItems.filter((item) => {
      const matched = resolveCollectionForItem(item, collections);
      return matched?.collectionId === colId;
    }).length;
  };

  const filteredCloudItems = useMemo(() => {
    if (cloudFilter === "archived") return archivedItems;
    if (cloudFilter === "All") return cloudItems;
    return cloudItems.filter((item) => {
      const matched = resolveCollectionForItem(item, collections);
      return matched?.collectionId === cloudFilter;
    });
  }, [cloudItems, archivedItems, cloudFilter, collections]);

  const refreshGalleryFromServer = async () => {
    const res = await fetch("/api/gallery?includeArchived=true", {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    const nextCollections = Array.isArray(data.collections)
      ? data.collections
      : collections;
    const nextCloudItems = (data.items || []).filter(
      (item) => item.source === "cloudinary"
    );
    const nextArchived = (data.archivedItems || []).filter(
      (item) => item.source === "cloudinary"
    );

    setCollections(nextCollections);
    setCloudItems(nextCloudItems);
    setArchivedItems(nextArchived);
    setCategoriesMap(
      buildCategoriesMap(
        nextCollections,
        data.adminCategoriesByCollection || data.categoriesByCollection || {},
        nextCloudItems
      )
    );
    router.refresh();
  };

  const handleMainCollectionSwitch = (collectionId) => {
    setSelectedCollectionId(collectionId);
    // Keep dropdowns unselected so admin chooses subcategory or cloth type manually
    setSelectedCategory("");
    setClothType("");
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.mainCollection;
      delete next.category;
      delete next.clothType;
      return next;
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }

      setAuthenticated(true);
      setAdminUser(data.username || username);
      setPassword("");

      const sessionRes = await fetch("/api/admin/session", { cache: "no-store" });
      if (sessionRes.ok) {
        const sData = await sessionRes.json();
        setCloudStatus({
          configured: Boolean(sData.cloudConfigured),
          missing: sData.cloudMissing || [],
        });
      }
      await refreshGalleryFromServer();
    } catch {
      setLoginError("Unable to reach server. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setAdminUser("");
    setFeedback(null);
  };

  const handleFilesSelection = (fileList, { append = false } = {}) => {
    setFeedback(null);
    const chosen = Array.from(fileList || []);
    if (chosen.length === 0) return;

    const rejected = [];
    const accepted = [];

    for (const selectedFile of chosen) {
      if (!ALLOWED_TYPES.includes(selectedFile.type)) {
        rejected.push(`${selectedFile.name} (unsupported format)`);
        continue;
      }
      if (selectedFile.size > MAX_BYTES) {
        rejected.push(`${selectedFile.name} (exceeds 4 MB)`);
        continue;
      }
      const previewUrl = URL.createObjectURL(selectedFile);
      queueUrlsRef.current.add(previewUrl);
      accepted.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: selectedFile,
        previewUrl,
        status: "pending",
        progress: 0,
        error: null,
      });
    }

    if (rejected.length > 0) {
      setFeedback({
        type: "error",
        text: `Skipped ${rejected.length} invalid file(s): ${rejected.join(", ")}. Only JPG, PNG, or WebP up to 4 MB are allowed.`,
      });
    }

    if (accepted.length === 0) return;

    setUploadQueue((prev) => {
      const nextQueue = append ? [...prev, ...accepted] : accepted;
      if (!append) {
        batchProductIdRef.current = null;
        for (const old of prev) {
          URL.revokeObjectURL(old.previewUrl);
          queueUrlsRef.current.delete(old.previewUrl);
        }
      }
      return nextQueue;
    });
    clearFieldError("photos");
    setUploadSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeQueueItem = (localId) => {
    setUploadQueue((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        queueUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.localId !== localId);
    });
  };

  const makeQueueItemCover = (localId) => {
    setUploadQueue((prev) => {
      const idx = prev.findIndex((item) => item.localId === localId);
      if (idx <= 0) return prev;
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const resetUploadForm = () => {
    for (const item of uploadQueue) {
      URL.revokeObjectURL(item.previewUrl);
      queueUrlsRef.current.delete(item.previewUrl);
    }
    setUploadQueue([]);
    batchProductIdRef.current = null;
    if (uploadMode === "new") {
      setSelectedCollectionId("");
      setSelectedCategory("");
      setClothType("");
      setDesignName("");
      setPrice("");
      setTag("");
      setDescription("");
      setFeatured(false);
    } else {
      setTargetProductId("");
    }
    setFieldErrors({});
    setUploadSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const registerCategoryInMap = (collectionId, catName) => {
    if (!collectionId || !catName) return;
    setCategoriesMap((prev) => {
      const existing = prev[collectionId] || [];
      if (existing.some((c) => c.toLowerCase() === catName.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        [collectionId]: [...existing, catName],
      };
    });
  };

  const uploadSingleRequest = (formData, onProgress) =>
    new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/admin/upload");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.min(95, Math.round((event.loaded / event.total) * 95));
          onProgress?.(pct);
        }
      };

      xhr.onload = () => {
        let data = {};
        try {
          data = JSON.parse(xhr.responseText || "{}");
        } catch {
          data = {};
        }
        resolve({ status: xhr.status, data });
      };

      xhr.onerror = () => {
        resolve({
          status: 0,
          data: {
            error: "Network error during upload. Please check your connection.",
          },
        });
      };

      xhr.send(formData);
    });

  const handleUpload = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const isExistingMode = uploadMode === "existing";
    const errors = {};
    const targets = uploadQueue.filter((item) => item.status !== "success");

    if (uploadQueue.length === 0 || targets.length === 0) {
      errors.photos = "Product photo is required. Please select at least 1 photo.";
    }

    if (isExistingMode) {
      if (!selectedExistingProduct) {
        errors.existingProduct = "Please select an existing product manually.";
      }
    } else {
      if (!selectedCollection) {
        errors.mainCollection = "Main collection is required.";
      }
      if (!designName.trim()) {
        errors.name = "Product / Design name is required.";
      }
      if (!price.trim()) {
        errors.price = "Price is required.";
      }
      if (selectedCollection?.usesClothType) {
        if (!clothType.trim()) {
          errors.clothType = `${activeFieldLabel} is required for ${selectedCollection.name}.`;
        }
      } else if (
        !selectedCategory.trim() ||
        selectedCategory.trim().toLowerCase() === "all"
      ) {
        errors.category = `${activeFieldLabel} is required.`;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFeedback({
        type: "error",
        text: "Please fill in all mandatory fields highlighted below before publishing.",
      });
      return;
    }

    setFieldErrors({});

    const matchedExistingCol = isExistingMode
      ? resolveCollectionForItem(selectedExistingProduct, collections)
      : selectedCollection;

    const effectiveCollectionId = isExistingMode
      ? matchedExistingCol?.collectionId || selectedExistingProduct.collectionId || ""
      : selectedCollection.collectionId;
    const effectiveMainCollection = isExistingMode
      ? matchedExistingCol?.name || selectedExistingProduct.mainCollection
      : selectedCollection.name;
    const effectiveClothType = isExistingMode
      ? selectedExistingProduct.clothType || ""
      : selectedCollection?.usesClothType
        ? clothType.trim()
        : "";
    const effectiveCategory = isExistingMode
      ? selectedExistingProduct.category
      : selectedCollection?.usesClothType
        ? clothType.trim()
        : selectedCategory.trim();
    const effectiveName = isExistingMode
      ? selectedExistingProduct.name
      : designName.trim();
    const effectivePrice = isExistingMode
      ? selectedExistingProduct.price || ""
      : price.trim();
    const effectiveTag = isExistingMode
      ? selectedExistingProduct.tag || ""
      : tag.trim();
    const effectiveDescription = isExistingMode
      ? selectedExistingProduct.description || ""
      : description.trim();
    const effectiveFeatured = isExistingMode
      ? Boolean(selectedExistingProduct.featured)
      : featured;

    const sharedProductId = isExistingMode
      ? selectedExistingProduct.productId || selectedExistingProduct.id
      : batchProductIdRef.current || (batchProductIdRef.current = generateProductId());

    const basePhotoIndex = isExistingMode
      ? Math.max(
          0,
          ...(selectedExistingProduct.images || []).map((img, i) =>
            Number.isFinite(Number(img.photoIndex)) ? Number(img.photoIndex) + 1 : i + 1
          )
        )
      : 0;

    setUploading(true);
    let succeededCount = 0;
    let failedCount = 0;
    let authExpired = false;

    setUploadSummary({
      current: 0,
      total: targets.length,
      succeeded: 0,
      failed: 0,
    });

    const uploadedInBatch = [];

    for (let idx = 0; idx < targets.length; idx++) {
      const entry = targets[idx];
      const queuePosition = uploadQueue.findIndex((q) => q.localId === entry.localId);
      const photoIndex = isExistingMode
        ? basePhotoIndex + idx
        : queuePosition >= 0
          ? queuePosition
          : idx;

      setUploadQueue((prev) =>
        prev.map((q) =>
          q.localId === entry.localId
            ? { ...q, status: "uploading", progress: 5, error: null }
            : q
        )
      );

      const formData = new FormData();
      formData.append("file", entry.file);
      formData.append("productId", sharedProductId);
      formData.append("photoIndex", String(photoIndex));
      if (effectiveCollectionId) {
        formData.append("collectionId", effectiveCollectionId);
      }
      formData.append("mainCollection", effectiveMainCollection);
      formData.append("name", effectiveName);
      formData.append("category", effectiveCategory);
      if (effectiveClothType) {
        formData.append("clothType", effectiveClothType);
      }
      formData.append("price", effectivePrice);
      formData.append("tag", effectiveTag);
      formData.append("description", effectiveDescription);
      formData.append("featured", effectiveFeatured ? "true" : "false");

      const { status, data } = await uploadSingleRequest(formData, (pct) => {
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId ? { ...q, progress: pct } : q
          )
        );
      });

      if (status >= 200 && status < 300 && data.item) {
        succeededCount += 1;
        uploadedInBatch.push(data.item);
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId
              ? { ...q, status: "success", progress: 100, error: null }
              : q
          )
        );
      } else {
        failedCount += 1;
        if (status === 401) authExpired = true;
        const errMsg = data?.error || "Upload failed.";
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.localId === entry.localId
              ? { ...q, status: "error", progress: 0, error: errMsg }
              : q
          )
        );
      }

      setUploadSummary({
        current: idx + 1,
        total: targets.length,
        succeeded: succeededCount,
        failed: failedCount,
      });
    }

    if (uploadedInBatch.length > 0) {
      registerCategoryInMap(effectiveCollectionId, effectiveCategory);
      await refreshGalleryFromServer();
    }

    setUploading(false);

    if (authExpired) {
      setAuthenticated(false);
      setFeedback({
        type: "error",
        text: "Your admin session expired. Please sign in again.",
      });
      return;
    }

    if (failedCount === 0) {
      resetUploadForm();
      setFeedback({
        type: "success",
        text: isExistingMode
          ? `Added ${succeededCount} new ${succeededCount === 1 ? "photo" : "photos"} to "${effectiveName}" and published live.`
          : `Created "${effectiveName}" with ${succeededCount} ${succeededCount === 1 ? "photo" : "photos"} in ${effectiveMainCollection} (${effectiveCategory}).`,
      });
    } else {
      setFeedback({
        type: "error",
        text: `${succeededCount} uploaded, ${failedCount} failed. Review the highlighted photo(s) and click Upload to retry.`,
      });
    }
  };

  const startAddPhotosToProduct = (product) => {
    resetUploadForm();
    setStudioTab("products");
    setUploadMode("existing");
    setTargetProductId(product.productId || product.id);
    setFeedback(null);
    uploadCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openEditModal = (item) => {
    const matchedCol = resolveCollectionForItem(item, collections);
    const colId = matchedCol?.collectionId || "";
    const usesCloth = Boolean(matchedCol?.usesClothType);

    setEditTarget(item);
    setEditCollectionId(colId);
    setEditCategory(item.category || "");
    setEditClothType(item.clothType || (usesCloth ? item.category || "" : ""));
    setEditName(item.name || "");
    setEditPrice(item.price || "");
    setEditTag(item.tag || "");
    setEditDescription(item.description || "");
    setEditFeatured(Boolean(item.featured));
    setEditErrors({});
    setEditPhotos(
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : [
            {
              id: item.publicId || item.id,
              publicId: item.publicId || item.id,
              url: item.imageUrl || item.image,
              photoIndex: 0,
              uploadedAt: item.uploadedAt,
            },
          ]
    );
  };

  const setEditPhotoAsCover = (publicId) => {
    setEditPhotos((prev) => {
      const idx = prev.findIndex((p) => p.publicId === publicId);
      if (idx <= 0) return prev;
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy].map((p, orderIdx) => ({
        ...p,
        photoIndex: orderIdx,
      }));
    });
  };

  const handleRemoveSinglePhotoInEdit = async (photo) => {
    if (!editTarget || editPhotos.length <= 1 || !photo?.publicId) return;
    setRemovingPhotoId(photo.publicId);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/images/${encodeURIComponent(photo.publicId)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setFeedback({
          type: "error",
          text: data.error || "Failed to remove photo.",
        });
        return;
      }

      setEditPhotos((prev) =>
        prev
          .filter((p) => p.publicId !== photo.publicId)
          .map((p, idx) => ({ ...p, photoIndex: idx }))
      );
      await refreshGalleryFromServer();
      setFeedback({
        type: "success",
        text: `Removed photo from "${editTarget.name}".`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while removing photo.",
      });
    } finally {
      setRemovingPhotoId(null);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const targetCol = collections.find(
      (c) => c.collectionId === editCollectionId
    );
    const isClothCollection = Boolean(targetCol?.usesClothType);
    const cleanName = editName.trim();
    const cleanClothType = editClothType.trim();
    const cleanCategory = isClothCollection ? cleanClothType : editCategory.trim();
    const cleanPrice = editPrice.trim();
    const cleanTag = editTag.trim();
    const cleanDescription = editDescription.trim();

    const errors = {};
    if (!targetCol) {
      errors.mainCollection = "Please select an active collection.";
    }
    if (!cleanName) errors.name = "Product / Design name is required.";
    if (isClothCollection) {
      if (!cleanClothType) {
        errors.clothType = `${editFieldLabel} is required for ${targetCol.name}.`;
      }
    } else if (!cleanCategory || cleanCategory.toLowerCase() === "all") {
      errors.category = `${editFieldLabel} is required.`;
    }
    if (!cleanPrice) errors.price = "Price is required.";

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      setFeedback({
        type: "error",
        text: "Please fill in all mandatory fields before saving changes.",
      });
      return;
    }

    setEditErrors({});

    const photosPayload = editPhotos
      .filter((p) => p.publicId)
      .map((p, idx) => ({
        publicId: p.publicId,
        photoIndex: idx,
        uploadedAt: p.uploadedAt || editTarget.uploadedAt || null,
      }));

    const primaryId = photosPayload[0]?.publicId || editTarget.publicId || editTarget.id;

    setSavingEdit(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/images/${encodeURIComponent(primaryId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: editTarget.productId || editTarget.id,
            photos: photosPayload,
            collectionId: targetCol.collectionId,
            mainCollection: targetCol.name,
            category: cleanCategory,
            clothType: isClothCollection ? cleanClothType : "",
            name: cleanName,
            price: cleanPrice,
            tag: cleanTag,
            description: cleanDescription,
            featured: editFeatured,
            archived: false,
            uploadedAt: editTarget.uploadedAt || null,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setFeedback({
          type: "error",
          text: data.error || "Failed to update product details.",
        });
        return;
      }

      registerCategoryInMap(targetCol.collectionId, cleanCategory);
      await refreshGalleryFromServer();
      const wasArchived = Boolean(editTarget.archived);
      setEditTarget(null);
      setFeedback({
        type: "success",
        text: wasArchived
          ? `"${cleanName}" was restored to ${targetCol.name} and published live.`
          : `"${cleanName}" updated across all ${photosPayload.length} ${photosPayload.length === 1 ? "photo" : "photos"}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving changes.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);

    const idsToDelete =
      Array.isArray(deleteTarget.publicIds) && deleteTarget.publicIds.length > 0
        ? deleteTarget.publicIds
        : [deleteTarget.publicId || deleteTarget.id];

    const primaryId = idsToDelete[0];

    try {
      const res = await fetch(
        `/api/admin/images/${encodeURIComponent(primaryId)}?publicIds=${encodeURIComponent(idsToDelete.join(","))}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setFeedback({
          type: "error",
          text: data.error || "Failed to delete product.",
        });
        return;
      }

      await refreshGalleryFromServer();
      setFeedback({
        type: "success",
        text: `"${deleteTarget.name}" (${idsToDelete.length} ${idsToDelete.length === 1 ? "photo" : "photos"}) was permanently deleted from Cloudinary.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting product.",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // --- Collection Management Handlers ---

  const openCreateCollectionModal = () => {
    if (coverPreviewObjectUrlRef.current) {
      URL.revokeObjectURL(coverPreviewObjectUrlRef.current);
      coverPreviewObjectUrlRef.current = null;
    }
    setEditingCollection(null);
    setColName("");
    setColSubtitle("");
    setColDescription("");
    setColUsesClothType(false);
    setColSubcategories([]);
    setColSubcategoryDraft("");
    setColCoverFile(null);
    setColCoverPreview("");
    setColErrors({});
    setCollectionModalOpen(true);
  };

  const openEditCollectionModal = (col) => {
    if (coverPreviewObjectUrlRef.current) {
      URL.revokeObjectURL(coverPreviewObjectUrlRef.current);
      coverPreviewObjectUrlRef.current = null;
    }
    setEditingCollection(col);
    setColName(col.name || "");
    setColSubtitle(col.subtitle || "");
    setColDescription(col.description || "");
    setColUsesClothType(Boolean(col.usesClothType));
    setColSubcategories([...(col.subcategories || [])]);
    setColSubcategoryDraft("");
    setColCoverFile(null);
    setColCoverPreview(col.coverImage || "");
    setColErrors({});
    setCollectionModalOpen(true);
  };

  const closeCollectionModal = () => {
    if (savingCollection) return;
    if (coverPreviewObjectUrlRef.current) {
      URL.revokeObjectURL(coverPreviewObjectUrlRef.current);
      coverPreviewObjectUrlRef.current = null;
    }
    setCollectionModalOpen(false);
    setEditingCollection(null);
    setColCoverFile(null);
    setColCoverPreview("");
    setColErrors({});
  };

  const handleCoverFileSelect = (file) => {
    if (!file) return;
    clearColError("coverImage");
    if (!ALLOWED_TYPES.includes(file.type)) {
      setColErrors((prev) => ({
        ...prev,
        coverImage: "Only JPG, PNG, or WebP cover images are allowed.",
      }));
      return;
    }
    if (file.size > MAX_BYTES) {
      setColErrors((prev) => ({
        ...prev,
        coverImage: "Cover image must be 4 MB or smaller.",
      }));
      return;
    }
    if (coverPreviewObjectUrlRef.current) {
      URL.revokeObjectURL(coverPreviewObjectUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    coverPreviewObjectUrlRef.current = objUrl;
    setColCoverFile(file);
    setColCoverPreview(objUrl);
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  const addSubcategoryChip = () => {
    const clean = colSubcategoryDraft.trim();
    if (!clean) return;
    if (
      colSubcategories.some((s) => s.toLowerCase() === clean.toLowerCase())
    ) {
      setColSubcategoryDraft("");
      return;
    }
    setColSubcategories((prev) => [...prev, clean]);
    setColSubcategoryDraft("");
  };

  const removeSubcategoryChip = (nameToRemove) => {
    setColSubcategories((prev) => prev.filter((s) => s !== nameToRemove));
  };

  const handleSaveCollection = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const cleanName = colName.trim();
    const cleanDesc = colDescription.trim();
    const isEdit = Boolean(editingCollection);
    const errors = {};
    if (!cleanName) errors.name = "Collection name is required.";
    if (!cleanDesc) errors.description = "Collection description is required.";
    if (!isEdit && !colCoverFile) {
      errors.coverImage =
        "Please upload a collection cover image before creating the collection.";
    } else if (isEdit && !colCoverFile && !colCoverPreview) {
      errors.coverImage =
        "Please upload a collection cover image before saving the collection.";
    }

    if (Object.keys(errors).length > 0) {
      setColErrors(errors);
      return;
    }

    // Also include pending draft if typed before clicking Save
    const finalSubcategories = colSubcategoryDraft.trim()
      ? mergeCategoryOptions(colSubcategories, [colSubcategoryDraft.trim()])
      : colSubcategories;

    const formData = new FormData();
    formData.append("name", cleanName);
    formData.append("subtitle", colSubtitle.trim());
    formData.append("description", cleanDesc);
    formData.append("usesClothType", colUsesClothType ? "true" : "false");
    formData.append(
      "fieldLabel",
      colUsesClothType ? "Cloth Type" : "Subcategory"
    );
    formData.append("subcategories", JSON.stringify(finalSubcategories));
    if (colCoverFile) {
      formData.append("coverImage", colCoverFile);
    }

    setSavingCollection(true);
    try {
      const endpoint = isEdit
        ? `/api/admin/collections/${encodeURIComponent(editingCollection.collectionId)}`
        : "/api/admin/collections";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setColErrors({ submit: data.error || "Unable to save collection." });
        return;
      }

      await refreshGalleryFromServer();
      closeCollectionModal();
      setFeedback({
        type: "success",
        text: isEdit
          ? `Collection "${cleanName}" updated and published live.`
          : `New collection "${cleanName}" created and added to homepage, navigation, and gallery.`,
      });
    } catch {
      setColErrors({
        submit: "Network error while saving collection. Please try again.",
      });
    } finally {
      setSavingCollection(false);
    }
  };

  const openDeleteCollectionModal = (col) => {
    const fallbackTarget = collections.find(
      (c) => c.collectionId !== col.collectionId
    );
    setDeleteColTarget(col);
    setDeleteColMode(fallbackTarget ? "reassign" : "archive");
    setDeleteColTargetId(fallbackTarget?.collectionId || "");
  };

  const confirmDeleteCollection = async () => {
    if (!deleteColTarget) return;
    setDeletingCollection(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/collections/${encodeURIComponent(deleteColTarget.collectionId)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: deleteColMode,
            targetCollectionId:
              deleteColMode === "reassign" ? deleteColTargetId : "",
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setFeedback({
          type: "error",
          text: data.error || "Failed to delete collection.",
        });
        return;
      }

      await refreshGalleryFromServer();
      const deletedName = deleteColTarget.name;
      setDeleteColTarget(null);

      let summaryMsg = `Collection "${deletedName}" deleted.`;
      if (data.affectedPhotoCount > 0) {
        if (data.mode === "reassign" && data.reassignedTo) {
          summaryMsg = `Collection "${deletedName}" removed. All product images were safely reassigned to "${data.reassignedTo}".`;
        } else {
          summaryMsg = `Collection "${deletedName}" removed. All existing product photos were safely archived and can be restored from the Archived tab.`;
        }
      }

      setFeedback({ type: "success", text: summaryMsg });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting collection.",
      });
    } finally {
      setDeletingCollection(false);
    }
  };

  // --- Unauthenticated View ---
  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-ivory rounded-3xl border border-gold-300/70 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-maroon-800 text-gold-300 flex items-center justify-center shadow-sm">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-maroon-950">
              Dhavitara Admin
            </h1>
            <p className="text-sm text-ink-muted">
              Sign in to manage dynamic collections, upload multiple product
              photos, and curate your store live.
            </p>
          </div>

          {!initialAuthConfigured && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 leading-relaxed"
            >
              <strong>Admin credentials not configured:</strong> Please set{" "}
              <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code>, and{" "}
              <code>ADMIN_SESSION_SECRET</code> in your <code>.env.local</code>{" "}
              or hosting environment variables.
            </div>
          )}

          {loginError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-blush-50 border border-maroon-700/30 text-sm text-maroon-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full px-4 py-3 rounded-xl bg-cream/60 border border-sand-border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-cream/60 border border-sand-border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-maroon-900 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-60 text-ivory text-sm font-semibold shadow-md transition-all cursor-pointer"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Admin Panel</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingUploadCount = uploadQueue.filter(
    (i) => i.status !== "success"
  ).length;

  const deleteColActiveCount = deleteColTarget
    ? getProductCountForCollection(deleteColTarget.collectionId)
    : 0;
  const deleteColDestinations = deleteColTarget
    ? collections.filter((c) => c.collectionId !== deleteColTarget.collectionId)
    : [];

  return (
    <div className="space-y-7">
      {/* Admin Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-cream/90 border border-sand-border rounded-3xl p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Admin Studio
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                cloudStatus.configured
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-900 border-amber-200"
              }`}
            >
              <Cloud className="w-3 h-3" aria-hidden="true" />
              {cloudStatus.configured
                ? "Cloudinary Connected"
                : "Cloudinary Not Configured"}
            </span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-maroon-950">
            Manage Dhavitara Collections
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Signed in as <strong className="text-maroon-900">{adminUser}</strong>.
            Create collections dynamically or upload grouped angle photos live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {collections.map((col) => (
            <Link
              key={col.collectionId}
              href={getCollectionAccentHref(col)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/50 text-maroon-900 text-xs font-semibold transition-colors"
            >
              <span>{col.shortLabel || col.name}</span>
              <ExternalLink className="w-3 h-3 text-gold-700" aria-hidden="true" />
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-gold-300" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Missing Cloudinary Environment Warning */}
      {!cloudStatus.configured && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-amber-50/90 border border-amber-300 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Cloudinary environment variables are missing:
          </p>
          <p className="mt-1 text-xs">
            Configure {cloudStatus.missing?.join(", ")} in your `.env.local` (or
            deployment environment settings) to enable live cloud uploads, edits,
            and deletions.
          </p>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 p-4 rounded-2xl border text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-950"
              : "bg-blush-50 border-maroon-700/30 text-maroon-950"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="w-5 h-5 text-maroon-800 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Studio Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Admin workspace sections"
          className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto gap-1 p-1 rounded-full bg-cream border border-sand-border shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "products"}
            onClick={() => setStudioTab("products")}
            className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              studioTab === "products"
                ? "bg-maroon-800 text-ivory shadow-xs"
                : "text-maroon-900 hover:text-maroon-950"
            }`}
          >
            <Upload className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span>Products &amp; Upload ({cloudItems.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "collections"}
            onClick={() => setStudioTab("collections")}
            className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              studioTab === "collections"
                ? "bg-maroon-800 text-ivory shadow-xs"
                : "text-maroon-900 hover:text-maroon-950"
            }`}
          >
            <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span>Manage Collections ({collections.length})</span>
          </button>
        </div>

        {studioTab === "collections" && (
          <button
            type="button"
            disabled={!cloudStatus.configured}
            onClick={openCreateCollectionModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-50 text-ivory text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-gold-300" aria-hidden="true" />
            <span>+ New Collection</span>
          </button>
        )}
      </div>

      {/* MANAGE COLLECTIONS TAB */}
      {studioTab === "collections" && (
        <div className="space-y-5">
          <div className="bg-ivory rounded-3xl border border-gold-300/70 shadow-sm p-3.5 sm:p-7 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-border pb-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-maroon-950">
                  Live Storefront Collections
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                  Create unlimited collections, customize subcategories &amp; cover
                  banners, rename safely without breaking products, or retire old
                  collections cleanly.
                </p>
              </div>
              <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-cream border border-sand-border text-xs font-medium text-maroon-900">
                {collections.length}{" "}
                {collections.length === 1 ? "Active Collection" : "Active Collections"}
              </span>
            </div>

            {collections.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-2xl bg-cream/60 border border-sand-border space-y-3">
                <p className="font-serif text-xl font-semibold text-maroon-900">
                  No Active Collections
                </p>
                <p className="text-sm text-ink-muted max-w-md mx-auto">
                  Create your first collection to organize products on the homepage,
                  navigation menu, and gallery.
                </p>
                <button
                  type="button"
                  onClick={openCreateCollectionModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 text-ivory text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4 text-gold-300" aria-hidden="true" />
                  <span>Create Collection</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {collections.map((col) => {
                  const activeCount = getProductCountForCollection(col.collectionId);
                  const colHref = getCollectionAccentHref(col);
                  const subList = col.subcategories || [];
                  const previewSubs = subList.slice(0, 3);
                  const extraSubsCount = Math.max(0, subList.length - previewSubs.length);

                  return (
                    <div
                      key={col.collectionId}
                      className="flex flex-col bg-cream/50 rounded-2xl border border-sand-border overflow-hidden shadow-xs min-w-0"
                    >
                      <div className="relative aspect-[16/10] bg-cream overflow-hidden">
                        {col.coverImage ? (
                          <GalleryImage
                            src={col.coverImage}
                            alt={`${col.name} cover image`}
                            title={col.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-cream/90 border-b border-sand-border">
                            <ImagePlus
                              className="w-5 h-5 sm:w-6 sm:h-6 text-gold-700/70 mb-1"
                              aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-xs font-medium text-ink-muted">
                              No cover uploaded
                            </span>
                          </div>
                        )}
                        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 z-10 flex items-center justify-between gap-1">
                          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-ivory/95 border border-gold-300/70 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-maroon-900 truncate">
                            {col.isDefault ? "Core" : "Custom"}
                          </span>
                          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-maroon-950/80 text-ivory text-[9px] sm:text-[10px] font-semibold shrink-0">
                            {activeCount} {activeCount === 1 ? "Item" : "Items"}
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4 min-w-0">
                        <div className="space-y-1.5 sm:space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <Link
                              href={colHref}
                              className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-gold-700 hover:text-maroon-900 truncate max-w-full"
                            >
                              <span className="truncate">{colHref}</span>
                              <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" aria-hidden="true" />
                            </Link>
                            <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-ivory border border-sand-border text-maroon-900">
                              {col.usesClothType ? "Cloth Type" : "Subcategory"}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-serif text-base sm:text-xl font-semibold text-maroon-950 leading-snug line-clamp-1">
                              {col.name}
                            </h3>
                            {col.subtitle && (
                              <p className="text-[11px] sm:text-xs font-medium text-maroon-800/80 mt-0.5 line-clamp-1">
                                {col.subtitle}
                              </p>
                            )}
                          </div>

                          <p className="text-[11px] sm:text-xs text-ink-muted line-clamp-2 leading-relaxed">
                            {col.description}
                          </p>

                          <div className="pt-0.5 flex flex-wrap gap-1 sm:gap-1.5">
                            {previewSubs.length > 0 ? (
                              <>
                                {previewSubs.map((sub) => (
                                  <span
                                    key={sub}
                                    className="px-2 py-0.5 sm:px-2.5 rounded-full bg-ivory border border-sand-border text-[10px] sm:text-[11px] text-maroon-900 truncate max-w-full"
                                  >
                                    {sub}
                                  </span>
                                ))}
                                {extraSubsCount > 0 && (
                                  <span className="px-2 py-0.5 sm:px-2.5 rounded-full bg-gold-50 border border-gold-300/70 text-[10px] sm:text-[11px] font-medium text-maroon-900">
                                    +{extraSubsCount} more
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-[10px] sm:text-[11px] italic text-ink-muted line-clamp-2">
                                Add subcategories during upload
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-2 border-t border-sand-border/70">
                          <button
                            type="button"
                            disabled={!cloudStatus.configured}
                            onClick={() => openEditCollectionModal(col)}
                            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 sm:px-3 sm:py-2.5 rounded-xl border border-gold-500/60 bg-ivory hover:bg-gold-50 disabled:opacity-50 text-maroon-900 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold-700" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={!cloudStatus.configured}
                            onClick={() => openDeleteCollectionModal(col)}
                            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 sm:px-3 sm:py-2.5 rounded-xl border border-maroon-700/30 bg-blush-50 hover:bg-maroon-800 disabled:opacity-50 text-maroon-900 hover:text-ivory text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS & UPLOAD TAB */}
      {studioTab === "products" && (
        <>
          {/* Upload Section */}
          <div
            ref={uploadCardRef}
            className="bg-ivory rounded-3xl border border-gold-300/70 shadow-sm p-5 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-maroon-950">
                  {uploadMode === "existing"
                    ? "Add Angle Photos to Existing Product"
                    : "Upload Grouped Product Photos"}
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted">
                  {uploadMode === "existing"
                    ? "Upload extra angles onto an existing product without duplicating the gallery card."
                    : "Select one or multiple photos of the SAME product (front, close-up, side angles) to group under one product card."}
                </p>
              </div>
              <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-cream border border-sand-border text-xs font-medium text-maroon-900">
                Max 4 MB / photo • JPG, PNG, WebP
              </span>
            </div>

            {/* Mode Switcher: Create New Product vs Add Photos to Existing Product */}
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto gap-1 sm:gap-1.5 p-1 rounded-2xl bg-cream border border-sand-border">
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setUploadMode("new");
                  setFieldErrors({});
                  setFeedback(null);
                }}
                className={`inline-flex items-center justify-center px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  uploadMode === "new"
                    ? "bg-maroon-800 text-ivory shadow-xs"
                    : "text-maroon-900 hover:text-maroon-950"
                }`}
              >
                <span className="sm:hidden">New Product</span>
                <span className="hidden sm:inline">New Grouped Product</span>
              </button>
              <button
                type="button"
                disabled={uploading || cloudItems.length === 0}
                onClick={() => {
                  setUploadMode("existing");
                  setFieldErrors({});
                  setFeedback(null);
                }}
                className={`inline-flex items-center justify-center px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  uploadMode === "existing"
                    ? "bg-maroon-800 text-ivory shadow-xs"
                    : "text-maroon-900 hover:text-maroon-950"
                }`}
              >
                <span className="sm:hidden">Add to Existing ({cloudItems.length})</span>
                <span className="hidden sm:inline">Add Photos to Existing Product ({cloudItems.length})</span>
              </button>
            </div>

            <form
              onSubmit={handleUpload}
              noValidate
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Multi-Photo Picker + Previews */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  id="cloudinary-file-input"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const shouldAppend = appendNextSelectRef.current;
                    appendNextSelectRef.current = false;
                    handleFilesSelection(e.target.files, { append: shouldAppend });
                  }}
                  className="sr-only"
                />

                {uploadQueue.length === 0 ? (
                  <label
                    htmlFor="cloudinary-file-input"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFilesSelection(e.dataTransfer.files, { append: false });
                    }}
                    className={`flex-1 min-h-[240px] sm:min-h-[280px] rounded-2xl border-2 border-dashed bg-cream/70 hover:bg-cream transition-colors flex flex-col items-center justify-center p-5 text-center cursor-pointer ${
                      fieldErrors.photos
                        ? "border-maroon-800 bg-blush-50/40"
                        : "border-gold-500/60"
                    }`}
                  >
                    <ImagePlus
                      className="w-10 h-10 text-maroon-800/70 mb-3"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-maroon-900">
                      Click to choose one or more angle photos *
                    </span>
                    <span className="mt-1 text-xs text-ink-muted max-w-xs">
                      Or drag &amp; drop multiple photos of the same product here (up
                      to 4 MB each)
                    </span>
                  </label>
                ) : (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-cream/70 border border-sand-border">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-maroon-900">
                        {uploadQueue.length}{" "}
                        {uploadQueue.length === 1 ? "photo" : "photos"} in product
                        group
                      </span>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => {
                          appendNextSelectRef.current = true;
                          fileInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ivory border border-gold-500/60 text-xs font-semibold text-maroon-900 hover:bg-gold-50 cursor-pointer disabled:opacity-50"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                        <span>Add More Angles</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-0.5">
                      {uploadQueue.map((entry, idx) => (
                        <div
                          key={entry.localId}
                          className={`relative rounded-xl overflow-hidden border bg-ivory ${
                            entry.status === "error"
                              ? "border-maroon-700 ring-1 ring-maroon-700/40"
                              : entry.status === "success"
                                ? "border-emerald-400"
                                : "border-sand-border"
                          }`}
                        >
                          <div className="relative aspect-[4/3] bg-cream">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={entry.previewUrl}
                              alt={entry.file.name}
                              className="w-full h-full object-cover"
                            />
                            {uploadMode === "new" && idx === 0 && (
                              <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-gold-500 text-maroon-950 text-[10px] font-bold uppercase shadow-xs">
                                Cover
                              </span>
                            )}
                            {entry.status === "success" && (
                              <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                                Done
                              </span>
                            )}
                            {entry.status === "error" && (
                              <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-maroon-800 text-white text-[10px] font-semibold">
                                Retry
                              </span>
                            )}
                            {!uploading && entry.status !== "success" && (
                              <button
                                type="button"
                                onClick={() => removeQueueItem(entry.localId)}
                                aria-label={`Remove ${entry.file.name}`}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-maroon-950/75 text-ivory hover:bg-maroon-900 flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          <div className="p-2 space-y-1">
                            <p className="text-[11px] font-medium text-maroon-950 truncate">
                              {entry.file.name}
                            </p>
                            {uploadMode === "new" && idx > 0 && !uploading && (
                              <button
                                type="button"
                                onClick={() => makeQueueItemCover(entry.localId)}
                                className="text-[10px] font-semibold text-gold-700 hover:text-maroon-900 cursor-pointer"
                              >
                                Set as Cover Photo
                              </button>
                            )}
                            {entry.status === "uploading" && (
                              <div className="w-full h-1.5 rounded-full bg-cream-dark overflow-hidden">
                                <div
                                  className="h-full bg-maroon-800 transition-all duration-150"
                                  style={{ width: `${entry.progress}%` }}
                                />
                              </div>
                            )}
                            {entry.error && (
                              <p className="text-[10px] text-maroon-800 leading-snug">
                                {entry.error}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {fieldErrors.photos && (
                  <p role="alert" className="text-xs font-medium text-maroon-800">
                    {fieldErrors.photos}
                  </p>
                )}
              </div>

              {/* Form Fields */}
              <div className="lg:col-span-7 space-y-4">
                {uploadMode === "existing" ? (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="existing-product-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                      >
                        Select Existing Product *
                      </label>
                      <TomSelectField
                        id="existing-product-select"
                        options={existingProductOptions}
                        value={targetProductId}
                        onChange={(nextId) => {
                          setTargetProductId(nextId);
                          clearFieldError("existingProduct");
                        }}
                        placeholder="Choose an existing product manually..."
                        allowCreate={false}
                        disabled={uploading}
                        hasError={Boolean(fieldErrors.existingProduct)}
                        ariaLabel="Select existing product"
                      />
                      {fieldErrors.existingProduct && (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-maroon-800"
                        >
                          {fieldErrors.existingProduct}
                        </p>
                      )}
                    </div>

                    {selectedExistingProduct && (
                      <div className="p-4 rounded-2xl bg-cream/80 border border-sand-border space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border border-sand-border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                selectedExistingProduct.imageUrl ||
                                selectedExistingProduct.image
                              }
                              alt={selectedExistingProduct.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-maroon-950 truncate">
                              {selectedExistingProduct.name}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {selectedExistingProduct.mainCollection} •{" "}
                              {selectedExistingProduct.category} • Currently{" "}
                              {selectedExistingProduct.images?.length || 1} photo(s)
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-ink-muted">
                          New photos uploaded here will join this exact product card
                          and rotate in its photo viewer and the homepage slider.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Dynamic Main Collection Selection (no default pre-selected) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                          Main Collection *
                        </label>
                        {!selectedCollectionId && (
                          <span className="text-[11px] text-ink-muted">
                            Choose manually
                          </span>
                        )}
                      </div>
                      {collections.length === 0 ? (
                        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                          No collections exist yet. Open{" "}
                          <button
                            type="button"
                            onClick={() => setStudioTab("collections")}
                            className="underline font-semibold cursor-pointer"
                          >
                            Manage Collections
                          </button>{" "}
                          to create one first.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {collections.map((col) => {
                            const isActive =
                              selectedCollectionId === col.collectionId;
                            return (
                              <button
                                key={col.collectionId}
                                type="button"
                                disabled={uploading}
                                onClick={() =>
                                  handleMainCollectionSwitch(col.collectionId)
                                }
                                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer truncate ${
                                  isActive
                                    ? "bg-maroon-800 text-ivory border-maroon-800 shadow-xs"
                                    : fieldErrors.mainCollection
                                      ? "bg-blush-50/60 text-maroon-900 border-maroon-700/60 hover:border-maroon-800"
                                      : "bg-cream/60 text-maroon-900 border-sand-border hover:border-gold-500"
                                }`}
                              >
                                {col.shortLabel || col.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {fieldErrors.mainCollection && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-maroon-800"
                        >
                          {fieldErrors.mainCollection}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                      <div>
                        <label
                          htmlFor="design-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                        >
                          Product / Design Name *
                        </label>
                        <input
                          id="design-name"
                          type="text"
                          value={designName}
                          onChange={(e) => {
                            setDesignName(e.target.value);
                            clearFieldError("name");
                          }}
                          aria-invalid={fieldErrors.name ? "true" : undefined}
                          placeholder={
                            selectedCollection?.usesClothType
                              ? `e.g., Festive ${selectedCollection.name} Design`
                              : "e.g., Bridal Thambulam Design 01"
                          }
                          className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                            fieldErrors.name
                              ? "border-maroon-800 ring-2 ring-maroon-800/15"
                              : "border-sand-border"
                          }`}
                        />
                        {fieldErrors.name && (
                          <p
                            role="alert"
                            className="mt-1 text-xs font-medium text-maroon-800"
                          >
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="design-price"
                          className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                        >
                          Price *
                        </label>
                        <input
                          id="design-price"
                          type="text"
                          value={price}
                          onChange={(e) => {
                            setPrice(e.target.value);
                            clearFieldError("price");
                          }}
                          aria-invalid={fieldErrors.price ? "true" : undefined}
                          placeholder="e.g., ₹2,400 or Price on Request"
                          className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                            fieldErrors.price
                              ? "border-maroon-800 ring-2 ring-maroon-800/15"
                              : "border-sand-border"
                          }`}
                        />
                        {fieldErrors.price && (
                          <p
                            role="alert"
                            className="mt-1 text-xs font-medium text-maroon-800"
                          >
                            {fieldErrors.price}
                          </p>
                        )}
                      </div>
                    </div>

                    {selectedCollection?.usesClothType ? (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                          {activeFieldLabel} *
                        </label>
                        <TomSelectField
                          options={activeClothTypes}
                          value={clothType}
                          onChange={(val) => {
                            setClothType(val);
                            clearFieldError("clothType");
                          }}
                          placeholder={`Choose ${activeFieldLabel.toLowerCase()} manually...`}
                          allowCreate
                          disabled={uploading}
                          hasError={Boolean(fieldErrors.clothType)}
                          ariaLabel={`Select or create ${activeFieldLabel.toLowerCase()}`}
                        />
                        {fieldErrors.clothType && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-maroon-800"
                          >
                            {fieldErrors.clothType}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                          {activeFieldLabel} *
                        </label>
                        <TomSelectField
                          options={activeSubcategories}
                          value={selectedCategory}
                          onChange={(val) => {
                            setSelectedCategory(val);
                            clearFieldError("category");
                          }}
                          placeholder={
                            selectedCollection
                              ? "Choose subcategory manually..."
                              : "Select a Main Collection first..."
                          }
                          allowCreate={Boolean(selectedCollection)}
                          disabled={uploading || !selectedCollection}
                          hasError={Boolean(fieldErrors.category)}
                          ariaLabel="Select or create subcategory"
                        />
                        {fieldErrors.category && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-maroon-800"
                          >
                            {fieldErrors.category}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                      <div>
                        <label
                          htmlFor="design-tag"
                          className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                        >
                          Badge Tag (Optional)
                        </label>
                        <input
                          id="design-tag"
                          type="text"
                          value={tag}
                          onChange={(e) => {
                            setTag(e.target.value);
                            clearFieldError("tag");
                          }}
                          aria-invalid={fieldErrors.tag ? "true" : undefined}
                          placeholder="e.g., New Arrival, Pure Cotton, Bridal Classic"
                          className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                            fieldErrors.tag
                              ? "border-maroon-800 ring-2 ring-maroon-800/15"
                              : "border-sand-border"
                          }`}
                        />
                        {fieldErrors.tag && (
                          <p
                            role="alert"
                            className="mt-1 text-xs font-medium text-maroon-800"
                          >
                            {fieldErrors.tag}
                          </p>
                        )}
                      </div>

                      <label className="flex items-center gap-2.5 pt-2 sm:pt-8 text-sm text-maroon-900 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={featured}
                          onChange={(e) => setFeatured(e.target.checked)}
                          className="w-4 h-4 accent-maroon-800 rounded"
                        />
                        <span>Feature on Home Page</span>
                      </label>
                    </div>

                    <div>
                      <label
                        htmlFor="design-description"
                        className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                      >
                        Description (Optional)
                      </label>
                      <textarea
                        id="design-description"
                        rows={3}
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value);
                          clearFieldError("description");
                        }}
                        aria-invalid={fieldErrors.description ? "true" : undefined}
                        placeholder="Describe craftsmanship, weave, stones, floral details, sizing, or gift items..."
                        className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                          fieldErrors.description
                            ? "border-maroon-800 ring-2 ring-maroon-800/15"
                            : "border-sand-border"
                        }`}
                      />
                      {fieldErrors.description && (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-maroon-800"
                        >
                          {fieldErrors.description}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* Overall Batch / Single Progress Bar */}
                {uploading && uploadSummary && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-maroon-900">
                      <span>
                        {uploadSummary.total > 1
                          ? `Uploading photo ${Math.min(uploadSummary.current + 1, uploadSummary.total)} of ${uploadSummary.total} to Cloudinary...`
                          : "Uploading to Cloudinary..."}
                      </span>
                      <span>
                        {uploadSummary.total > 1
                          ? `${uploadSummary.current}/${uploadSummary.total}`
                          : `${uploadQueue[0]?.progress ?? 0}%`}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-cream-dark overflow-hidden border border-sand-border">
                      <div
                        className="h-full bg-gradient-to-r from-gold-500 to-maroon-800 transition-all duration-200"
                        style={{
                          width: `${
                            uploadSummary.total > 1
                              ? Math.max(
                                  5,
                                  Math.round(
                                    (uploadSummary.current / uploadSummary.total) *
                                      100
                                  )
                                )
                              : (uploadQueue[0]?.progress ?? 0)
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={uploading || !cloudStatus.configured}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-50 text-ivory text-sm font-semibold shadow-sm transition-all cursor-pointer"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-gold-300" aria-hidden="true" />
                        <span>
                          {uploadMode === "existing"
                            ? pendingUploadCount > 1
                              ? `Add ${pendingUploadCount} Photos to Product`
                              : "Add Photo to Product"
                            : pendingUploadCount > 1
                              ? `Create Product (${pendingUploadCount} Photos)`
                              : "Upload & Publish"}
                        </span>
                      </>
                    )}
                  </button>

                  {uploadQueue.length > 0 && !uploading && (
                    <button
                      type="button"
                      onClick={resetUploadForm}
                      className="px-4 py-2.5 rounded-full border border-sand-border bg-cream hover:bg-cream-dark text-xs font-medium text-ink-muted cursor-pointer"
                    >
                      Clear Photos
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Manage Uploaded Cloud Products */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-maroon-950">
                  {cloudFilter === "archived"
                    ? `Archived Products (${archivedItems.length})`
                    : `Uploaded Cloud Products (${filteredCloudItems.length})`}
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted">
                  {cloudFilter === "archived"
                    ? "Archived products are hidden from visitors but retain all photos & details. Click Restore to assign to an active collection."
                    : "Each card represents one grouped product. Add extra angle photos, edit details, or delete products anytime."}
                </p>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-cream border border-sand-border self-start sm:self-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setCloudFilter("All")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    cloudFilter === "All"
                      ? "bg-maroon-800 text-ivory"
                      : "text-ink-muted hover:text-maroon-900"
                  }`}
                >
                  All ({cloudItems.length})
                </button>
                {collections.map((col) => {
                  const isSelected = cloudFilter === col.collectionId;
                  const count = getProductCountForCollection(col.collectionId);
                  return (
                    <button
                      key={col.collectionId}
                      type="button"
                      onClick={() => setCloudFilter(col.collectionId)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-maroon-800 text-ivory"
                          : "text-ink-muted hover:text-maroon-900"
                      }`}
                    >
                      {col.shortLabel || col.name} ({count})
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCloudFilter("archived")}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    cloudFilter === "archived"
                      ? "bg-maroon-800 text-ivory"
                      : "text-ink-muted hover:text-maroon-900"
                  }`}
                >
                  <Archive className="w-3 h-3" aria-hidden="true" />
                  <span>Archived ({archivedItems.length})</span>
                </button>
              </div>
            </div>

            {filteredCloudItems.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-3xl bg-cream/60 border border-sand-border">
                <p className="font-serif text-xl font-semibold text-maroon-900">
                  {cloudFilter === "archived"
                    ? "No Archived Products"
                    : cloudFilter === "All"
                      ? "No Uploaded Products Yet"
                      : `No Uploaded Products in ${
                          collections.find((c) => c.collectionId === cloudFilter)
                            ?.name || "This Collection"
                        }`}
                </p>
                <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
                  {cloudFilter === "archived"
                    ? "When you delete a collection and choose Archive, its products are safely stored here."
                    : "Use the form above to upload one or multiple photos under any active collection."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {filteredCloudItems.map((item) => {
                  const photoCount = item.images?.length || 1;
                  const isArchivedItem = Boolean(item.archived);
                  return (
                    <div
                      key={item.productId || item.id}
                      className="flex flex-col bg-ivory rounded-2xl border border-sand-border overflow-hidden shadow-xs min-w-0"
                    >
                      <div className="relative aspect-[4/3] bg-cream overflow-hidden">
                        <GalleryImage
                          src={item.imageUrl || item.image}
                          alt={item.alt || item.name}
                          title={item.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 z-20 flex items-center justify-between gap-1">
                          {item.tag && (
                            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-ivory/95 border border-gold-300/70 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-maroon-900 truncate max-w-[55%]">
                              {item.tag}
                            </span>
                          )}
                          <div className="flex items-center gap-1 ml-auto shrink-0">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-maroon-950/80 text-ivory text-[9px] sm:text-[10px] font-semibold">
                              <Images className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gold-300" aria-hidden="true" />
                              {photoCount}
                            </span>
                            {item.featured && !isArchivedItem && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full bg-gold-500 text-maroon-950 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" aria-hidden="true" />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4 min-w-0">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cream border border-sand-border text-maroon-900 truncate">
                                {item.mainCollection}
                              </span>
                              {item.clothType && item.clothType !== item.category && (
                                <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold-50 border border-gold-300/70 text-maroon-900 truncate">
                                  {item.clothType}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] sm:text-xs font-medium text-maroon-900">
                              {item.price || "Price on Request"}
                            </span>
                          </div>
                          <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gold-700 truncate">
                            {item.category}
                          </p>
                          <h3 className="mt-0.5 sm:mt-1 font-serif text-base sm:text-xl font-semibold text-maroon-950 leading-snug line-clamp-1">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-[11px] sm:text-xs text-ink-muted line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {isArchivedItem ? (
                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center justify-center gap-1 px-2 py-2 sm:px-3 sm:py-2.5 rounded-xl border border-gold-500/60 bg-gold-50 hover:bg-gold-100 text-maroon-900 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold-700" aria-hidden="true" />
                              <span>Restore</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex items-center justify-center gap-1 px-2 py-2 sm:px-3 sm:py-2.5 rounded-xl border border-maroon-700/30 bg-blush-50 hover:bg-maroon-800 text-maroon-900 hover:text-ivory text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-1 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => startAddPhotosToProduct(item)}
                              className="inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 py-1.5 sm:px-2.5 sm:py-2.5 rounded-xl border border-sand-border bg-cream hover:bg-gold-50 text-maroon-900 text-[10px] sm:text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold-700" aria-hidden="true" />
                              <span>Photos</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 py-1.5 sm:px-2.5 sm:py-2.5 rounded-xl border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-[10px] sm:text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold-700" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 px-1.5 py-1.5 sm:px-2.5 sm:py-2.5 rounded-xl border border-maroon-700/30 bg-blush-50 hover:bg-maroon-800 text-maroon-900 hover:text-ivory text-[10px] sm:text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* CREATE / EDIT COLLECTION MODAL */}
      {collectionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="collection-modal-title"
          onClick={closeCollectionModal}
        >
          <div
            className="w-full max-w-lg bg-ivory rounded-2xl sm:rounded-3xl border border-gold-300/80 shadow-2xl p-5 sm:p-7 space-y-5 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-700">
                  {editingCollection ? "Edit Collection" : "New Collection"}
                </span>
                <h3
                  id="collection-modal-title"
                  className="font-serif text-2xl font-semibold text-maroon-950"
                >
                  {editingCollection
                    ? `Update "${editingCollection.name}"`
                    : "Create Dynamic Collection"}
                </h3>
              </div>
              <button
                type="button"
                disabled={savingCollection}
                onClick={closeCollectionModal}
                aria-label="Close collection dialog"
                className="p-2 rounded-full bg-cream hover:bg-cream-dark text-maroon-900 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {colErrors.submit && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-blush-50 border border-maroon-700/30 text-xs font-medium text-maroon-900"
              >
                {colErrors.submit}
              </div>
            )}

            <form onSubmit={handleSaveCollection} noValidate className="space-y-4">
              {/* Separate Cover Image Picker */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                  Collection Cover Image * (Required • Separate from product photos)
                </label>
                <input
                  ref={coverInputRef}
                  id="collection-cover-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleCoverFileSelect(e.target.files?.[0])}
                  className="sr-only"
                />
                <div
                  className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-2xl bg-cream/60 border ${
                    colErrors.coverImage
                      ? "border-maroon-800 ring-2 ring-maroon-800/15"
                      : "border-sand-border"
                  }`}
                >
                  <div className="relative w-full sm:w-36 aspect-[16/10] rounded-xl overflow-hidden bg-cream border border-sand-border shrink-0">
                    {colCoverPreview ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={colCoverPreview}
                        alt="Collection cover preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-ink-muted text-[11px] px-2 text-center gap-1">
                        <ImagePlus className="w-4 h-4 text-gold-700/70" aria-hidden="true" />
                        <span>No image selected</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <label
                      htmlFor="collection-cover-input"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/60 text-xs font-semibold text-maroon-900 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                      <span>
                        {colCoverPreview ? "Replace Cover Image" : "Upload Cover Image"}
                      </span>
                    </label>
                    <p className="text-[11px] text-ink-muted">
                      JPG, PNG, or WebP up to 4 MB. Shown on homepage showcase &amp;
                      collection headers.
                    </p>
                  </div>
                </div>
                {colErrors.coverImage && (
                  <p role="alert" className="text-xs font-medium text-maroon-800">
                    {colErrors.coverImage}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="col-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                >
                  Collection Name *
                </label>
                <input
                  id="col-name"
                  type="text"
                  value={colName}
                  onChange={(e) => {
                    setColName(e.target.value);
                    clearColError("name");
                  }}
                  aria-invalid={colErrors.name ? "true" : undefined}
                  placeholder="e.g., Brass Lamps, Bridal Hampers, Temple Necklaces"
                  className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                    colErrors.name
                      ? "border-maroon-800 ring-2 ring-maroon-800/15"
                      : "border-sand-border"
                  }`}
                />
                {editingCollection && (
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Renaming keeps all existing products safely linked to this
                    collection.
                  </p>
                )}
                {colErrors.name && (
                  <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                    {colErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="col-subtitle"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                >
                  Short Subtitle / Tagline (Optional)
                </label>
                <input
                  id="col-subtitle"
                  type="text"
                  value={colSubtitle}
                  onChange={(e) => setColSubtitle(e.target.value)}
                  placeholder="e.g., Brass • Nakshi • Handcrafted Decor"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-sand-border text-sm text-ink focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label
                  htmlFor="col-description"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                >
                  Description (Optional)
                </label>
                <textarea
                  id="col-description"
                  rows={3}
                  value={colDescription}
                  onChange={(e) => {
                    setColDescription(e.target.value);
                    clearColError("description");
                  }}
                  aria-invalid={colErrors.description ? "true" : undefined}
                  placeholder="Describe this collection for your homepage and gallery visitors..."
                  className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                    colErrors.description
                      ? "border-maroon-800 ring-2 ring-maroon-800/15"
                      : "border-sand-border"
                  }`}
                />
                {colErrors.description && (
                  <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                    {colErrors.description}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                  Product Category Label
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={savingCollection}
                    onClick={() => setColUsesClothType(false)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      !colUsesClothType
                        ? "bg-maroon-800 text-ivory border-maroon-800"
                        : "bg-cream/60 text-maroon-900 border-sand-border"
                    }`}
                  >
                    Subcategory
                  </button>
                  <button
                    type="button"
                    disabled={savingCollection}
                    onClick={() => setColUsesClothType(true)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      colUsesClothType
                        ? "bg-maroon-800 text-ivory border-maroon-800"
                        : "bg-cream/60 text-maroon-900 border-sand-border"
                    }`}
                  >
                    Cloth Type (Apparel)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="col-subcategory-draft"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900"
                >
                  {colUsesClothType ? "Cloth Types" : "Subcategories"} (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="col-subcategory-draft"
                    type="text"
                    value={colSubcategoryDraft}
                    onChange={(e) => setColSubcategoryDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubcategoryChip();
                      }
                    }}
                    placeholder={`Add a ${
                      colUsesClothType ? "cloth type" : "subcategory"
                    } and click Add...`}
                    className="flex-1 min-w-0 px-4 py-2 rounded-xl bg-cream/60 border border-sand-border text-sm text-ink focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={addSubcategoryChip}
                    className="px-4 py-2 rounded-xl bg-gold-50 hover:bg-gold-100 border border-gold-500/60 text-xs font-semibold text-maroon-900 shrink-0 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {colSubcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {colSubcategories.map((sub) => (
                      <span
                        key={sub}
                        className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-cream border border-sand-border text-xs font-medium text-maroon-900"
                      >
                        <span>{sub}</span>
                        <button
                          type="button"
                          onClick={() => removeSubcategoryChip(sub)}
                          aria-label={`Remove ${sub}`}
                          className="w-4 h-4 rounded-full hover:bg-maroon-800 hover:text-ivory flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingCollection}
                  onClick={closeCollectionModal}
                  className="px-5 py-2.5 rounded-full border border-sand-border bg-cream hover:bg-cream-dark text-sm font-medium text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCollection}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-60 text-ivory text-sm font-semibold cursor-pointer"
                >
                  {savingCollection ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {editingCollection ? "Save Collection" : "Create Collection"}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SAFE DELETE COLLECTION MODAL */}
      {deleteColTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-col-modal-title"
          onClick={() => !deletingCollection && setDeleteColTarget(null)}
        >
          <div
            className="w-full max-w-md bg-ivory rounded-3xl border border-gold-300/80 shadow-2xl p-6 sm:p-7 space-y-5 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-blush-50 border border-maroon-700/30 flex items-center justify-center text-maroon-800 shrink-0">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-col-modal-title"
                  className="font-serif text-2xl font-semibold text-maroon-950"
                >
                  Delete &ldquo;{deleteColTarget.name}&rdquo;?
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                  {deleteColActiveCount > 0
                    ? `This collection currently has ${deleteColActiveCount} active ${
                        deleteColActiveCount === 1 ? "product" : "products"
                      }.`
                    : "This collection currently has no active products."}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-gold-50/70 border border-gold-300/80 text-xs text-maroon-950 leading-relaxed">
              <strong>Product safety guarantee:</strong> Product images and
              details are never deleted when removing a collection.
            </div>

            {deleteColActiveCount > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-maroon-900">
                  Choose what happens to existing products *
                </p>

                {deleteColDestinations.length > 0 && (
                  <label
                    className={`block p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                      deleteColMode === "reassign"
                        ? "bg-cream border-maroon-800 ring-1 ring-maroon-800/20"
                        : "bg-cream/40 border-sand-border"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="deleteColMode"
                        value="reassign"
                        checked={deleteColMode === "reassign"}
                        onChange={() => setDeleteColMode("reassign")}
                        className="accent-maroon-800"
                      />
                      <span className="text-sm font-semibold text-maroon-950">
                        Move products to another collection
                      </span>
                    </div>
                    {deleteColMode === "reassign" && (
                      <div className="mt-3 pl-6">
                        <TomSelectField
                          options={deleteColOptions}
                          value={deleteColTargetId}
                          onChange={(nextId) => setDeleteColTargetId(nextId)}
                          placeholder="Select destination collection..."
                          allowCreate={false}
                          disabled={deletingCollection}
                          ariaLabel="Destination collection"
                        />
                      </div>
                    )}
                  </label>
                )}

                <label
                  className={`block p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                    deleteColMode === "archive"
                      ? "bg-cream border-maroon-800 ring-1 ring-maroon-800/20"
                      : "bg-cream/40 border-sand-border"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="deleteColMode"
                      value="archive"
                      checked={deleteColMode === "archive"}
                      onChange={() => setDeleteColMode("archive")}
                      className="mt-0.5 accent-maroon-800"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-maroon-950">
                        Archive products safely
                      </span>
                      <span className="block text-xs text-ink-muted mt-0.5">
                        Hide them from the public site while keeping every photo
                        stored in the Admin Archived tab.
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deletingCollection}
                onClick={() => setDeleteColTarget(null)}
                className="px-5 py-2.5 rounded-full border border-sand-border bg-cream hover:bg-cream-dark text-sm font-medium text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deletingCollection ||
                  (deleteColActiveCount > 0 &&
                    deleteColMode === "reassign" &&
                    !deleteColTargetId)
                }
                onClick={confirmDeleteCollection}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-60 text-ivory text-sm font-semibold cursor-pointer"
              >
                {deletingCollection ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>
                    {deleteColActiveCount === 0
                      ? "Delete Collection"
                      : deleteColMode === "reassign"
                        ? "Reassign & Delete"
                        : "Archive & Delete"}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          onClick={() => !savingEdit && setEditTarget(null)}
        >
          <div
            className="w-full max-w-lg bg-ivory rounded-2xl sm:rounded-3xl border border-gold-300/80 shadow-2xl p-5 sm:p-7 space-y-5 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-700">
                  {editTarget.archived ? "Restore Archived Product" : "Update Product"}
                </span>
                <h3
                  id="edit-modal-title"
                  className="font-serif text-2xl font-semibold text-maroon-950"
                >
                  {editTarget.archived
                    ? "Assign Collection & Restore"
                    : "Edit Product & Photos"}
                </h3>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditTarget(null)}
                aria-label="Close edit dialog"
                className="p-2 rounded-full bg-cream hover:bg-cream-dark text-maroon-900 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {editTarget.archived && (
              <div className="p-3.5 rounded-2xl bg-gold-50/70 border border-gold-300/80 text-xs text-maroon-950 leading-relaxed">
                This product was previously archived. Choose an active collection
                below and click <strong>Restore &amp; Publish</strong> to show it
                live on the website again.
              </div>
            )}

            {/* Product Angles Strip inside Edit Modal */}
            {editPhotos.length > 0 && (
              <div className="space-y-2 p-3 rounded-2xl bg-cream/60 border border-sand-border">
                <div className="flex items-center justify-between text-xs font-semibold text-maroon-900">
                  <span>Product Photos ({editPhotos.length})</span>
                  <span className="text-[11px] font-normal text-ink-muted">
                    First photo is the card cover
                  </span>
                </div>
                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {editPhotos.map((photo, idx) => (
                    <div
                      key={photo.publicId || photo.id}
                      className="relative w-24 shrink-0 rounded-xl overflow-hidden border border-sand-border bg-ivory"
                    >
                      <div className="relative aspect-[4/3]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={`Angle ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-gold-500 text-maroon-950 text-[9px] font-bold uppercase">
                            Cover
                          </span>
                        )}
                        {editPhotos.length > 1 && (
                          <button
                            type="button"
                            disabled={removingPhotoId === photo.publicId || savingEdit}
                            onClick={() => handleRemoveSinglePhotoInEdit(photo)}
                            aria-label={`Delete photo ${idx + 1}`}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-maroon-900/85 hover:bg-maroon-950 text-ivory flex items-center justify-center cursor-pointer disabled:opacity-50"
                          >
                            {removingPhotoId === photo.publicId ? (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <X className="w-3 h-3" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>
                      {idx > 0 && (
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => setEditPhotoAsCover(photo.publicId)}
                          className="w-full py-1 text-[10px] font-semibold text-maroon-900 hover:bg-gold-50 border-t border-sand-border cursor-pointer"
                        >
                          Set Cover
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveEdit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                  Main Collection *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {collections.map((col) => {
                    const isActive = editCollectionId === col.collectionId;
                    return (
                      <button
                        key={col.collectionId}
                        type="button"
                        disabled={savingEdit}
                        onClick={() => {
                          setEditCollectionId(col.collectionId);
                          setEditCategory("");
                          setEditClothType("");
                          setEditErrors((prev) => {
                            const next = { ...prev };
                            delete next.mainCollection;
                            delete next.category;
                            delete next.clothType;
                            return next;
                          });
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer truncate ${
                          isActive
                            ? "bg-maroon-800 text-ivory border-maroon-800"
                            : "bg-cream/60 text-maroon-900 border-sand-border hover:border-gold-500"
                        }`}
                      >
                        {col.shortLabel || col.name}
                      </button>
                    );
                  })}
                </div>
                {editErrors.mainCollection && (
                  <p role="alert" className="text-xs font-medium text-maroon-800">
                    {editErrors.mainCollection}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                >
                  Product / Design Name *
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => {
                    setEditName(e.target.value);
                    clearEditError("name");
                  }}
                  aria-invalid={editErrors.name ? "true" : undefined}
                  className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                    editErrors.name
                      ? "border-maroon-800 ring-2 ring-maroon-800/15"
                      : "border-sand-border"
                  }`}
                />
                {editErrors.name && (
                  <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                    {editErrors.name}
                  </p>
                )}
              </div>

              {editSelectedCollection?.usesClothType ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                    {editFieldLabel} *
                  </label>
                  <TomSelectField
                    options={editClothTypes}
                    value={editClothType}
                    onChange={(val) => {
                      setEditClothType(val);
                      clearEditError("clothType");
                    }}
                    placeholder={`Choose ${editFieldLabel.toLowerCase()} manually...`}
                    allowCreate
                    disabled={savingEdit}
                    hasError={Boolean(editErrors.clothType)}
                    ariaLabel={`Edit ${editFieldLabel.toLowerCase()}`}
                  />
                  {editErrors.clothType && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                      {editErrors.clothType}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                    {editFieldLabel} *
                  </label>
                  <TomSelectField
                    options={editSubcategories}
                    value={editCategory}
                    onChange={(val) => {
                      setEditCategory(val);
                      clearEditError("category");
                    }}
                    placeholder="Choose subcategory manually..."
                    allowCreate={Boolean(editSelectedCollection)}
                    disabled={savingEdit || !editSelectedCollection}
                    hasError={Boolean(editErrors.category)}
                    ariaLabel="Edit subcategory"
                  />
                  {editErrors.category && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                      {editErrors.category}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-price"
                    className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                  >
                    Price *
                  </label>
                  <input
                    id="edit-price"
                    type="text"
                    value={editPrice}
                    onChange={(e) => {
                      setEditPrice(e.target.value);
                      clearEditError("price");
                    }}
                    aria-invalid={editErrors.price ? "true" : undefined}
                    placeholder="e.g., ₹2,400"
                    className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                      editErrors.price
                        ? "border-maroon-800 ring-2 ring-maroon-800/15"
                        : "border-sand-border"
                    }`}
                  />
                  {editErrors.price && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                      {editErrors.price}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="edit-tag"
                    className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                  >
                    Badge Tag (Optional)
                  </label>
                  <input
                    id="edit-tag"
                    type="text"
                    value={editTag}
                    onChange={(e) => {
                      setEditTag(e.target.value);
                      clearEditError("tag");
                    }}
                    aria-invalid={editErrors.tag ? "true" : undefined}
                    placeholder="e.g., New Arrival, Pure Cotton"
                    className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                      editErrors.tag
                        ? "border-maroon-800 ring-2 ring-maroon-800/15"
                        : "border-sand-border"
                    }`}
                  />
                  {editErrors.tag && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                      {editErrors.tag}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                >
                  Description (Optional)
                </label>
                <textarea
                  id="edit-description"
                  rows={3}
                  value={editDescription}
                  onChange={(e) => {
                    setEditDescription(e.target.value);
                    clearEditError("description");
                  }}
                  aria-invalid={editErrors.description ? "true" : undefined}
                  className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 ${
                    editErrors.description
                      ? "border-maroon-800 ring-2 ring-maroon-800/15"
                      : "border-sand-border"
                  }`}
                />
                {editErrors.description && (
                  <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                    {editErrors.description}
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2.5 text-sm text-maroon-900 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="w-4 h-4 accent-maroon-800 rounded"
                />
                <span>Feature on Home Page</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditTarget(null)}
                  className="px-5 py-2.5 rounded-full border border-sand-border bg-cream hover:bg-cream-dark text-sm font-medium text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-60 text-ivory text-sm font-semibold cursor-pointer"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {editTarget.archived ? "Restore & Publish" : "Save Changes"}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-maroon-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md bg-ivory rounded-3xl border border-gold-300/80 shadow-2xl p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-blush-50 border border-maroon-700/30 flex items-center justify-center text-maroon-800 shrink-0">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-modal-title"
                  className="font-serif text-2xl font-semibold text-maroon-950"
                >
                  Delete This Product?
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                  Are you sure you want to permanently delete{" "}
                  <strong className="text-maroon-900">
                    {deleteTarget.name}
                  </strong>
                  {deleteTarget.images?.length > 1
                    ? ` and all ${deleteTarget.images.length} of its photos`
                    : ""}
                  ? This removes the image(s) from Cloudinary and the public
                  gallery immediately.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-5 py-2.5 rounded-full border border-sand-border bg-cream hover:bg-cream-dark text-sm font-medium text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon-800 hover:bg-maroon-900 disabled:opacity-60 text-ivory text-sm font-semibold cursor-pointer"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Yes, Delete Permanently</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
