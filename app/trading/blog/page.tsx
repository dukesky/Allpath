import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { TRADING_URL } from "@/lib/siteLinks";
import { formatPostDate, listTradingBlogPosts } from "@/lib/tradingBlog";
import SiteLink from "../../_site/SiteLink";
import { Section } from "../../_site/SiteShell";
import TradingShell, { RECORD_NOTE } from "../TradingShell";

export const metadata: Metadata = pageMetadata({
  title: "Blog | AllPath Trading Agent",
  description:
    "Notes from building and running an open-source, self-hosted trading agent: what the paper account did, what broke, and what we changed.",
  url: `${TRADING_URL}/blog`
});

export default function TradingBlogIndex() {
  return (
    <TradingShell note={RECORD_NOTE}>
      <section className="site-wrap pb-14 pt-4 lg:pb-20 lg:pt-10">
        <h1 className="site-h1 max-w-[12em]">What the account did, and what we learned.</h1>
        <p className="site-lede mt-6">
          Release notes, and write-ups from running the agent on its public paper account. Account numbers come from the
          same fills that appear in the{" "}
          <SiteLink className="text-ink underline underline-offset-4 hover:text-primary" href={`${TRADING_URL}/journal`}>
            live journal
          </SiteLink>
          , including the trades that did not work.
        </p>
      </section>

      <Section tone="white">
        {listTradingBlogPosts().map((post) => (
          <article key={post.slug} className="grid gap-x-12 gap-y-2 border-t border-rule py-9 lg:grid-cols-[210px_1fr]">
            <p className="text-[16px] text-quiet">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <br className="hidden lg:block" />
              <span className="lg:hidden">, </span>
              {post.readingMinutes} min read
            </p>
            <div>
              <h2 className="text-[clamp(26px,2.7vw,40px)] leading-[1.08]">
                <SiteLink className="hover:text-primary" href={`${TRADING_URL}/blog/${post.slug}`}>
                  {post.title}
                </SiteLink>
              </h2>
              <p className="mt-3 max-w-[42em] text-quiet">{post.summary}</p>
              <p className="mt-2 text-[16px] text-quiet">Topics: {post.tags.join(", ")}</p>
            </div>
          </article>
        ))}
      </Section>
    </TradingShell>
  );
}
