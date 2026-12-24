import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "../PersonalChrome";

/** Frame for the blog index and the posts. The home page (`/tian`) draws its own. */
export default function PersonalBlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="personal flex min-h-screen flex-col bg-p-bg text-p-ink antialiased">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
