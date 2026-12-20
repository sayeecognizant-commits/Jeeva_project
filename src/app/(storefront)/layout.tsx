import { getOptionalUser } from "@/lib/security/auth-guard";
import { getPublicSiteSettings } from "@/services/catalog.service";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, settings] = await Promise.all([
    getOptionalUser(),
    getPublicSiteSettings(),
  ]);

  const announcement =
    typeof settings.store?.announcement === "string"
      ? settings.store.announcement
      : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <AnnouncementBar text={announcement} />
      <Header userName={user?.fullName || user?.email || null} isAdmin={user?.isAdmin ?? false} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
