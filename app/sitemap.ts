import type { MetadataRoute } from "next";
import { listSitePages } from "@/lib/sitePages";

/** One sitemap for all hosts; every host's robots.txt points to it. */
export default function sitemap(): MetadataRoute.Sitemap {
  return listSitePages();
}
