import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Host-based routing for the product microsites.
 *
 * `trading.all-path.com` and `agent.all-path.com` are served by this same
 * Next.js app (one Cloud Run service, one deploy) — requests arriving on
 * those hosts are rewritten onto their route trees. Static assets, Next
 * internals, and the API stay on their real paths so the subdomains can
 * still load images/JS.
 *
 * On the primary host nothing changes: `/trading` and `/agent` remain
 * reachable at https://all-path.com/trading and https://all-path.com/agent.
 *
 * The personal site works the same way: `tianzhang.all-path.com` → `/tian`
 * (home page) and `blog.all-path.com` → `/blog` (personal blog). Those two
 * hosts show clean URLs only (`cleanUrls`): `blog.all-path.com/blog/<slug>`
 * is redirected to `blog.all-path.com/<slug>`, so a post has one address per
 * host. Links between the two hosts are absolute (see `PersonalLink`).
 *
 * `www.all-path.com` is redirected to `all-path.com`, so each page has one
 * address. The API is left out: a POST from a page already open on www has to
 * keep working.
 */
const WWW_HOST = "www.all-path.com";
const PRIMARY_ORIGIN = "https://all-path.com";

type MicrositeTree = {
  hosts: ReadonlySet<string>;
  basePath: string;
  /** Redirect `<basePath>/x` on this host to `/x` instead of serving both. */
  cleanUrls?: boolean;
};

const MICROSITE_TREES: readonly MicrositeTree[] = [
  { hosts: new Set(["trading.all-path.com", "trading.localhost"]), basePath: "/trading" },
  { hosts: new Set(["agent.all-path.com", "agent.localhost"]), basePath: "/agent" },
  { hosts: new Set(["tianzhang.all-path.com", "tianzhang.localhost"]), basePath: "/tian", cleanUrls: true },
  { hosts: new Set(["blog.all-path.com", "blog.localhost"]), basePath: "/blog", cleanUrls: true }
];

/** True for `/blog` and `/blog/x`, false for `/blogging`. */
function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (host === WWW_HOST && !isUnder(req.nextUrl.pathname, "/api")) {
    const target = new URL(PRIMARY_ORIGIN);
    target.pathname = req.nextUrl.pathname;
    target.search = req.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }
  const tree = MICROSITE_TREES.find((entry) => entry.hosts.has(host));
  if (!tree) return NextResponse.next();

  const { pathname } = req.nextUrl;
  // Generated social cards keep their real path (their URL is built from the
  // route, and link-preview crawlers should not have to follow a redirect).
  const isSocialCard = pathname.includes("/opengraph-image");
  if (tree.cleanUrls && !isSocialCard && isUnder(pathname, tree.basePath)) {
    // Build the target from the Host header: behind a proxy (Cloud Run) or a
    // dev alias, `req.nextUrl` can carry the server's own host instead.
    const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || req.nextUrl.protocol.replace(":", "");
    const cleanPath = pathname.slice(tree.basePath.length) || "/";
    const clean = new URL(`${cleanPath}${req.nextUrl.search}`, `${proto}://${req.headers.get("host")}`);
    return NextResponse.redirect(clean, 308);
  }
  // Already the microsite tree, or an asset/API path — leave it alone.
  if (
    isUnder(pathname, tree.basePath) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    /\.[a-z0-9]+$/i.test(pathname) // favicon.ico, *.png, *.svg, ...
  ) {
    return NextResponse.next();
  }
  const url = req.nextUrl.clone();
  url.pathname = pathname === "/" ? tree.basePath : `${tree.basePath}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"]
};
