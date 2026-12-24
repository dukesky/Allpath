import type { Metadata } from "next";
import { PERSONAL_SITE, formatPostDate, listPersonalBlogPosts, readingMinutes } from "@/lib/personalBlog";
import PersonalLink from "../PersonalLink";
import { postLink } from "../links";
import Scene from "./Scene";
import Wave from "./Wave";

const DESCRIPTION = "Essays by Tian Zhang on AI agents, robots, and how work and companies change around them.";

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
  return (
    <main>
      <header className="hero">
        <div className="words">
          <h1>Where AI takes work next</h1>
          <p>Essays on agents, robots, and how companies change around them.</p>
        </div>
        <Scene seed="shore" />
        <Wave />
      </header>
      <ol className="posts">
        {listPersonalBlogPosts().map((post) => (
          <li key={post.slug}>
            <div className="card">
              <Scene name={post.scene} seed={post.slug} />
            </div>
            <div>
              <h2>
                <PersonalLink {...postLink(post.slug)}>{post.title}</PersonalLink>
              </h2>
              <p>{post.summary}</p>
              <p className="when">
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>, {readingMinutes(post)} min read
              </p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
