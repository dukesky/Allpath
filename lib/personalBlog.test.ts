import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { countWords, parseInline, parseMarkdown, plainText, slugifyHeading } from "./miniMarkdown";
import { buildFlowPaths, flowPoints, flowSvgPath, hashString, travellerAt } from "./pathField";
import {
  PERSONAL_BLOG_POSTS,
  PERSONAL_SITE,
  adjacentPosts,
  getPersonalBlogPost,
  listPersonalBlogPosts,
  postPath,
  postUrl,
  readingMinutes
} from "./personalBlog";
import { TRADING_BLOG_POSTS } from "./tradingBlog";

const postsDir = fileURLToPath(new URL("./personalBlog/posts/", import.meta.url));
const pagesDir = fileURLToPath(new URL("../app/(personal)/blog/", import.meta.url));

describe("personal blog registry", () => {
  it("has at least one post, each with a unique kebab-case slug and an ISO date", () => {
    expect(PERSONAL_BLOG_POSTS.length).toBeGreaterThan(0);
    const slugs = PERSONAL_BLOG_POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const post of PERSONAL_BLOG_POSTS) {
      expect(post.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.title.length).toBeGreaterThan(0);
      expect(post.summary.length).toBeGreaterThan(0);
      // Meta descriptions get cut at about 160 characters in search results.
      expect(post.summary.length, post.slug).toBeLessThanOrEqual(170);
    }
  });

  it("keeps each post in a file named after its slug", () => {
    for (const post of PERSONAL_BLOG_POSTS) {
      expect(existsSync(`${postsDir}${post.slug}.ts`), post.slug).toBe(true);
    }
  });

  it("has the index page and the post page that render the registry", () => {
    expect(existsSync(`${pagesDir}page.tsx`)).toBe(true);
    expect(existsSync(`${pagesDir}[slug]/page.tsx`)).toBe(true);
  });

  it("gives every post a real body: no title line, no raw HTML, no empty blocks", () => {
    for (const post of PERSONAL_BLOG_POSTS) {
      const blocks = parseMarkdown(post.body);
      expect(blocks.length, post.slug).toBeGreaterThan(3);
      expect(post.body.trimStart().startsWith("# "), post.slug).toBe(false);
      expect(post.body, post.slug).not.toMatch(/<\/?[a-z][^>]*>/i);
      for (const block of blocks) {
        if (block.type === "p" || block.type === "quote") expect(block.lines.length).toBeGreaterThan(0);
        if (block.type === "ul" || block.type === "ol") expect(block.items.every(Boolean)).toBe(true);
        if (block.type === "h2" || block.type === "h3") expect(block.text.length).toBeGreaterThan(0);
      }
      expect(readingMinutes(post), post.slug).toBeGreaterThanOrEqual(1);
    }
  });

  it("links migrated posts back to an https original", () => {
    for (const post of PERSONAL_BLOG_POSTS) {
      if (!post.originallyPublished) continue;
      expect(post.originallyPublished.url).toMatch(/^https:\/\//);
      expect(post.originallyPublished.venue.length).toBeGreaterThan(0);
    }
  });

  it("stays separate from the trading product blog", () => {
    const trading = new Set(TRADING_BLOG_POSTS.map((p) => p.slug));
    for (const post of PERSONAL_BLOG_POSTS) expect(trading.has(post.slug), post.slug).toBe(false);
  });

  it("lists posts newest first without mutating the registry", () => {
    const listed = listPersonalBlogPosts();
    for (let i = 1; i < listed.length; i += 1) {
      expect(listed[i - 1].date >= listed[i].date).toBe(true);
    }
    expect(listed).not.toBe(PERSONAL_BLOG_POSTS);
  });

  it("looks a post up by slug", () => {
    expect(getPersonalBlogPost("future-of-work-ai-flattens-companies")?.date).toBe("2026-04-06");
    expect(getPersonalBlogPost("no-such-post")).toBeUndefined();
  });

  it("finds the neighbours of a post, and none for an unknown slug", () => {
    const listed = listPersonalBlogPosts();
    listed.forEach((post, i) => {
      const { newer, older } = adjacentPosts(post.slug);
      expect(newer?.slug).toBe(listed[i - 1]?.slug);
      expect(older?.slug).toBe(listed[i + 1]?.slug);
    });
    expect(adjacentPosts("no-such-post")).toEqual({});
  });

  it("builds in-site paths and canonical URLs", () => {
    expect(postPath("a-post")).toBe("/blog/a-post");
    expect(postUrl("a-post")).toBe("https://blog.all-path.com/a-post");
    expect(PERSONAL_SITE.homeUrl).toBe("https://tianzhang.all-path.com");
    expect(PERSONAL_SITE.blogUrl).toBe("https://blog.all-path.com");
    expect(PERSONAL_SITE.homePath).toBe("/tian");
    expect(PERSONAL_SITE.blogPath).toBe("/blog");
  });
});

describe("first post", () => {
  it("is the only post for now", () => {
    expect(PERSONAL_BLOG_POSTS.map((p) => p.slug)).toEqual(["future-of-work-ai-flattens-companies"]);
  });

  const post = getPersonalBlogPost("future-of-work-ai-flattens-companies")!;

  it("keeps the published title and credits Medium", () => {
    expect(post.title).toBe("Future of Work: AI Will Flatten Companies and Expand Individual Scope");
    expect(post.originallyPublished?.venue).toBe("Medium");
    expect(post.originallyPublished?.url).toContain("medium.com/@0tianzhang0/");
  });

  it("keeps every section of the original", () => {
    const headings = parseMarkdown(post.body)
      .filter((b) => b.type === "h2")
      .map((b) => (b.type === "h2" ? b.text : ""));
    expect(headings).toEqual([
      "A normal workday in the near future",
      "The company gets flatter",
      'The IC becomes a manager, even without becoming "a manager"',
      "What about managers?",
      "AI agents will also become part of the reporting chain",
      "Why companies will want this",
      "But this is not automatically a better world",
      "What will humans still do?",
      "What should we do now?",
      "My bet"
    ]);
  });

  it("has the workday example fixed and the repeated closing line only once", () => {
    const text = plainText(post.body);
    expect(text).not.toMatch(/\b(He|he|his)\b/);
    expect(text).not.toContain("driver of the spike");
    expect(text).toContain("driver of the drop");
    expect(text.split("design the work, direct the agents, and make sense of the results").length - 1).toBe(1);
  });

  it("reads in about eight minutes", () => {
    expect(countWords(post.body)).toBeGreaterThan(1800);
    expect(readingMinutes(post)).toBe(8);
  });
});

describe("mini markdown", () => {
  it("splits headings, paragraphs, lists, quotes, code and dividers", () => {
    const blocks = parseMarkdown(
      ["Intro line.", "", "## A heading", "", "- one", "- two", "", "1. first", "2. second", "", "> quoted", "", "---", "", "```", "x = 1", "```", "### Sub"].join("\n")
    );
    expect(blocks.map((b) => b.type)).toEqual(["p", "h2", "ul", "ol", "quote", "hr", "code", "h3"]);
    expect(blocks[2]).toEqual({ type: "ul", items: ["one", "two"] });
    expect(blocks[3]).toEqual({ type: "ol", items: ["first", "second"] });
    expect(blocks[6]).toEqual({ type: "code", text: "x = 1" });
  });

  it("keeps single newlines inside a paragraph as separate lines", () => {
    const [block] = parseMarkdown("Fewer human layers.\nFaster information flow.\nBigger scope per person.");
    expect(block).toEqual({
      type: "p",
      lines: ["Fewer human layers.", "Faster information flow.", "Bigger scope per person."]
    });
  });

  it("treats a numbered heading as a heading, not a list", () => {
    const [block] = parseMarkdown("### 1. Less communication drag");
    expect(block).toMatchObject({ type: "h3", text: "1. Less communication drag", id: "1-less-communication-drag" });
  });

  it("gives repeated headings distinct ids", () => {
    const ids = parseMarkdown("## Notes\n\n## Notes").map((b) => (b.type === "h2" ? b.id : ""));
    expect(ids).toEqual(["notes", "notes-2"]);
    expect(slugifyHeading('The IC becomes "a manager"')).toBe("the-ic-becomes-a-manager");
    expect(slugifyHeading("???")).toBe("section");
  });

  it("parses bold, italic, code and links inline", () => {
    expect(parseInline("A **bold** and *soft* `x` [link](https://all-path.com) end.")).toEqual([
      { type: "text", text: "A " },
      { type: "strong", text: "bold" },
      { type: "text", text: " and " },
      { type: "em", text: "soft" },
      { type: "text", text: " " },
      { type: "code", text: "x" },
      { type: "text", text: " " },
      { type: "link", text: "link", href: "https://all-path.com" },
      { type: "text", text: " end." }
    ]);
  });

  it("only links to web addresses and in-site paths", () => {
    expect(parseInline("[x](javascript:alert(1))")[0].type).toBe("text");
    expect(parseInline("[x](//evil.example)")[0].type).toBe("text");
    expect(parseInline("[home](/tian)")).toEqual([{ type: "link", text: "home", href: "/tian" }]);
  });

  it("leaves plain prose, dashes and asterisks in math alone", () => {
    expect(parseInline("a system — where 2 * 3 = 6")).toEqual([{ type: "text", text: "a system — where 2 * 3 = 6" }]);
  });

  it("counts the words a reader reads, not the markup", () => {
    expect(countWords("## Two words\n\nA [linked phrase](https://example.com/very/long/path) and **bold**.")).toBe(7);
    expect(countWords("")).toBe(0);
  });
});

describe("path field", () => {
  it("is deterministic for a seed and differs between seeds", () => {
    expect(buildFlowPaths(12, 7)).toEqual(buildFlowPaths(12, 7));
    expect(buildFlowPaths(12, 7)).not.toEqual(buildFlowPaths(12, 8));
    expect(hashString("a-post")).toBe(hashString("a-post"));
    expect(hashString("a-post")).not.toBe(hashString("b-post"));
  });

  it("has exactly one accent path", () => {
    for (const count of [1, 9, 14]) {
      expect(buildFlowPaths(count, 3).filter((p) => p.accent).length).toBe(1);
    }
  });

  it("starts every path at the same point and stays near the frame", () => {
    for (const path of buildFlowPaths(14, 7)) {
      const points = flowPoints(path, 42, 24);
      expect(points).toHaveLength(25);
      expect(points[0][1]).toBeCloseTo(0.86);
      for (const [u, y] of points) {
        expect(u).toBeGreaterThanOrEqual(0);
        expect(u).toBeLessThanOrEqual(1);
        expect(y).toBeGreaterThan(-0.1);
        expect(y).toBeLessThan(1.1);
      }
    }
  });

  it("moves a traveller along its path and fades it at the ends", () => {
    const [path] = buildFlowPaths(1, 5);
    for (const t of [0, 3.5, 100, 9999]) {
      const dot = travellerAt(path, t);
      expect(dot.u).toBeGreaterThanOrEqual(0);
      expect(dot.u).toBeLessThan(1);
      expect(dot.alpha).toBeGreaterThanOrEqual(0);
      expect(dot.alpha).toBeLessThanOrEqual(1);
    }
  });

  it("writes SVG path data", () => {
    const [path] = buildFlowPaths(1, 5);
    expect(flowSvgPath(path, 1200, 300, 0, 4)).toMatch(/^M0\.0 258\.0( L[\d.]+ -?[\d.]+){4}$/);
  });
});
