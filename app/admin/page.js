import AdminDashboard from "@/components/AdminDashboard";
import { getAdminSession, getAuthConfigStatus } from "@/lib/auth";
import { getCloudinaryConfigStatus } from "@/lib/cloudinary";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel",
  description:
    "Secure admin gallery management for Dhavitara – Beauty of Tradition (Thambulam, Antique Jewellery, Sarees & Kurta Sets).",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authStatus = getAuthConfigStatus();
  const session = await getAdminSession();
  const cloudStatus = getCloudinaryConfigStatus();

  let cloudItems = [];
  let categories = [];
  let categoriesByCollection = {};

  if (session) {
    const galleryData = await getMergedGalleryData({ bypassCache: true });
    cloudItems = galleryData.dynamicItems;
    categories = galleryData.categories;
    categoriesByCollection = galleryData.categoriesByCollection;
  }

  return (
    <section className="bg-transparent min-h-[75vh] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdminDashboard
          initialSession={
            session
              ? { authenticated: true, username: session.username }
              : { authenticated: false }
          }
          initialAuthConfigured={authStatus.configured}
          initialCloudStatus={
            session
              ? cloudStatus
              : { configured: cloudStatus.configured, missing: [] }
          }
          initialCloudItems={cloudItems}
          initialCategories={categories}
          initialCategoriesByCollection={categoriesByCollection}
        />
      </div>
    </section>
  );
}
