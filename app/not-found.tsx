import type { Metadata } from "next";
import SiteLink from "./_site/SiteLink";
import SiteShell, { type NavItem } from "./_site/SiteShell";
import { AGENT_URL, POLARBEAR_URL, SITE_URL, TRADING_URL } from "@/lib/siteLinks";

export const metadata: Metadata = {
  title: "Page not found | AllPath",
  description: "There is no page at this address."
};

const NAV: readonly NavItem[] = [
  { label: "Projects", href: `${SITE_URL}/#products` },
  { label: "Contact", href: `${SITE_URL}/contact` }
];

const PLACES = [
  ["Trading Agent", `${TRADING_URL}/`],
  ["Personal Agent", `${AGENT_URL}/`],
  ["PolarBear", POLARBEAR_URL]
] as const;

export default function NotFound() {
  return (
    <SiteShell nav={NAV}>
      <section className="site-wrap pb-section pt-4 lg:pt-10">
        <h1 className="site-h1 max-w-[10em]">This path doesn&apos;t lead anywhere.</h1>
        <p className="site-lede mt-6">There is no page at this address. It may have moved, or the link has a typo.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-[26px] gap-y-2">
          <SiteLink className="site-btn" href={`${SITE_URL}/`}>
            Go to the home page
          </SiteLink>
          {PLACES.map(([label, href]) => (
            <SiteLink key={label} className="site-link" href={href}>
              {label}
            </SiteLink>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
