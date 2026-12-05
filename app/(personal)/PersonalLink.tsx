"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PERSONAL_SITE } from "@/lib/personalBlog";

type Props = {
  /** Canonical absolute URL, e.g. https://blog.all-path.com/<slug>. */
  href: string;
  /** The same page as a path on all-path.com, e.g. /blog/<slug>. */
  fallback: string;
  className?: string;
  children: ReactNode;
};

/**
 * Link inside the personal site (home page ↔ blog ↔ posts).
 *
 * The two sites live on different hosts, so their links are absolute: the
 * HTML always carries the canonical URL. When the page is being read anywhere
 * else — all-path.com/tian, all-path.com/blog, localhost — the link switches
 * to the equivalent path after load, so the pages stay fully browsable there
 * (and before the subdomains have DNS).
 */
export default function PersonalLink({ href, fallback, className, children }: Props) {
  const [target, setTarget] = useState(href);

  useEffect(() => {
    const onPersonalHost = (PERSONAL_SITE.hosts as readonly string[]).includes(window.location.hostname);
    setTarget(onPersonalHost ? href : fallback);
  }, [href, fallback]);

  return (
    <a className={className} href={target}>
      {children}
    </a>
  );
}
