import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PERSONAL_BLOG_POSTS,
  PERSONAL_SITE,
  adjacentPosts,
  formatPostDate,
  getPersonalBlogPost,
  postUrl,
  readingMinutes,
  type PersonalBlogPost
} from "@/lib/personalBlog";
import { Eyebrow, WRAP } from "../../PersonalChrome";
import PersonalLink from "../../PersonalLink";
import { BLOG, HOME, postLink } from "../../links";
import PostBody from "../PostBody";
import PostCover from "../PostCover";

type Params = { params: Promise<{ slug: string }> };

/* Every post is prerendered at build time; unknown slugs are a plain 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAL_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPersonalBlogPost(slug);
  if (!post) return {};
  const url = postUrl(post.slug);
  return {
    metadataBase: new URL(PERSONAL_SITE.blogUrl),
    title: `${post.title} — ${PERSONAL_SITE.author}`,
    description: post.summary,
    authors: [{ name: PERSONAL_SITE.author, url: PERSONAL_SITE.homeUrl }],
    keywords: [...post.tags],
    // This site is the canonical home of the essay, also for posts that first
    // appeared elsewhere (the page links back to the original).
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Tian Zhang — Blog",
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      authors: [PERSONAL_SITE.author],
      tags: [...post.tags]
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.summary, creator: "@BriceTian" }
  };
}

function articleJsonLd(post: PersonalBlogPost): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    mainEntityOfPage: postUrl(post.slug),
    author: { "@type": "Person", name: PERSONAL_SITE.author, url: PERSONAL_SITE.homeUrl }
  }).replace(/</g, "\\u003c");
}

function Neighbour({ post, label, align }: { post: PersonalBlogPost; label: string; align: "left" | "right" }) {
  return (
    <PersonalLink
      className={`group block py-6 ${align === "right" ? "sm:pl-8 sm:text-right" : "sm:pr-8"}`}
      {...postLink(post.slug)}
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-p-muted">{label}</span>
      <span className="mt-2 block font-display text-xl font-semibold leading-snug transition-colors group-hover:text-p-link">
        {post.title}
      </span>
    </PersonalLink>
  );
}

export default async function PersonalBlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPersonalBlogPost(slug);
  if (!post) notFound();
  const { newer, older } = adjacentPosts(post.slug);

  return (
    <main>
      <article>
        <header className={`${WRAP} pt-8 sm:pt-14`}>
          <div className="mx-auto max-w-[44rem]">
            <Eyebrow>
              <PersonalLink className="hover:text-p-ink" {...BLOG}>
                Blog
              </PersonalLink>{" "}
              · <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {readingMinutes(post)} min read
            </Eyebrow>
            <h1 className="mt-5 font-display text-[2.3rem] font-semibold leading-[1.06] tracking-tight sm:text-[3.4rem]">
              {post.title}
            </h1>
            <p className="mt-6 font-display text-xl leading-relaxed text-p-body sm:text-2xl">{post.summary}</p>
            <p className="mt-6 text-[15px] text-p-muted">
              By{" "}
              <PersonalLink className="text-p-body underline-offset-4 hover:underline" {...HOME}>
                {PERSONAL_SITE.author}
              </PersonalLink>
              {post.originallyPublished && (
                <>
                  {" · "}
                  <a
                    className="underline decoration-p-rule underline-offset-4 hover:text-p-ink hover:decoration-p-link"
                    href={post.originallyPublished.url}
                  >
                    Originally published on {post.originallyPublished.venue}
                  </a>
                </>
              )}
            </p>
          </div>
        </header>

        <div className="mt-10 border-y border-p-rule">
          <PostCover className="mx-auto h-28 max-w-[110rem] sm:h-44" slug={post.slug} />
        </div>

        <div className={`${WRAP} pt-12`}>
          <div className="mx-auto max-w-[40rem]">
            <PostBody markdown={post.body} />
          </div>
        </div>
      </article>

      <div className={`${WRAP} mt-16`}>
        <div className="mx-auto max-w-[44rem]">
          {(newer || older) && (
            <nav aria-label="More posts" className="grid border-y border-p-rule sm:grid-cols-2 sm:divide-x sm:divide-p-rule">
              {older ? <Neighbour align="left" label="← Previous" post={older} /> : <span />}
              {newer ? <Neighbour align="right" label="Next →" post={newer} /> : <span />}
            </nav>
          )}
          <p className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[15px]">
            <PersonalLink className="text-p-link underline-offset-4 hover:underline" {...BLOG}>
              ← All posts
            </PersonalLink>
            <PersonalLink className="text-p-link underline-offset-4 hover:underline" {...HOME}>
              About {PERSONAL_SITE.author}
            </PersonalLink>
          </p>
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: articleJsonLd(post) }} type="application/ld+json" />
    </main>
  );
}
