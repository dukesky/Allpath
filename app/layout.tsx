import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import { pageMetadata } from "@/lib/pageMetadata";
import { SITE_URL } from "@/lib/siteLinks";

const home = pageMetadata({
  title: "AllPath: personal assistants that ask before they act",
  description:
    "A stock assistant and a personal agent you run on your own computer, and AI search for small online shops.",
  url: SITE_URL
});

/* Defaults for pages without their own. No canonical or share tags here: a
   page that forgot to set them would point at the home page. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: home.title,
  description: home.description
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <noscript>
          <style>{".js-only{display:none!important}"}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
