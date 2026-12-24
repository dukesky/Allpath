/**
 * Registry for Tian Zhang's personal blog (`/blog`, blog.all-path.com).
 * Separate from the Trading Agent product blog in `lib/tradingBlog.ts`.
 *
 * Adding a post takes two steps:
 *   1. create `lib/personalBlog/posts/<slug>.ts` — metadata plus the body as
 *      Markdown text (copy the existing post as a template), and
 *   2. import it here and add it to `PERSONAL_BLOG_POSTS`.
 * The index, the post page, prev/next, reading time, the Open Graph image and
 * the "Writing" list on the home page all follow from the registry. A test
 * checks every post's file name, slug, date and body.
 *
 * The Markdown subset is described in `lib/miniMarkdown.ts`.
 */
import { countWords } from "./miniMarkdown";
import futureOfWork from "./personalBlog/posts/future-of-work-ai-flattens-companies";
import cheaperRobots from "./personalBlog/posts/when-robots-become-cheaper-than-humans";

export { formatPostDate } from "./tradingBlog";

export type PersonalBlogPost = {
  /** URL segment under /blog, and the post's file name. Lowercase kebab-case. */
  slug: string;
  title: string;
  /** One or two sentences: index entry, meta description, social preview. */
  summary: string;
  /** Publication date, YYYY-MM-DD. For a migrated post, its first publication. */
  date: string;
  tags: readonly string[];
  /** Set when the post first appeared somewhere else. */
  originallyPublished?: { venue: string; url: string };
  /** The essay, in the Markdown subset of `lib/miniMarkdown.ts`. No title line. */
  body: string;
  /** Its own cover (see `app/(personal)/blog/scenes.ts`). Without one, a school of fish that differs per slug. */
  scene?: "prices" | "flatten";
};

export const PERSONAL_BLOG_POSTS: readonly PersonalBlogPost[] = [cheaperRobots, futureOfWork];

/** Public addresses. The URLs are the canonical ones (each site on its own
    host); the paths are the same pages on all-path.com, which keep working
    without the subdomains. Links use both: see `PersonalLink`. */
export const PERSONAL_SITE = {
  author: "Tian Zhang",
  homeUrl: "https://tianzhang.all-path.com",
  blogUrl: "https://blog.all-path.com",
  homePath: "/tian",
  blogPath: "/blog",
  /** Hosts on which the canonical URLs are used as they are. */
  hosts: ["tianzhang.all-path.com", "blog.all-path.com"]
} as const;

export function postPath(slug: string): string {
  return `${PERSONAL_SITE.blogPath}/${slug}`;
}

/** Canonical address of a post: `/<slug>` on the blog's own host. */
export function postUrl(slug: string): string {
  return `${PERSONAL_SITE.blogUrl}/${slug}`;
}

/** Newest first. */
export function listPersonalBlogPosts(): PersonalBlogPost[] {
  return [...PERSONAL_BLOG_POSTS].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getPersonalBlogPost(slug: string): PersonalBlogPost | undefined {
  return PERSONAL_BLOG_POSTS.find((post) => post.slug === slug);
}

/** The posts published just after and just before this one, if any. */
export function adjacentPosts(slug: string): { newer?: PersonalBlogPost; older?: PersonalBlogPost } {
  const posts = listPersonalBlogPosts();
  const at = posts.findIndex((post) => post.slug === slug);
  if (at === -1) return {};
  return { newer: posts[at - 1], older: posts[at + 1] };
}

/** Reading time at 230 words a minute, never less than one minute. */
export function readingMinutes(post: Pick<PersonalBlogPost, "body">): number {
  return Math.max(1, Math.round(countWords(post.body) / 230));
}
