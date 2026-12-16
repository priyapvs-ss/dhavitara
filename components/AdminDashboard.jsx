"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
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
} from "lucide-react";
import {
  CLOTH_TYPES_BY_COLLECTION,
  JEWELLERY_CATEGORIES,
  KURTA_CATEGORIES,
  MAIN_COLLECTION_KEYS,
  requiresClothType,
  SAREES_CATEGORIES,
  THAMBULAM_CATEGORIES,
  VALID_MAIN_COLLECTIONS,
} from "@/data/gallery";
import GalleryImage from "./GalleryImage";
import TomSelectField from "./TomSelectField";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const COLLECTION_TABS = [
  { key: MAIN_COLLECTION_KEYS.THAMBULAM, label: "Thambulam" },
  { key: MAIN_COLLECTION_KEYS.JEWELLERY, label: "Antique Jewellery" },
  { key: MAIN_COLLECTION_KEYS.SAREES, label: "Sarees" },
  { key: MAIN_COLLECTION_KEYS.KURTA_SETS, label: "Kurta Sets" },
];

function mergeCategoryOptions(baseList, extraList = []) {
  const seen = new Set();
  const merged = [];
  for (const c of [...baseList, ...extraList]) {
    if (c && c !== "All" && !seen.has(c)) {
      seen.add(c);
      merged.push(c);
    }
  }
  return merged;
}

function getDefaultCategoriesMap(initialMap = {}) {
  return {
    [MAIN_COLLECTION_KEYS.THAMBULAM]: mergeCategoryOptions(
      THAMBULAM_CATEGORIES,
      initialMap[MAIN_COLLECTION_KEYS.THAMBULAM]
    ),
    [MAIN_COLLECTION_KEYS.JEWELLERY]: mergeCategoryOptions(
      JEWELLERY_CATEGORIES,
      initialMap[MAIN_COLLECTION_KEYS.JEWELLERY]
    ),
    [MAIN_COLLECTION_KEYS.SAREES]: mergeCategoryOptions(
      SAREES_CATEGORIES,
      initialMap[MAIN_COLLECTION_KEYS.SAREES]
    ),
    [MAIN_COLLECTION_KEYS.KURTA_SETS]: mergeCategoryOptions(
      KURTA_CATEGORIES,
      initialMap[MAIN_COLLECTION_KEYS.KURTA_SETS]
    ),
  };
}

function generateProductId() {
  return `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function AdminDashboard({
  initialSession,
  initialAuthConfigured,
  initialCloudStatus,
  initialCloudItems = [],
  initialCategoriesByCollection = {},
}) {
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

  // Cloudinary status & grouped products state
  const [cloudStatus, setCloudStatus] = useState(initialCloudStatus);
  const [cloudItems, setCloudItems] = useState(initialCloudItems);
  const [categoriesMap, setCategoriesMap] = useState(() =>
    getDefaultCategoriesMap(initialCategoriesByCollection)
  );
  const [cloudFilter, setCloudFilter] = useState("All");

  // Upload mode: "new" (new grouped product) | "existing" (append photos to existing product)
  const [uploadMode, setUploadMode] = useState("new");
  const [targetProductId, setTargetProductId] = useState("");

  // Upload form state (1 or multiple photos grouped under ONE product; no default auto-selected)
  const [uploadQueue, setUploadQueue] = useState([]);
  const [mainCollection, setMainCollection] = useState("");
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

  // Edit modal state
  const [editTarget, setEditTarget] = useState(null);
  const [editCollection, setEditCollection] = useState("");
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

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);
  const uploadCardRef = useRef(null);
  const appendNextSelectRef = useRef(false);
  const batchProductIdRef = useRef(null);
  const queueUrlsRef = useRef(new Set());

  useEffect(() => {
    const urls = queueUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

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

  const selectedExistingProduct = useMemo(
    () =>
      cloudItems.find(
        (item) => (item.productId || item.id) === targetProductId
      ) || null,
    [cloudItems, targetProductId]
  );

  const activeSubcategories = useMemo(
    () => (mainCollection ? categoriesMap[mainCollection] || [] : []),
    [categoriesMap, mainCollection]
  );

  const editSubcategories = useMemo(
    () => (editCollection ? categoriesMap[editCollection] || [] : []),
    [categoriesMap, editCollection]
  );

  const activeClothTypes = useMemo(() => {
    if (!requiresClothType(mainCollection)) return [];
    const base = CLOTH_TYPES_BY_COLLECTION[mainCollection] || [];
    const extras = cloudItems
      .filter((i) => i.mainCollection === mainCollection && i.clothType)
      .map((i) => i.clothType);
    return mergeCategoryOptions(base, extras);
  }, [mainCollection, cloudItems]);

  const editClothTypes = useMemo(() => {
    if (!requiresClothType(editCollection)) return [];
    const base = CLOTH_TYPES_BY_COLLECTION[editCollection] || [];
    const extras = cloudItems
      .filter((i) => i.mainCollection === editCollection && i.clothType)
      .map((i) => i.clothType);
    return mergeCategoryOptions(base, extras);
  }, [editCollection, cloudItems]);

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

  const filteredCloudItems = useMemo(() => {
    if (cloudFilter === "All") return cloudItems;
    return cloudItems.filter((item) => item.mainCollection === cloudFilter);
  }, [cloudItems, cloudFilter]);

  const refreshGalleryFromServer = async () => {
    const res = await fetch("/api/gallery", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const cloudOnly = (data.items || []).filter(
      (item) => item.source === "cloudinary"
    );
    setCloudItems(cloudOnly);
    if (data.categoriesByCollection) {
      setCategoriesMap(getDefaultCategoriesMap(data.categoriesByCollection));
    }
  };

  const handleMainCollectionSwitch = (nextCollection) => {
    setMainCollection(nextCollection);
    // Keep dropdowns unselected so admin chooses subcategory and cloth type manually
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
      setMainCollection("");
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

  const registerCategoryInMap = (collectionKey, catName) => {
    setCategoriesMap((prev) => {
      const existing = prev[collectionKey] || [];
      if (existing.includes(catName)) return prev;
      return {
        ...prev,
        [collectionKey]: [...existing, catName],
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
      if (!mainCollection) {
        errors.mainCollection = "Main collection is required.";
      }
      if (!designName.trim()) {
        errors.name = "Product / Design name is required.";
      }
      if (!price.trim()) {
        errors.price = "Price is required.";
      }
      if (!selectedCategory.trim() || selectedCategory.trim().toLowerCase() === "all") {
        if (!requiresClothType(mainCollection)) {
          errors.category = "Subcategory is required.";
        }
      }
      if (requiresClothType(mainCollection) && !clothType.trim()) {
        errors.clothType = `Cloth type is required for ${mainCollection}.`;
      }
      if (!tag.trim()) {
        errors.tag = "Badge tag is required.";
      }
      if (!description.trim()) {
        errors.description = "Description is required.";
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

    const effectiveMainCollection = isExistingMode
      ? selectedExistingProduct.mainCollection
      : mainCollection;
    const effectiveClothType = isExistingMode
      ? selectedExistingProduct.clothType || ""
      : requiresClothType(mainCollection)
        ? clothType.trim()
        : "";
    const effectiveCategory = isExistingMode
      ? selectedExistingProduct.category
      : requiresClothType(mainCollection)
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
      registerCategoryInMap(effectiveMainCollection, effectiveCategory);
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
    setUploadMode("existing");
    setTargetProductId(product.productId || product.id);
    setFeedback(null);
    uploadCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openEditModal = (item) => {
    const col = item.mainCollection || MAIN_COLLECTION_KEYS.THAMBULAM;
    setEditTarget(item);
    setEditCollection(col);
    setEditCategory(item.category || "");
    setEditClothType(
      item.clothType || (requiresClothType(col) ? item.category || "" : "")
    );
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

    const isClothCollection = requiresClothType(editCollection);
    const cleanName = editName.trim();
    const cleanClothType = editClothType.trim();
    const cleanCategory = isClothCollection ? cleanClothType : editCategory.trim();
    const cleanPrice = editPrice.trim();
    const cleanTag = editTag.trim();
    const cleanDescription = editDescription.trim();

    const errors = {};
    if (!editCollection) errors.mainCollection = "Main collection is required.";
    if (!cleanName) errors.name = "Product / Design name is required.";
    if (isClothCollection) {
      if (!cleanClothType) {
        errors.clothType = `Cloth type is required for ${editCollection}.`;
      }
    } else if (!cleanCategory || cleanCategory.toLowerCase() === "all") {
      errors.category = "Subcategory is required.";
    }
    if (!cleanPrice) errors.price = "Price is required.";
    if (!cleanTag) errors.tag = "Badge tag is required.";
    if (!cleanDescription) errors.description = "Description is required.";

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
            mainCollection: editCollection,
            category: cleanCategory,
            clothType: requiresClothType(editCollection) ? cleanClothType : "",
            name: cleanName,
            price: cleanPrice,
            tag: cleanTag,
            description: cleanDescription,
            featured: editFeatured,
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

      registerCategoryInMap(editCollection, cleanCategory);
      await refreshGalleryFromServer();
      setEditTarget(null);
      setFeedback({
        type: "success",
        text: `"${cleanName}" updated across all ${photosPayload.length} ${photosPayload.length === 1 ? "photo" : "photos"}.`,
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

      setCloudItems((prev) =>
        prev.filter(
          (item) =>
            (item.productId || item.id) !==
            (deleteTarget.productId || deleteTarget.id)
        )
      );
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

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto py-8 sm:py-14">
        <div className="bg-ivory rounded-3xl border border-gold-300/70 shadow-[0_20px_50px_rgba(77,13,25,0.08)] p-7 sm:p-9">
          <div className="text-center mb-7">
            <div className="w-13 h-13 mx-auto rounded-full bg-blush-50 border border-gold-300/80 flex items-center justify-center text-maroon-800 mb-4">
              <Lock className="w-5 h-5 text-gold-700" aria-hidden="true" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-700">
              Protected Portal
            </span>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-maroon-950">
              Admin Sign In
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Log in to manage Thambulam, Antique Jewellery, Sarees &amp; Kurta
              Sets products in your cloud gallery.
            </p>
          </div>

          {!initialAuthConfigured && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-2xl bg-gold-50 border border-gold-300 text-xs text-maroon-900 leading-relaxed"
            >
              <strong>Server Setup Required:</strong> Configure{" "}
              <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD_HASH</code> (or{" "}
              <code>ADMIN_PASSWORD</code>), and <code>AUTH_SECRET</code> in your
              environment variables before signing in.
            </div>
          )}

          {loginError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-2xl bg-blush-50 border border-maroon-700/30 text-sm text-maroon-900"
            >
              <AlertCircle
                className="w-4 h-4 text-maroon-800 shrink-0 mt-0.5"
                aria-hidden="true"
              />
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
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-cream/60 border border-sand-border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-maroon-900 p-1 cursor-pointer"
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

  return (
    <div className="space-y-8">
      {/* Admin Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-cream/90 border border-sand-border rounded-3xl p-5 sm:p-6">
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
            Upload multiple angle photos under one product or append photos to
            existing products anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/thambulam"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/50 text-maroon-900 text-xs font-semibold transition-colors"
          >
            <span>Thambulam</span>
            <ExternalLink className="w-3 h-3 text-gold-700" aria-hidden="true" />
          </Link>
          <Link
            href="/jewellery"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/50 text-maroon-900 text-xs font-semibold transition-colors"
          >
            <span>Jewellery</span>
            <ExternalLink className="w-3 h-3 text-gold-700" aria-hidden="true" />
          </Link>
          <Link
            href="/sarees"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/50 text-maroon-900 text-xs font-semibold transition-colors"
          >
            <span>Sarees</span>
            <ExternalLink className="w-3 h-3 text-gold-700" aria-hidden="true" />
          </Link>
          <Link
            href="/kurta-sets"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-gold-50 border border-gold-500/50 text-maroon-900 text-xs font-semibold transition-colors"
          >
            <span>Kurta Sets</span>
            <ExternalLink className="w-3 h-3 text-gold-700" aria-hidden="true" />
          </Link>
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

      {/* Upload Section */}
      <div
        ref={uploadCardRef}
        className="bg-ivory border border-sand-border rounded-3xl p-4 sm:p-8 shadow-[0_8px_30px_rgba(77,13,25,0.04)]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-maroon-950">
              {uploadMode === "existing"
                ? "Add Photos to Existing Product"
                : "Create Product & Upload Photos"}
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              {uploadMode === "existing"
                ? "Select an existing product and upload additional angle photos to it without creating a duplicate card."
                : "Upload one or multiple angle photos together under one product name and collection."}
            </p>
          </div>

          {/* Mode Toggle: Create New vs Add to Existing */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-cream border border-sand-border self-start md:self-auto">
            <button
              type="button"
              disabled={uploading}
              onClick={() => {
                setUploadMode("new");
                setFieldErrors({});
                batchProductIdRef.current = null;
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                uploadMode === "new"
                  ? "bg-maroon-800 text-ivory shadow-xs"
                  : "text-maroon-900 hover:bg-ivory/70"
              }`}
            >
              New Product
            </button>
            <button
              type="button"
              disabled={uploading || cloudItems.length === 0}
              onClick={() => {
                setUploadMode("existing");
                setFieldErrors({});
              }}
              title={
                cloudItems.length === 0
                  ? "Upload a product first before adding extra photos"
                  : undefined
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                uploadMode === "existing"
                  ? "bg-maroon-800 text-ivory shadow-xs"
                  : "text-maroon-900 hover:bg-ivory/70"
              }`}
            >
              Add to Existing ({cloudItems.length})
            </button>
          </div>
        </div>

        <form
          onSubmit={handleUpload}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-7"
        >
          {/* Left: Multi-Photo Picker & Angle Previews */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                Product Photos (1 or Multiple Angles) *
              </label>
              {uploadQueue.length > 0 && (
                <span className="text-[11px] font-medium text-gold-700">
                  {uploadQueue.length}{" "}
                  {uploadQueue.length === 1 ? "photo" : "photos"}
                </span>
              )}
            </div>

            {uploadQueue.length === 0 ? (
              <div
                onClick={() => {
                  appendNextSelectRef.current = false;
                  fileInputRef.current?.click();
                }}
                className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed bg-cream/60 hover:bg-cream transition-colors overflow-hidden flex flex-col items-center justify-center cursor-pointer group ${
                  fieldErrors.photos
                    ? "border-maroon-800 bg-blush-50/40"
                    : "border-gold-300 hover:border-gold-500"
                }`}
              >
                <div className="p-6 text-center space-y-2.5">
                  <div className="w-12 h-12 mx-auto rounded-full bg-ivory border border-gold-300/70 flex items-center justify-center text-gold-700 shadow-xs">
                    <ImagePlus className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-maroon-900">
                    Click to select 1 or multiple photos
                  </p>
                  <p className="text-xs text-ink-muted">
                    All selected photos belong to this product • JPG, PNG, WebP (Max 4 MB)
                  </p>
                </div>
              </div>
            ) : uploadQueue.length === 1 ? (
              <div className="space-y-2.5">
                <div
                  onClick={() => {
                    if (uploading) return;
                    appendNextSelectRef.current = false;
                    fileInputRef.current?.click();
                  }}
                  className="relative aspect-[4/3] rounded-2xl border-2 border-dashed border-gold-300 hover:border-gold-500 bg-cream/60 overflow-hidden cursor-pointer group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={uploadQueue[0].previewUrl}
                    alt="Selected product preview"
                    className="w-full h-full object-cover"
                  />
                  {uploadMode === "new" && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-gold-500 text-maroon-950 text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                      Cover Photo
                    </span>
                  )}
                  {!uploading && (
                    <div className="absolute inset-0 bg-maroon-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-4 py-2 rounded-full bg-ivory text-maroon-900 text-xs font-semibold shadow-md">
                        Change Photo(s)
                      </span>
                    </div>
                  )}
                  {uploadQueue[0].status === "uploading" && (
                    <div className="absolute inset-x-0 bottom-0 h-1.5 bg-cream-dark">
                      <div
                        className="h-full bg-gradient-to-r from-gold-500 to-maroon-800 transition-all duration-200"
                        style={{ width: `${uploadQueue[0].progress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="truncate">
                    <strong className="text-maroon-900">
                      {uploadQueue[0].file.name}
                    </strong>{" "}
                    ({(uploadQueue[0].file.size / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                  {!uploading && (
                    <button
                      type="button"
                      onClick={() => {
                        appendNextSelectRef.current = true;
                        fileInputRef.current?.click();
                      }}
                      className="shrink-0 font-semibold text-maroon-800 hover:text-maroon-950 cursor-pointer"
                    >
                      + Add More Angles
                    </button>
                  )}
                </div>
                {uploadQueue[0].error && (
                  <p className="text-xs text-maroon-800 font-medium">
                    {uploadQueue[0].error}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 max-h-[400px] overflow-y-auto pr-0.5">
                  {uploadQueue.map((entry, idx) => (
                    <div
                      key={entry.localId}
                      className={`rounded-2xl border bg-cream/50 overflow-hidden flex flex-col ${
                        entry.status === "error"
                          ? "border-maroon-700/60"
                          : entry.status === "success"
                            ? "border-emerald-400"
                            : "border-sand-border"
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-cream overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.previewUrl}
                          alt={`Selected angle ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {/* Status / Cover badge */}
                        {entry.status === "success" ? (
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold shadow-xs">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            Uploaded
                          </span>
                        ) : entry.status === "uploading" ? (
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-maroon-900/90 text-ivory text-[10px] font-semibold shadow-xs">
                            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            {entry.progress}%
                          </span>
                        ) : entry.status === "error" ? (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-maroon-800 text-ivory text-[10px] font-semibold shadow-xs">
                            Failed
                          </span>
                        ) : uploadMode === "new" && idx === 0 ? (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gold-500 text-maroon-950 text-[10px] font-semibold shadow-xs">
                            Cover
                          </span>
                        ) : (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-ivory/90 text-maroon-900 text-[10px] font-semibold shadow-xs">
                            Angle {idx + 1}
                          </span>
                        )}

                        {!uploading && entry.status !== "success" && (
                          <button
                            type="button"
                            onClick={() => removeQueueItem(entry.localId)}
                            aria-label={`Remove ${entry.file.name}`}
                            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-ivory/90 hover:bg-ivory text-maroon-900 flex items-center justify-center shadow-xs cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}

                        {!uploading &&
                          uploadMode === "new" &&
                          idx > 0 &&
                          entry.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => makeQueueItemCover(entry.localId)}
                              className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-maroon-950/80 hover:bg-maroon-900 text-ivory text-[10px] font-medium cursor-pointer"
                            >
                              Set Cover
                            </button>
                          )}

                        {entry.status === "uploading" && (
                          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-cream-dark">
                            <div
                              className="h-full bg-gradient-to-r from-gold-500 to-maroon-800 transition-all duration-150"
                              style={{ width: `${entry.progress}%` }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="px-2 py-1.5 bg-ivory">
                        <p className="text-[11px] text-ink-muted truncate">
                          {entry.file.name}
                        </p>
                        {entry.error && (
                          <p className="text-[10px] text-maroon-800 leading-tight mt-0.5">
                            {entry.error}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {!uploading && (
                  <button
                    type="button"
                    onClick={() => {
                      appendNextSelectRef.current = true;
                      fileInputRef.current?.click();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-dashed border-gold-400 hover:border-gold-600 bg-cream/50 hover:bg-cream text-xs font-semibold text-maroon-900 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                    <span>Add More Angle Photos</span>
                  </button>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                handleFilesSelection(e.target.files, {
                  append: appendNextSelectRef.current,
                })
              }
              className="sr-only"
              aria-label="Choose one or more image files for this product"
            />
            {fieldErrors.photos && (
              <p role="alert" className="text-xs font-medium text-maroon-800">
                {fieldErrors.photos}
              </p>
            )}
          </div>

          {/* Right: Either New Product Metadata OR Existing Product Picker */}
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
                  <select
                    id="existing-product-select"
                    disabled={uploading || cloudItems.length === 0}
                    value={targetProductId}
                    onChange={(e) => {
                      setTargetProductId(e.target.value);
                      clearFieldError("existingProduct");
                    }}
                    aria-invalid={fieldErrors.existingProduct ? "true" : undefined}
                    className={`w-full px-4 py-3 rounded-xl bg-cream/70 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                      fieldErrors.existingProduct
                        ? "border-maroon-800 ring-2 ring-maroon-800/15"
                        : "border-sand-border"
                    }`}
                  >
                    <option value="">Choose an existing product manually...</option>
                    {cloudItems.map((item) => {
                      const pid = item.productId || item.id;
                      const count = item.images?.length || 1;
                      return (
                        <option key={pid} value={pid}>
                          {item.name} — {item.mainCollection} ({item.category} ·{" "}
                          {count} {count === 1 ? "photo" : "photos"})
                        </option>
                      );
                    })}
                  </select>
                  {fieldErrors.existingProduct && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-maroon-800">
                      {fieldErrors.existingProduct}
                    </p>
                  )}
                </div>

                {selectedExistingProduct && (
                  <div className="p-4 rounded-2xl bg-cream/70 border border-sand-border flex items-start gap-4">
                    <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-ivory border border-sand-border shrink-0">
                      <GalleryImage
                        src={
                          selectedExistingProduct.imageUrl ||
                          selectedExistingProduct.image
                        }
                        alt={selectedExistingProduct.name}
                        title={selectedExistingProduct.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-ivory border border-sand-border text-maroon-900">
                          {selectedExistingProduct.mainCollection}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                          {selectedExistingProduct.category}
                        </span>
                      </div>
                      <p className="font-serif text-lg font-semibold text-maroon-950 truncate">
                        {selectedExistingProduct.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Currently has{" "}
                        <strong className="text-maroon-900">
                          {selectedExistingProduct.images?.length || 1}
                        </strong>{" "}
                        {(selectedExistingProduct.images?.length || 1) === 1
                          ? "photo"
                          : "photos"}
                        . New photos uploaded here will be grouped inside this
                        product.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Main Collection Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-maroon-900">
                      Main Collection *
                    </label>
                    <span className="text-[11px] text-ink-muted">
                      Choose collection manually
                    </span>
                  </div>
                  <div
                    className={`grid grid-cols-2 sm:grid-cols-4 gap-2 ${
                      fieldErrors.mainCollection ? "p-1.5 rounded-2xl border border-maroon-800 bg-blush-50/30" : ""
                    }`}
                    role="radiogroup"
                    aria-label="Select main collection"
                  >
                    {COLLECTION_TABS.map((col) => {
                      const isActive = mainCollection === col.key;
                      return (
                        <button
                          key={col.key}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          disabled={uploading}
                          onClick={() => handleMainCollectionSwitch(col.key)}
                          className={`px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                            isActive
                              ? "bg-maroon-800 text-ivory border-maroon-800 shadow-xs"
                              : "bg-cream/60 text-maroon-900 border-sand-border hover:border-gold-500"
                          }`}
                        >
                          {col.label}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.mainCollection && (
                    <p role="alert" className="text-xs font-medium text-maroon-800">
                      {fieldErrors.mainCollection}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY
                          ? "e.g., Antique Lakshmi Kasu Haram"
                          : mainCollection === MAIN_COLLECTION_KEYS.SAREES
                            ? "e.g., Royal Mysore Silk Bridal Saree"
                            : mainCollection === MAIN_COLLECTION_KEYS.KURTA_SETS
                              ? "e.g., Pure Cotton Festive Kurta Set"
                              : "e.g., Wedding Thambulam Design 1"
                      }
                      className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                        fieldErrors.name
                          ? "border-maroon-800 ring-2 ring-maroon-800/15"
                          : "border-sand-border"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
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
                      placeholder={
                        mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY
                          ? "e.g., ₹4,850"
                          : mainCollection === MAIN_COLLECTION_KEYS.SAREES
                            ? "e.g., ₹6,500"
                            : mainCollection === MAIN_COLLECTION_KEYS.KURTA_SETS
                              ? "e.g., ₹2,450"
                              : "e.g., ₹1,350 / set"
                      }
                      className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                        fieldErrors.price
                          ? "border-maroon-800 ring-2 ring-maroon-800/15"
                          : "border-sand-border"
                      }`}
                    />
                    {fieldErrors.price && (
                      <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                        {fieldErrors.price}
                      </p>
                    )}
                  </div>
                </div>

                {/* Cloth Type for Sarees & Kurta Sets; Subcategory for Thambulam & Antique Jewellery */}
                {requiresClothType(mainCollection) ? (
                  <div key="cloth-type-field" className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="design-cloth-type"
                        className="block text-xs font-semibold uppercase tracking-wider text-maroon-900"
                      >
                        Cloth Type *
                      </label>
                      <span className="text-[11px] text-ink-muted">
                        Choose cloth / fabric type manually
                      </span>
                    </div>

                    <TomSelectField
                      id="design-cloth-type"
                      options={activeClothTypes}
                      value={clothType}
                      onChange={(nextCloth) => {
                        setClothType(nextCloth);
                        clearFieldError("clothType");
                      }}
                      placeholder="Choose cloth type (e.g., Pure Cotton, Mysore Silk)..."
                      allowCreate
                      createLabel="cloth type"
                      disabled={uploading}
                      hasError={Boolean(fieldErrors.clothType)}
                      ariaLabel="Select or enter cloth type"
                    />
                    {fieldErrors.clothType && (
                      <p role="alert" className="text-xs font-medium text-maroon-800">
                        {fieldErrors.clothType}
                      </p>
                    )}
                  </div>
                ) : (
                  <div key="subcategory-field" className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="design-category"
                        className="block text-xs font-semibold uppercase tracking-wider text-maroon-900"
                      >
                        Subcategory *
                      </label>
                      <span className="text-[11px] text-ink-muted">
                        {mainCollection
                          ? "Choose manually or type a new subcategory"
                          : "Select a Main Collection first"}
                      </span>
                    </div>

                    <TomSelectField
                      id="design-category"
                      options={activeSubcategories}
                      value={selectedCategory}
                      onChange={(nextCat) => {
                        setSelectedCategory(nextCat);
                        clearFieldError("category");
                      }}
                      placeholder={
                        mainCollection
                          ? "Choose subcategory manually..."
                          : "Select a Main Collection first..."
                      }
                      allowCreate={Boolean(mainCollection)}
                      disabled={uploading || !mainCollection}
                      hasError={Boolean(fieldErrors.category)}
                      ariaLabel="Select or create subcategory"
                    />
                    {fieldErrors.category && (
                      <p role="alert" className="text-xs font-medium text-maroon-800">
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
                      Badge Tag *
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
                      <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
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
                    Description *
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
                    placeholder={
                      mainCollection === MAIN_COLLECTION_KEYS.JEWELLERY
                        ? "Describe finish, Kemp stones, Lakshmi/temple motifs, or matching set pieces..."
                        : mainCollection === MAIN_COLLECTION_KEYS.SAREES
                          ? "Describe silk or cotton weave, zari border, pallu work, blouse piece, and drape..."
                          : mainCollection === MAIN_COLLECTION_KEYS.KURTA_SETS
                            ? "Describe cloth fabric, embroidery, dupatta style, sizes, and festive details..."
                            : "Describe flowers, tray finish, Mysore Silk details, or Bagina/return gift items..."
                    }
                    className={`w-full px-4 py-2.5 rounded-xl bg-cream/60 border text-sm text-ink focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 ${
                      fieldErrors.description
                        ? "border-maroon-800 ring-2 ring-maroon-800/15"
                        : "border-sand-border"
                    }`}
                  />
                  {fieldErrors.description && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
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
                                (uploadSummary.current / uploadSummary.total) * 100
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
              Uploaded Cloud Products ({filteredCloudItems.length})
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Each card represents one grouped product. Add extra angle photos,
              edit details, or delete products anytime.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-cream border border-sand-border self-start sm:self-auto max-w-full">
            {["All", ...VALID_MAIN_COLLECTIONS].map(
              (colKey) => {
                const isSelected = cloudFilter === colKey;
                return (
                  <button
                    key={colKey}
                    type="button"
                    onClick={() => setCloudFilter(colKey)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-maroon-800 text-ivory"
                        : "text-ink-muted hover:text-maroon-900"
                    }`}
                  >
                    {colKey}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {filteredCloudItems.length === 0 ? (
          <div className="py-12 px-6 text-center rounded-3xl bg-cream/60 border border-sand-border">
            <p className="font-serif text-xl font-semibold text-maroon-900">
              No Uploaded Products{" "}
              {cloudFilter !== "All" ? `in ${cloudFilter}` : "Yet"}
            </p>
            <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
              Use the form above to upload one or multiple photos under a
              Thambulam, Antique Jewellery, Sarees, or Kurta Sets product.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCloudItems.map((item) => {
              const photoCount = item.images?.length || 1;
              return (
                <div
                  key={item.productId || item.id}
                  className="flex flex-col bg-ivory rounded-2xl border border-sand-border overflow-hidden shadow-xs"
                >
                  <div className="relative aspect-[4/3] bg-cream overflow-hidden">
                    <GalleryImage
                      src={item.imageUrl || item.image}
                      alt={item.alt || item.name}
                      title={item.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                      {item.tag && (
                        <span className="px-2.5 py-1 rounded-full bg-ivory/95 border border-gold-300/70 text-[10px] font-semibold uppercase tracking-wider text-maroon-900">
                          {item.tag}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 ml-auto">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-maroon-950/80 text-ivory text-[10px] font-semibold">
                          <Images className="w-3 h-3 text-gold-300" aria-hidden="true" />
                          {photoCount} {photoCount === 1 ? "Photo" : "Photos"}
                        </span>
                        {item.featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gold-500 text-maroon-950 text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                            <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cream border border-sand-border text-maroon-900">
                            {item.mainCollection}
                          </span>
                          {item.clothType && item.clothType !== item.category && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold-50 border border-gold-300/70 text-maroon-900">
                              {item.clothType}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-maroon-900">
                          {item.price || "Price on Request"}
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                        {item.category}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-semibold text-maroon-950">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="mt-1.5 text-xs text-ink-muted line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => startAddPhotosToProduct(item)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-sand-border bg-cream hover:bg-gold-50 text-maroon-900 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                        <span>Photos</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-gold-500/60 bg-cream hover:bg-gold-50 text-maroon-900 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl border border-maroon-700/30 bg-blush-50 hover:bg-maroon-800 text-maroon-900 hover:text-ivory text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
                  Update Product
                </span>
                <h3
                  id="edit-modal-title"
                  className="font-serif text-2xl font-semibold text-maroon-950"
                >
                  Edit Product &amp; Photos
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
                <div className="grid grid-cols-2 gap-2">
                  {COLLECTION_TABS.map((col) => {
                    const isActive = editCollection === col.key;
                    return (
                      <button
                        key={col.key}
                        type="button"
                        disabled={savingEdit}
                        onClick={() => {
                          setEditCollection(col.key);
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
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                          isActive
                            ? "bg-maroon-800 text-ivory border-maroon-800"
                            : "bg-cream/60 text-maroon-900 border-sand-border hover:border-gold-500"
                        }`}
                      >
                        {col.label}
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

              {requiresClothType(editCollection) ? (
                <div key="edit-cloth-type-field">
                  <label
                    htmlFor="edit-cloth-type"
                    className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                  >
                    Cloth Type *
                  </label>
                  <TomSelectField
                    id="edit-cloth-type"
                    options={editClothTypes}
                    value={editClothType}
                    onChange={(val) => {
                      setEditClothType(val);
                      clearEditError("clothType");
                    }}
                    placeholder="Choose cloth type manually..."
                    allowCreate
                    createLabel="cloth type"
                    disabled={savingEdit}
                    hasError={Boolean(editErrors.clothType)}
                    ariaLabel="Edit cloth type"
                  />
                  {editErrors.clothType && (
                    <p role="alert" className="mt-1 text-xs font-medium text-maroon-800">
                      {editErrors.clothType}
                    </p>
                  )}
                </div>
              ) : (
                <div key="edit-subcategory-field">
                  <label
                    htmlFor="edit-category"
                    className="block text-xs font-semibold uppercase tracking-wider text-maroon-900 mb-1.5"
                  >
                    Subcategory *
                  </label>
                  <TomSelectField
                    id="edit-category"
                    options={editSubcategories}
                    value={editCategory}
                    onChange={(val) => {
                      setEditCategory(val);
                      clearEditError("category");
                    }}
                    placeholder="Choose subcategory manually..."
                    allowCreate
                    disabled={savingEdit}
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
                    Badge Tag *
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
                  Description *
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
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
