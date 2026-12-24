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
import { parseMarkdown, plainText } from "@/lib/miniMarkdown";
import PersonalLink from "../../PersonalLink";
import { BLOG, HOME, postLink } from "../../links";
import PostBody from "../PostBody";
import ReadingFish from "../ReadingFish";
import Scene from "../Scene";
import Wave from "../Wave";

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

export default async function PersonalBlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPersonalBlogPost(slug);
  if (!post) notFound();
  const { newer, older } = adjacentPosts(post.slug);
  const more = [newer, older].filter((p) => p !== undefined);
  const blocks = parseMarkdown(post.body);
  const headings = blocks.flatMap((b) => (b.type === "h2" ? [b] : []));

  return (
    <main>
      <ReadingFish of="essay" />
      <article>
        <header className="hero">
          <div className="words">
            <h1>{post.title}</h1>
            <p>{post.summary}</p>
            <p className="when">
              By <PersonalLink {...HOME}>{PERSONAL_SITE.author}</PersonalLink>,{" "}
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>. {readingMinutes(post)} min read.
              {post.originallyPublished && (
                <>
                  {" "}
                  <a href={post.originallyPublished.url}>First published on {post.originallyPublished.venue}</a>.
                </>
              )}
            </p>
          </div>
          <Scene name={post.scene} seed={post.slug} />
          <Wave />
        </header>
        <div className="read" id="essay">
          {headings.length > 2 && (
            <nav aria-label="In this essay" className="toc">
              <p>In this essay</p>
              <ol>
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{plainText(h.text)}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <PostBody blocks={blocks} />
        </div>
      </article>

      <nav aria-label="More posts" className="more">
        {more.length > 0 && (
          <>
            <h2>Read next</h2>
            <ol className="posts">
              {more.map((p) => (
                <li key={p.slug}>
                  <div className="card">
                    <Scene name={p.scene} seed={p.slug} />
                  </div>
                  <div>
                    <h3>
                      <PersonalLink {...postLink(p.slug)}>{p.title}</PersonalLink>
                    </h3>
                    <p>{p.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
        <p>
          <PersonalLink {...BLOG}>All posts</PersonalLink>
        </p>
      </nav>

      <script dangerouslySetInnerHTML={{ __html: articleJsonLd(post) }} type="application/ld+json" />
    </main>
  );
}
