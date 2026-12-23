import type { Metadata } from "next";
import { SITE_URL } from "./siteLinks";

/** Share-preview image for every product page: a 1200x630 picture of the home
    page's hero. Take a new one after changing the hero. */
export const SHARE_IMAGE = {
  url: `${SITE_URL}/og-allpath.png`,
  width: 1200,
  height: 630,
  alt: "AI that does the work, then waits for your yes. A blue line runs to an amber dot, where a card asks: Buy $2,000 of NVDA? Approve or Reject."
};

/** Title, description, canonical address and share-preview tags for one page. */
export function pageMetadata({ title, description, url }: { title: string; description: string; url: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "AllPath", title, description, url, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url] }
  };
}
