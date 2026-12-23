import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "../middleware";

/** Where the middleware sends a request: the rewritten path, or null when
    the request passes through untouched. */
function rewriteTarget(host: string, path: string): string | null {
  const req = new NextRequest(`https://${host}${path}`, { headers: { host } });
  const res = middleware(req);
  const target = res.headers.get("x-middleware-rewrite");
  return target ? new URL(target).pathname : null;
}

describe("trading microsite host rewrite", () => {
  it("serves the blog index at trading.all-path.com/blog", () => {
    expect(rewriteTarget("trading.all-path.com", "/blog")).toBe("/trading/blog");
  });

  it("serves a post at trading.all-path.com/blog/<slug>", () => {
    expect(rewriteTarget("trading.all-path.com", "/blog/semis-slide-what-the-stops-did")).toBe(
      "/trading/blog/semis-slide-what-the-stops-did"
    );
  });

  it("keeps the existing microsite pages working", () => {
    expect(rewriteTarget("trading.all-path.com", "/")).toBe("/trading");
    expect(rewriteTarget("trading.all-path.com", "/journal")).toBe("/trading/journal");
  });

  it("leaves in-tree links alone on the subdomain", () => {
    // The pages link to /trading/blog/... directly; that must not be
    // rewritten a second time into /trading/trading/blog/...
    expect(rewriteTarget("trading.all-path.com", "/trading/blog")).toBeNull();
    expect(rewriteTarget("trading.all-path.com", "/trading/blog/semis-slide-what-the-stops-did")).toBeNull();
  });

  it("leaves assets and the API alone on the subdomain", () => {
    expect(rewriteTarget("trading.all-path.com", "/allpath-mark.png")).toBeNull();
    expect(rewriteTarget("trading.all-path.com", "/api/trading-log")).toBeNull();
  });

  it("does not rewrite the primary host", () => {
    expect(rewriteTarget("all-path.com", "/trading/blog")).toBeNull();
    expect(rewriteTarget("all-path.com", "/blog")).toBeNull();
  });

  it("matches the local dev alias, ignoring the port", () => {
    const req = new NextRequest("http://trading.localhost:3000/blog", {
      headers: { host: "trading.localhost:3000" }
    });
    const target = middleware(req).headers.get("x-middleware-rewrite");
    expect(target && new URL(target).pathname).toBe("/trading/blog");
  });
});

/** Where the middleware redirects a request, as "host/path", or null. */
function redirectTarget(host: string, path: string): string | null {
  const req = new NextRequest(`https://${host}${path}`, { headers: { host } });
  const res = middleware(req);
  const location = res.headers.get("location");
  if (!location) return null;
  expect(res.status).toBe(308);
  const url = new URL(location);
  return `${url.host}${url.pathname}`;
}

describe("personal site host rewrites", () => {
  it("serves the home page at tianzhang.all-path.com", () => {
    expect(rewriteTarget("tianzhang.all-path.com", "/")).toBe("/tian");
    expect(rewriteTarget("tianzhang.localhost", "/")).toBe("/tian");
  });

  it("no longer treats tian.all-path.com as a site", () => {
    expect(rewriteTarget("tian.all-path.com", "/")).toBeNull();
    expect(redirectTarget("tian.all-path.com", "/tian")).toBeNull();
  });

  it("serves the blog index at / and posts at /<slug> on blog.all-path.com", () => {
    expect(rewriteTarget("blog.all-path.com", "/")).toBe("/blog");
    expect(rewriteTarget("blog.all-path.com", "/future-of-work-ai-flattens-companies")).toBe(
      "/blog/future-of-work-ai-flattens-companies"
    );
    expect(rewriteTarget("blog.localhost", "/")).toBe("/blog");
  });

  it("redirects the long form to the clean URL on each personal host", () => {
    expect(redirectTarget("blog.all-path.com", "/blog")).toBe("blog.all-path.com/");
    expect(redirectTarget("blog.all-path.com", "/blog/future-of-work-ai-flattens-companies")).toBe(
      "blog.all-path.com/future-of-work-ai-flattens-companies"
    );
    expect(redirectTarget("tianzhang.all-path.com", "/tian")).toBe("tianzhang.all-path.com/");
    // The clean URL itself is rewritten, not redirected again.
    expect(redirectTarget("blog.all-path.com", "/future-of-work-ai-flattens-companies")).toBeNull();
  });

  it("redirects to the host the reader used, not the server's own", () => {
    // Behind Cloud Run (or a dev alias) the request URL carries the internal
    // host; the public one is in the Host header.
    const req = new NextRequest("http://localhost:8080/blog/a-post?ref=x", {
      headers: { host: "blog.all-path.com", "x-forwarded-proto": "https" }
    });
    const res = middleware(req);
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://blog.all-path.com/a-post?ref=x");
  });

  it("serves a post's social card at its real path, without a redirect", () => {
    const card = "/blog/future-of-work-ai-flattens-companies/opengraph-image-abc123";
    expect(redirectTarget("blog.all-path.com", card)).toBeNull();
    expect(rewriteTarget("blog.all-path.com", card)).toBeNull();
  });

  it("matches whole path segments only", () => {
    // A post whose slug merely starts with "blog" is still a post.
    expect(rewriteTarget("blog.all-path.com", "/blogging-with-agents")).toBe("/blog/blogging-with-agents");
    expect(redirectTarget("blog.all-path.com", "/blogging-with-agents")).toBeNull();
  });

  it("leaves assets and the API alone", () => {
    expect(rewriteTarget("blog.all-path.com", "/allpath-mark.png")).toBeNull();
    expect(rewriteTarget("tianzhang.all-path.com", "/api/share/featured")).toBeNull();
  });

  it("keeps /tian and /blog working on the main host, untouched", () => {
    // Fallback addresses before DNS exists for the two subdomains.
    for (const host of ["all-path.com", "localhost"]) {
      for (const path of ["/tian", "/blog", "/blog/future-of-work-ai-flattens-companies"]) {
        expect(rewriteTarget(host, path)).toBeNull();
        expect(redirectTarget(host, path)).toBeNull();
      }
    }
  });

  it("keeps the trading blog and the personal blog apart", () => {
    expect(rewriteTarget("trading.all-path.com", "/blog")).toBe("/trading/blog");
    expect(redirectTarget("trading.all-path.com", "/trading/blog")).toBeNull();
  });
});

describe("www redirect", () => {
  const visit = (path: string) =>
    middleware(new NextRequest(`https://www.all-path.com${path}`, { headers: { host: "www.all-path.com" } }));

  it("sends every page to the same path and query on all-path.com", () => {
    for (const path of ["/", "/chat?share=abc", "/trading/blog/allpath-v2", "/sitemap.xml"]) {
      const res = visit(path);
      expect(res.status).toBe(308);
      expect(res.headers.get("location")).toBe(`https://all-path.com${path}`);
    }
  });

  it("cannot be turned into a redirect to another site", () => {
    const location = visit("//evil.example/x").headers.get("location");
    expect(new URL(location!).host).toBe("all-path.com");
  });

  it("leaves the API alone", () => {
    expect(visit("/api/session").headers.get("location")).toBeNull();
  });

  it("does not redirect the other hosts", () => {
    for (const host of ["all-path.com", "trading.all-path.com", "agent.all-path.com", "localhost"]) {
      expect(redirectTarget(host, "/")).toBeNull();
    }
  });
});

describe("robots.txt and sitemap.xml", () => {
  it("are served at their own path on every host", () => {
    for (const sub of ["", "trading.", "agent.", "tianzhang.", "blog."]) {
      for (const path of ["/robots.txt", "/sitemap.xml"]) {
        expect(rewriteTarget(`${sub}all-path.com`, path)).toBeNull();
        expect(redirectTarget(`${sub}all-path.com`, path)).toBeNull();
      }
    }
  });
});
