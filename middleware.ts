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
 * The personal site works the same way: `tian.all-path.com` → `/tian` (home
 * page) and `blog.all-path.com` → `/blog` (personal blog). Those two link to
 * each other with plain `/tian` and `/blog/...` paths, so each host also
 * serves the other's tree (`passThrough`) instead of nesting it — the same
 * links then work on either subdomain, on all-path.com and on localhost.
 */
type MicrositeTree = {
  hosts: ReadonlySet<string>;
  basePath: string;
  /** Other route trees this host serves at their real paths. */
  passThrough?: readonly string[];
};

const MICROSITE_TREES: readonly MicrositeTree[] = [
  { hosts: new Set(["trading.all-path.com", "trading.localhost"]), basePath: "/trading" },
  { hosts: new Set(["agent.all-path.com", "agent.localhost"]), basePath: "/agent" },
  { hosts: new Set(["tian.all-path.com", "tian.localhost"]), basePath: "/tian", passThrough: ["/blog"] },
  { hosts: new Set(["blog.all-path.com", "blog.localhost"]), basePath: "/blog", passThrough: ["/tian"] }
];

/** True for `/blog` and `/blog/x`, false for `/blogging`. */
function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const tree = MICROSITE_TREES.find((entry) => entry.hosts.has(host));
  if (!tree) return NextResponse.next();

  const { pathname } = req.nextUrl;
  // Already the microsite tree, or an asset/API path — leave it alone.
  if (
    isUnder(pathname, tree.basePath) ||
    tree.passThrough?.some((base) => isUnder(pathname, base)) ||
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
