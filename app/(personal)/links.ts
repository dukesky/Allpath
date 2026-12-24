import { PERSONAL_SITE, postPath, postUrl } from "@/lib/personalBlog";

/** `href` + `fallback` pairs for `PersonalLink`. */
export const HOME = { href: PERSONAL_SITE.homeUrl, fallback: PERSONAL_SITE.homePath };
export const BLOG = { href: PERSONAL_SITE.blogUrl, fallback: PERSONAL_SITE.blogPath };

export function homeSection(id: string) {
  return { href: `${PERSONAL_SITE.homeUrl}/#${id}`, fallback: `${PERSONAL_SITE.homePath}#${id}` };
}

export function postLink(slug: string) {
  return { href: postUrl(slug), fallback: postPath(slug) };
}

/** Links out. */
export const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com/dukesky" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/tian-zhang-87b4a0165/" },
  { label: "X", href: "https://x.com/BriceTian" },
  { label: "Medium", href: "https://medium.com/@0tianzhang0" }
] as const;
