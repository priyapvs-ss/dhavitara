import { revalidatePath, revalidateTag } from "next/cache";
import {
  CLOUDINARY_CACHE_TAG,
  CLOUDINARY_COLLECTION_CACHE_TAG,
} from "@/lib/cloudinary";

/**
 * Invalidates Next.js Data Cache and Router Cache across all public and admin views
 * whenever collections or products change.
 */
export function revalidateAllGalleryAndCollections(extraSlugs = []) {
  revalidateTag(CLOUDINARY_CACHE_TAG);
  revalidateTag(CLOUDINARY_COLLECTION_CACHE_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/thambulam");
  revalidatePath("/jewellery");
  revalidatePath("/sarees");
  revalidatePath("/kurta-sets");
  revalidatePath("/admin");

  for (const slug of extraSlugs) {
    if (slug) {
      revalidatePath(`/collections/${slug}`);
    }
  }
}
