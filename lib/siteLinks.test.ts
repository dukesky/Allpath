import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "../middleware";
import { SHARE_IMAGE } from "./pageMetadata";
import { isProductionHost, localPath, SITE_URL } from "./siteLinks";
import { listSitePages } from "./sitePages";
import { SETS } from "./tradingScreens";

const root = path.resolve(__dirname, "..");

describe("localPath", () => {
  it("maps each host's address to the path that serves it", () => {
    expect(localPath("https://all-path.com/")).toBe("/");
    expect(localPath("https://all-path.com/#products")).toBe("/#products");
    expect(localPath("https://trading.all-path.com/#quick-start")).toBe("/trading#quick-start");
    expect(localPath("https://trading.all-path.com/blog/allpath-v2")).toBe("/trading/blog/allpath-v2");
    expect(localPath("https://blog.all-path.com/")).toBe("/blog");
  });

  it("leaves addresses of other sites alone", () => {
    for (const href of ["https://polarbear.all-path.com", "https://github.com/dukesky", "mailto:x@example.com", "#new"]) {
      expect(localPath(href)).toBeNull();
    }
  });

  it("agrees with the middleware", () => {
    for (const { url } of listSitePages()) {
      const { host, pathname } = new URL(url);
      const res = middleware(new NextRequest(url, { headers: { host } }));
      const served = res.headers.get("x-middleware-rewrite");
      expect(localPath(url)).toBe(served ? new URL(served).pathname : pathname);
    }
  });

  it("recognises the production hosts only", () => {
    expect(isProductionHost("trading.all-path.com")).toBe(true);
    expect(isProductionHost("all-path.com")).toBe(true);
    expect(isProductionHost("trading.localhost")).toBe(false);
    expect(isProductionHost("notall-path.com")).toBe(false);
  });
});

describe("sitemap", () => {
  const pages = listSitePages();

  it("lists each page once, on https", () => {
    expect(new Set(pages.map((page) => page.url)).size).toBe(pages.length);
    for (const { url } of pages) expect(url).toMatch(/^https:\/\/([a-z]+\.)?all-path\.com\//);
  });

  it("lists only pages that exist", () => {
    for (const { url } of pages) {
      const route = localPath(url)!;
      const files = [`app${route}/page.tsx`, `app/(personal)${route}/page.tsx`, `public${route}/index.html`];
      const isPost = route.startsWith("/blog/");
      expect(isPost || files.some((file) => existsSync(path.join(root, file))), url).toBe(true);
    }
  });
});

describe("files the pages point at", () => {
  it("has every Trading Agent screen, for every set", () => {
    for (const { tour, ...screens } of Object.values(SETS)) {
      for (const src of [tour.video, tour.poster, ...Object.values(screens).map((screen) => screen.src)]) {
        expect(existsSync(path.join(root, "public", src)), src).toBe(true);
      }
    }
  });

  it("has the share image at the size the tags promise", () => {
    const png = readFileSync(path.join(root, "public", SHARE_IMAGE.url.slice(SITE_URL.length)));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([SHARE_IMAGE.width, SHARE_IMAGE.height]);
  });
});
