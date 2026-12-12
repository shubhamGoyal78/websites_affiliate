import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CookieConsent from "./CookieConsent";
import AnalyticsTag from "./AnalyticsTag";

export default function SiteShell({ categories = [], settings = {}, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader categories={categories} siteName={settings.site_name || "Pickwise"} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories} settings={settings} />
      <CookieConsent />
      <AnalyticsTag measurementId={settings.analytics_id} />
    </div>
  );
}