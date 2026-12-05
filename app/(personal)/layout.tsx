import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./PersonalChrome";

/** Shared frame for the personal site: the home page (`/tian`) and the blog
    (`/blog`). The `(personal)` folder is a route group, so it adds nothing to
    the URLs; it only gives the two trees one layout and one look. */
export default function PersonalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="personal flex min-h-screen flex-col bg-p-bg text-p-ink antialiased">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
