import AdminDashboard from "@/components/AdminDashboard";
import { getAdminSession, getAuthConfigStatus } from "@/lib/auth";
import { getCloudinaryConfigStatus } from "@/lib/cloudinary";
import { getMergedGalleryData } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel",
  description:
    "Secure admin collection and gallery management for Dhavitara – Beauty of Tradition.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authStatus = getAuthConfigStatus();
  const session = await getAdminSession();
  const cloudStatus = getCloudinaryConfigStatus();

  let collections = [];
  let cloudItems = [];
  let archivedItems = [];
  let adminCategoriesByCollection = {};

  if (session) {
    const galleryData = await getMergedGalleryData({ bypassCache: true });
    collections = galleryData.collections;
    cloudItems = galleryData.dynamicItems;
    archivedItems = galleryData.archivedItems || [];
    adminCategoriesByCollection = galleryData.adminCategoriesByCollection || {};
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
          initialCollections={collections}
          initialCloudItems={cloudItems}
          initialArchivedItems={archivedItems}
          initialCategoriesByCollection={adminCategoriesByCollection}
        />
      </div>
    </section>
  );
}
