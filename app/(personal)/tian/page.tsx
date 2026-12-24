import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import { FLOATS } from "@/lib/ocean/floats";
import { BOOT_SCRIPT } from "@/lib/ocean/visit";
import { PERSONAL_SITE, formatPostDate, listPersonalBlogPosts, readingMinutes } from "@/lib/personalBlog";
import PersonalLink from "../PersonalLink";
import { ELSEWHERE } from "../PersonalChrome";
import { BLOG, postLink } from "../links";
import Ocean from "./ocean/Ocean";
import robot from "./snake-robot.jpg";
import "./ocean.css";

/* Both fonts are under the SIL Open Font License. */
const bagel = localFont({ src: "./fonts/bagel-fat-one.woff2", variable: "--font-bagel", display: "swap" });
const mona = localFont({
  src: "./fonts/mona-sans.woff2",
  variable: "--font-mona",
  weight: "200 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }]
});

const TITLE = "Tian Zhang, machine learning engineer";
const DESCRIPTION =
  "Tian Zhang works on what search engines put first, and builds AI products: AllPath, a self-hosted trading agent, and more.";

export const metadata: Metadata = {
  metadataBase: new URL(PERSONAL_SITE.homeUrl),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PERSONAL_SITE.homeUrl },
  openGraph: {
    type: "profile",
    url: PERSONAL_SITE.homeUrl,
    siteName: PERSONAL_SITE.author,
    title: TITLE,
    description: DESCRIPTION
  },
  twitter: { card: "summary_large_image", creator: "@BriceTian" }
};

type Link = { label: string; href: string };

const JOBS = [
  {
    when: "2025 to now",
    where: "Snap",
    what: "Machine learning engineer. My main focus is agentic search, where an AI agent does the searching. I also work on the search ranking and recommendation models that help people find friends, creators and Spotlight videos. A newer part of this is recursive self-improvement (RSI) for search: systems that help find their own weak spots and improve on them."
  },
  {
    when: "2021 to 2025",
    where: "Walmart Global Tech",
    what: "Senior data scientist on product search. I trained and shipped ranking models, put a BERT cross-encoder into live traffic for rare queries, and distilled a 7B language model into one small enough to answer in real time. Two papers came out of it."
  },
  {
    when: "2019 to 2021",
    where: "JM Eagle",
    what: "Data scientist. I built the system that prices sales quotes for a pipe manufacturer, from the first model to the deployed service, and the demand forecast behind it."
  }
];

const BUILDS: { name: string; what: string; links: Link[] }[] = [
  {
    name: "PolarBear",
    what: "A search engine a small shop can set up without writing code. It combines keyword and semantic search.",
    links: [{ label: "Code", href: "https://github.com/dukesky/PolarBear" }]
  },
  {
    name: "AllPath",
    what: "Put several AI models in one chat, ask once, and compare how each one answers.",
    links: [{ label: "Try it", href: "https://all-path.com" }]
  },
  {
    name: "CareerPath",
    what: "Rewrites your resume for a specific job without inventing anything, and tells you where you fall short.",
    links: [
      { label: "Try it", href: "https://career-allpath.com" },
      { label: "Code", href: "https://github.com/dukesky/careerpath" }
    ]
  },
  {
    name: "BonusPath",
    what: "Tracks bank and credit card signup bonuses in the US, in Chinese and English.",
    links: [{ label: "Try it", href: "https://bonus.all-path.com" }]
  },
  {
    name: "Rate My Tennis",
    what: "Give an AI assistant a video of your tennis. It gives back a coaching report drawn on your own frames.",
    links: [
      { label: "See a report", href: "https://dukesky.github.io/rate-my-tennis-skill/" },
      { label: "Code", href: "https://github.com/dukesky/rate-my-tennis-skill" }
    ]
  },
  {
    name: "Bagholder Simulator",
    what: "Three minutes, $10,000, and a hidden stretch of real market history. Try to beat doing nothing.",
    links: [{ label: "Play", href: "https://trading.all-path.com/game" }]
  }
];

const PAPERS = [
  {
    title: "AllPath: Layered Verification for a Deployed, Self-Revising LLM Trading Agent",
    href: "https://arxiv.org/abs/2610.26662",
    note: "AI4F workshop at ICAIF 2026. What happened when a trading agent was allowed to edit its own strategies."
  },
  {
    title: "Should I Be Polite to My LLM Relevance Judge?",
    href: "https://doi.org/10.1145/3773078.3841249",
    note: "RecSys 2026. Tone mostly changes how strict an LLM judge is, not how well it judges."
  },
  {
    title: "Large Scale Deployment of BERT Based Cross Encoder Model for Re-Ranking in Walmart Search Engine",
    href: "https://doi.org/10.1145/3726302.3731965",
    note: "SIGIR 2025."
  },
  {
    title: "Knowledge Distillation for Enhancing Walmart E-commerce Search Relevance Using Large Language Models",
    href: "https://arxiv.org/abs/2505.07105",
    note: "WWW 2025."
  }
];

const Links = ({ links }: { links: Link[] }) => (
  <div className="links">
    {links.map((link) => (
      <a key={link.href} href={link.href}>
        {link.label}
      </a>
    ))}
  </div>
);

/**
 * The whole page is here as plain HTML. `Ocean` then runs the scene on top of
 * it and reorders what is already there; element ids are what it looks for.
 */
export default function PersonalHomePage() {
  const posts = listPersonalBlogPosts();
  return (
    <div className={`ocean ${bagel.variable} ${mona.variable}`} data-mode="open" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      <header className="scene" id="scene">
        <canvas className="sky" id="sky" aria-hidden="true" />
        <h1 className="name" id="name">
          {PERSONAL_SITE.author}
        </h1>
        <canvas className="water" id="water" aria-hidden="true" />
        <div className="floats" id="floats" />
        <div className="ask">
          <h2>Pull up what interests you</h2>
          <button className="go" id="go" type="button">
            Open the site
          </button>
          <p id="say" aria-live="polite">
            Each float is something I have worked on. Pull one up and watch what comes with it.
          </p>
        </div>
        <div className="hello">
          <div>
            <p>
              I’m a machine learning engineer. I work on what search engines put first, and I build AI products of my
              own.
            </p>
            <p className="hint">
              <span id="hint" aria-live="polite" />{" "}
              <button className="back" id="back" type="button">
                Back to the first screen
              </button>
            </p>
          </div>
          <nav aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#projects">Projects</a>
            <a href="#papers">Papers</a>
            <a href="#writing">Writing</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main className="dive" id="dive">
        <canvas className="swim" id="swim" aria-hidden="true" />
        <section id="picks" aria-labelledby="picks-h">
          <h2 id="picks-h">Start here</h2>
          <ol className="top3" id="top3">
            {FLOATS.map(({ id, title, text, link }, rank) => (
              <li key={id} id={`pick-${id}`} hidden={rank > 2}>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className="links">
                  {"post" in link ? (
                    <PersonalLink {...postLink(link.post)}>{link.label}</PersonalLink>
                  ) : (
                    <a href={link.href}>{link.label}</a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className="why" id="why" />
        </section>

        <div className="groups" id="groups">
          <section id="work" data-group="work">
            <h2>Work</h2>
            <ul className="jobs">
              {JOBS.map((job) => (
                <li key={job.where}>
                  <p className="when">{job.when}</p>
                  <div>
                    <h3>{job.where}</h3>
                    <p>{job.what}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="projects" data-group="project">
            <h2>Projects</h2>
            <div className="lead">
              <h3>AllPath Trading Agent</h3>
              <div>
                <p>
                  A stock assistant that runs on your own computer. It drafts strategies, watches your positions, and
                  asks before it trades. Every night it reviews its own day. Open source, simulated accounts only.
                </p>
                <Links
                  links={[
                    { label: "Website", href: "https://trading.all-path.com" },
                    { label: "Code", href: "https://github.com/dukesky/allpath-trading-agent" },
                    { label: "Paper", href: "https://arxiv.org/abs/2610.26662" }
                  ]}
                />
              </div>
            </div>
            <ul className="builds">
              {BUILDS.map((build) => (
                <li key={build.name}>
                  <h3>{build.name}</h3>
                  <p>{build.what}</p>
                  <Links links={build.links} />
                </li>
              ))}
            </ul>
            <p className="also">
              Tools I made for working with AI agents:{" "}
              <a href="https://github.com/dukesky/allpath-relay">allpath-relay</a> hands tasks to the right agent, and{" "}
              <a href="https://github.com/dukesky/goal-to-metrics-skill">goal-to-metrics</a> turns a vague goal into
              something an agent can be scored on.
            </p>
          </section>

          <section id="papers" data-group="paper">
            <h2>Papers</h2>
            <ul className="papers">
              {PAPERS.map((paper) => (
                <li key={paper.href}>
                  <h3>
                    <a href={paper.href}>{paper.title}</a>
                  </h3>
                  <p>{paper.note}</p>
                </li>
              ))}
            </ul>
            <p>
              Earlier: two control-systems papers at ICIEA 2016, on{" "}
              <a href="https://doi.org/10.1109/ICIEA.2016.7603913">swing control</a> and{" "}
              <a href="https://doi.org/10.1109/ICIEA.2016.7603973">modelling</a> of a wind pendulum.
            </p>
          </section>

          <section id="writing" data-group="essay">
            <h2>Writing</h2>
            <ul className="essays">
              {posts.map((post) => (
                <li key={post.slug}>
                  <h3>
                    <PersonalLink {...postLink(post.slug)}>{post.title}</PersonalLink>
                  </h3>
                  <p>{post.summary}</p>
                  <p className="when">
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>, {readingMinutes(post)} min read
                  </p>
                </li>
              ))}
            </ul>
            <PersonalLink {...BLOG}>All posts</PersonalLink>
          </section>
        </div>
      </main>

      <div className="deepspace" aria-hidden="true" />
      <footer className="floor" id="contact">
        <canvas className="crawl" id="crawl" aria-hidden="true" />
        <svg className="sandtop" viewBox="0 0 1200 56" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M0 56V34C160 8 330 12 520 30s330 22 480 2 160-14 200-8v32z" />
        </svg>
        <div className="in">
          <div>
            <h2>It started with robots</h2>
            <p>
              Before search, I built machines. At Beihang University in Beijing our team made this one: a chain of
              modules that crawls like a snake, then folds itself into something with four legs.
            </p>
            <p>
              I came to Los Angeles for a master’s in electrical engineering at USC, found machine learning there, and
              stayed with it.
            </p>
          </div>
          <Image
            src={robot}
            alt="The modular snake robot standing on rocks: black joints, orange wiring and two dome-shaped heads"
            unoptimized
          />
        </div>
        <div className="reach">
          {ELSEWHERE.map((item) => (
            <a key={item.label} href={item.href} rel="me noopener">
              {item.label}
            </a>
          ))}
          <button className="go again" id="again" type="button">
            Pull up something else
          </button>
        </div>
      </footer>
      <Ocean />
    </div>
  );
}
