import { listPersonalBlogPosts, postUrl } from "./personalBlog";
import { AGENT_URL, BLOG_URL, SITE_URL, TIAN_URL, TRADING_URL } from "./siteLinks";
import { listTradingBlogPosts } from "./tradingBlog";

export type SitePage = { url: string; lastModified?: string };

/** Every public page at its canonical address, for the sitemap. */
export function listSitePages(): SitePage[] {
  return [
    { url: `${SITE_URL}/` },
    { url: `${TRADING_URL}/` },
    { url: `${TRADING_URL}/journal` },
    { url: `${TRADING_URL}/blog` },
    ...listTradingBlogPosts().map((post) => ({ url: `${TRADING_URL}/blog/${post.slug}`, lastModified: post.date })),
    { url: `${TRADING_URL}/game` },
    { url: `${AGENT_URL}/` },
    { url: `${SITE_URL}/chat` },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/contact` },
    { url: `${TIAN_URL}/` },
    { url: `${BLOG_URL}/` },
    ...listPersonalBlogPosts().map((post) => ({ url: postUrl(post.slug), lastModified: post.date }))
  ];
}
