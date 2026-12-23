"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { isProductionHost, localPath } from "@/lib/siteLinks";

/** Link to a page on one of the all-path.com hosts. The HTML carries the
    absolute address; anywhere else (localhost, a preview) it switches to the
    same page as a path after load. Other addresses pass through unchanged. */
export default function SiteLink({ href, children, ...rest }: ComponentProps<"a"> & { href: string }) {
  const [target, setTarget] = useState(href);

  useEffect(() => {
    setTarget(isProductionHost(window.location.hostname) ? href : (localPath(href) ?? href));
  }, [href]);

  return (
    <a {...rest} href={target}>
      {children}
    </a>
  );
}
