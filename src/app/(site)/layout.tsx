import { siteFontClass } from "@/components/site/fonts";
import { ImageReveals } from "@/components/site/ImageReveals";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// Nothing here reads cookies or env vars, so the public pages stay static.
// `site` scopes the public theme (see globals.css) to the public pages.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`site ${siteFontClass} flex flex-1 flex-col`}>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <ImageReveals />
    </div>
  );
}
