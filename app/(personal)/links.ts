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
