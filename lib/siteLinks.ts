/**
 * Addresses of the product pages, in one place.
 *
 * One app serves several hosts (see `middleware.ts`), so a link from one host
 * to another has to be absolute: on trading.all-path.com, "/" is the Trading
 * Agent, not the AllPath home page. `SiteLink` renders these addresses and
 * switches to `localPath()` when the page is read on another host (localhost,
 * a preview), so the site stays browsable there.
 */
export const SITE_URL = "https://all-path.com";
export const TRADING_URL = "https://trading.all-path.com";
export const AGENT_URL = "https://agent.all-path.com";
export const TIAN_URL = "https://tianzhang.all-path.com";
export const BLOG_URL = "https://blog.all-path.com";
/** A separate app, not served from this repo. */
export const POLARBEAR_URL = "https://polarbear.all-path.com";

export const CONTACT_EMAIL = "0tianzhang0@gmail.com";
export const GITHUB_URL = "https://github.com/dukesky";
export const TRADING_REPO = `${GITHUB_URL}/allpath-trading-agent`;
export const AGENT_REPO = `${GITHUB_URL}/allpath-agent`;
export const POLARBEAR_REPO = `${GITHUB_URL}/PolarBear`;
export const PAPER_URL = "https://arxiv.org/abs/2610.26662";

export const TRADING_DEMO_COMMAND = `uvx --from git+${TRADING_REPO} allpath-trade demo`;

/** Host → the route tree it shows, for every host this app serves. */
const TREES: Record<string, string> = {
  "all-path.com": "",
  "trading.all-path.com": "/trading",
  "agent.all-path.com": "/agent",
  "tianzhang.all-path.com": "/tian",
  "blog.all-path.com": "/blog"
};

/** The same page as a path on a host that shows the whole route tree, or null
    for an address this app does not serve. */
export function localPath(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const base = TREES[url.hostname];
  if (base === undefined) return null;
  const path = url.pathname === "/" ? base || "/" : `${base}${url.pathname}`;
  return `${path}${url.search}${url.hash}`;
}

/** True where the absolute addresses above should be used as they are. */
export function isProductionHost(hostname: string): boolean {
  return hostname === "all-path.com" || hostname.endsWith(".all-path.com");
}
