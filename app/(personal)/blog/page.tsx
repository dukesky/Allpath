import type { Metadata } from "next";
import { PERSONAL_SITE, formatPostDate, listPersonalBlogPosts, readingMinutes } from "@/lib/personalBlog";
import PersonalLink from "../PersonalLink";
import { HOME, postLink } from "../links";
import { Eyebrow, WRAP } from "../PersonalChrome";

const DESCRIPTION = "Essays by Tian Zhang on AI agents, how companies will be organized around them, and the future of work.";

export const metadata: Metadata = {
  metadataBase: new URL(PERSONAL_SITE.blogUrl),
  title: "Blog — Tian Zhang",
  description: DESCRIPTION,
  alternates: { canonical: PERSONAL_SITE.blogUrl },
  openGraph: {
    type: "website",
    url: PERSONAL_SITE.blogUrl,
    siteName: "Tian Zhang — Blog",
    title: "Blog — Tian Zhang",
    description: DESCRIPTION
  },
  twitter: { card: "summary", creator: "@BriceTian" }
};

export default function PersonalBlogIndex() {
  const posts = listPersonalBlogPosts();
  return (
    <main className={WRAP}>
      <section className="max-w-3xl pb-12 pt-10 sm:pt-16">
        <Eyebrow>Blog</Eyebrow>
        <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
          On AI agents and the future of work.
        </h1>
        <p className="mt-6 max-w-xl font-display text-xl leading-relaxed text-p-body">
          Essays by{" "}
          <PersonalLink className="text-p-link underline-offset-4 hover:underline" {...HOME}>
            Tian Zhang
          </PersonalLink>
          .
        </p>
      </section>

      <ol className="border-t border-p-rule">
        {posts.map((post) => (
          <li key={post.slug} className="grid gap-3 border-b border-p-rule py-9 md:grid-cols-[12rem_1fr]">
            <p className="pt-1.5 font-mono text-[11px] uppercase leading-6 tracking-[0.18em] text-p-muted">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span className="md:block">
                <span className="md:hidden"> · </span>
                {readingMinutes(post)} min read
              </span>
            </p>
            <article className="max-w-2xl">
              <h2 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight sm:text-4xl">
                <PersonalLink className="transition-colors hover:text-p-link" {...postLink(post.slug)}>
                  {post.title}
                </PersonalLink>
              </h2>
              <p className="mt-3 font-prose text-[18px] leading-[1.65] text-p-body">{post.summary}</p>
              <p className="mt-4 text-[15px]">
                <PersonalLink className="text-p-link underline-offset-4 hover:underline" {...postLink(post.slug)}>
                  Read the essay →
                </PersonalLink>
              </p>
            </article>
          </li>
        ))}
      </ol>
    </main>
  );
}
