import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/pageMetadata";
import { TRADING_URL } from "@/lib/siteLinks";
import { formatPostDate, type TradingBlogPost } from "@/lib/tradingBlog";
import CodeBlock from "../../_site/CodeBlock";
import SiteLink from "../../_site/SiteLink";
import TradingShell, { RECORD_NOTE } from "../TradingShell";

/** Metadata of one post. `image` replaces the site's share image. */
export function postMetadata(
  post: TradingBlogPost,
  image?: { url: string; width: number; height: number; alt: string }
): Metadata {
  const base = pageMetadata({
    title: post.title,
    description: post.summary,
    url: `${TRADING_URL}/blog/${post.slug}`
  });
  return {
    ...base,
    title: `${post.title} | AllPath Trading Agent`,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.date,
      ...(post.updated && { modifiedTime: post.updated }),
      ...(image && { images: [image] })
    },
    twitter: { ...base.twitter, ...(image && { images: [image.url] }) }
  };
}

/** One post: title block, disclaimer, then the body in a readable measure. */
export function BlogPostShell({ post, children }: { post: TradingBlogPost; children: ReactNode }) {
  return (
    <TradingShell note={RECORD_NOTE}>
      <article className="bg-white py-14 lg:py-20">
        <div className="mx-auto w-full max-w-[calc(44rem+2*clamp(20px,5.5vw,80px))] px-gutter">
          <p className="text-[16px] text-quiet">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            {post.updated && (
              <>
                {" "}(updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time>)
              </>
            )}
            , {post.readingMinutes} min read
          </p>
          <h1 className="mt-3 text-[clamp(34px,4.2vw,56px)] leading-[1.04]">{post.title}</h1>
          <p className="site-lede mt-5">{post.summary}</p>
          <p className="mt-6 border-y border-rule py-3 text-[16px]">
            {post.note ?? "Paper trading, not real money. Nothing here is financial advice or a promise of returns."}
          </p>
          <div className="mt-8">{children}</div>
          <p className="mt-10 border-t border-rule pt-4">
            <SiteLink className="site-link" href={`${TRADING_URL}/blog`}>
              All posts
            </SiteLink>
          </p>
        </div>
      </article>
    </TradingShell>
  );
}

/* ── Body building blocks, so every post gets the same typography ───────── */

export function P({ children }: { children: ReactNode }) {
  return <p className="mt-5 leading-[1.65]">{children}</p>;
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-12 text-[clamp(26px,2.4vw,32px)] leading-[1.12] sm:mt-14">{children}</h2>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-mist px-1.5 py-0.5 font-mono text-[0.86em]">{children}</code>;
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SiteLink className="font-medium text-primary underline underline-offset-4 hover:text-ink" href={href}>
      {children}
    </SiteLink>
  );
}

/** Commands with a copy button. `copy` is what lands on the clipboard:
    runnable commands only. */
export function Terminal({ children, copy }: { children: string; copy?: string }) {
  return (
    <CodeBlock className="mt-6" copy={copy ?? children} label="Run in a terminal">
      {children}
    </CodeBlock>
  );
}

/** A figure with a caption: chart, image, table or snippet. */
export function Figure({ children, caption }: { children: ReactNode; caption: ReactNode }) {
  return (
    <figure className="mt-9">
      {children}
      <figcaption className="mt-3 text-[15px] leading-[1.5] text-quiet">{caption}</figcaption>
    </figure>
  );
}
