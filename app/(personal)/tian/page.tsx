import type { Metadata } from "next";
import { PERSONAL_SITE, formatPostDate, listPersonalBlogPosts, readingMinutes } from "@/lib/personalBlog";
import PersonalLink from "../PersonalLink";
import { BLOG, postLink } from "../links";
import { ELSEWHERE, Eyebrow, WRAP } from "../PersonalChrome";
import { BUILD_INTRO_ID, INTRO_BLOCKS, introBootScript } from "@/lib/buildIntro";
import BuildIntro, { RebuildLink } from "./BuildIntro";
import HeroAnimation from "./HeroAnimation";

/** The tagline is the three intro blocks, in order. */
const TAGLINE = INTRO_BLOCKS.map((block) => block.label).join(" ");
const DESCRIPTION =
  "Tian Zhang builds AllPath, a multi-model AI chat, and the open-source AllPath Trading Agent, and writes about AI agents and the future of work.";

export const metadata: Metadata = {
  metadataBase: new URL(PERSONAL_SITE.homeUrl),
  title: "Tian Zhang — Build Something Interesting",
  description: DESCRIPTION,
  alternates: { canonical: PERSONAL_SITE.homeUrl },
  openGraph: {
    type: "profile",
    url: PERSONAL_SITE.homeUrl,
    siteName: PERSONAL_SITE.author,
    title: "Tian Zhang — Build Something Interesting",
    description: DESCRIPTION
  },
  twitter: { card: "summary", creator: "@BriceTian" }
};

type Project = {
  name: string;
  kind: string;
  blurb: string;
  links: ReadonlyArray<{ label: string; href: string }>;
};

/* Only what is public and verifiable. Add to this list as projects ship. */
const PROJECTS: readonly Project[] = [
  {
    name: "AllPath",
    kind: "Product",
    blurb: "Multi-model AI chat: put several AI models on the same question and compare how each one answers.",
    links: [{ label: "all-path.com", href: "https://all-path.com" }]
  },
  {
    name: "AllPath Trading Agent",
    kind: "Open source",
    blurb: "A stock assistant you host yourself. The code is open.",
    links: [
      { label: "trading.all-path.com", href: "https://trading.all-path.com" },
      { label: "GitHub", href: "https://github.com/dukesky/allpath-trading-agent" }
    ]
  },
  {
    name: "Bagholder Simulator",
    kind: "Mini-game",
    blurb: "A small browser game from the Trading Agent project.",
    links: [{ label: "Play", href: "https://trading.all-path.com/game" }]
  },
  {
    name: "Paper on the Trading Agent",
    kind: "Research",
    blurb: "Accepted at the AI4F workshop at ICAIF 2026.",
    links: [{ label: "arXiv:2610.26662", href: "https://arxiv.org/abs/2610.26662" }]
  }
];

const arrowLink = "text-p-link underline-offset-4 hover:underline";

export default function PersonalHomePage() {
  const posts = listPersonalBlogPosts().slice(0, 3);

  return (
    <>
      {/* First-visit intro: a sheet over the page, hidden in the HTML. The
          inline script reveals it before first paint when it should show. */}
      <BuildIntro />
      <script dangerouslySetInnerHTML={{ __html: introBootScript(BUILD_INTRO_ID) }} />
    <main>
      {/* Hero: the name, one line, the animation. On wide screens (lg and
          up) the animation sits behind the text and fans out to the right;
          on a phone it is its own band under the text. */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          <HeroAnimation />
        </div>
        <div className={`${WRAP} relative pb-6 pt-12 sm:pt-20 lg:min-h-[34rem] lg:pb-48`}>
          <h1 className="font-display text-[3.4rem] font-semibold leading-[0.98] tracking-tight sm:text-8xl">
            {PERSONAL_SITE.author}
          </h1>
          {/* One span per word: the intro's blocks land on them. */}
          <p className="mt-7 font-display text-[1.55rem] leading-snug text-p-body sm:text-4xl">
            {INTRO_BLOCKS.map((block, i) => (
              <span key={block.id}>
                {i > 0 && " "}
                <span data-intro-word={block.id}>{block.label}</span>
              </span>
            ))}
          </p>
        </div>
        <div className="pointer-events-none h-52 lg:hidden">
          <HeroAnimation />
        </div>
      </section>

      <div className={WRAP}>
        <section className="grid scroll-mt-8 gap-6 border-t border-p-rule py-14 md:grid-cols-[12rem_1fr]" id="about">
          <Eyebrow>About</Eyebrow>
          <div className="max-w-2xl space-y-5 font-prose text-[19px] leading-[1.7] text-p-body">
            <p>
              I build{" "}
              <a className={arrowLink} href="https://all-path.com">
                AllPath
              </a>
              , a multi-model AI chat, and the{" "}
              <a className={arrowLink} href="https://trading.all-path.com">
                AllPath Trading Agent
              </a>
              , an open-source stock assistant you host yourself. A paper on the trading agent was accepted
              at the AI4F workshop at ICAIF 2026.
            </p>
            <p>
              I also write about AI agents and the future of work: what changes when agents stop being tools
              people pick up and become part of how a company is organized.
            </p>
          </div>
        </section>

        <section className="grid scroll-mt-8 gap-6 border-t border-p-rule py-14 md:grid-cols-[12rem_1fr]" id="projects">
          <Eyebrow>Projects</Eyebrow>
          <ul className="divide-y divide-p-rule">
            {PROJECTS.map((project) => (
              <li key={project.name} className="grid gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-[1fr_auto] sm:gap-8">
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-tight">
                    {project.name}
                    <span className="ml-3 align-middle font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-p-muted">
                      {project.kind}
                    </span>
                  </h3>
                  <p className="mt-2 max-w-xl leading-7 text-p-body">{project.blurb}</p>
                </div>
                <div className="flex flex-wrap items-start gap-x-5 gap-y-1 text-[15px] sm:flex-col sm:items-end sm:pt-1.5">
                  {project.links.map((link) => (
                    <a key={link.href} className={arrowLink} href={link.href}>
                      {link.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid scroll-mt-8 gap-6 border-t border-p-rule py-14 md:grid-cols-[12rem_1fr]" id="writing">
          <Eyebrow>Writing</Eyebrow>
          <div>
            <ul className="divide-y divide-p-rule">
              {posts.map((post) => (
                <li key={post.slug} className="py-6 first:pt-0">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-p-muted">
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {readingMinutes(post)} min read
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight">
                    <PersonalLink className="transition-colors hover:text-p-link" {...postLink(post.slug)}>
                      {post.title}
                    </PersonalLink>
                  </h3>
                  <p className="mt-2 max-w-xl leading-7 text-p-body">{post.summary}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <PersonalLink
                className="inline-block rounded-full bg-p-ink px-5 py-2.5 text-[15px] font-medium text-p-bg transition-opacity hover:opacity-85"
                {...BLOG}
              >
                Read the blog →
              </PersonalLink>
            </p>
          </div>
        </section>

        <section className="grid scroll-mt-8 gap-6 border-t border-p-rule py-14 md:grid-cols-[12rem_1fr]" id="elsewhere">
          <Eyebrow>Elsewhere</Eyebrow>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-2xl">
            {ELSEWHERE.map((item) => (
              <li key={item.label}>
                <a className="underline decoration-p-rule underline-offset-[6px] transition-colors hover:decoration-p-link" href={item.href} rel="me noopener">
                  {item.label} <span aria-hidden="true" className="text-p-muted">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-2 text-right">
          <RebuildLink className="font-mono text-[11px] uppercase tracking-[0.18em] text-p-muted transition-colors hover:text-p-ink" />
        </p>
      </div>
    </main>
    </>
  );
}
