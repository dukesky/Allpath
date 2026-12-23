import Image from "next/image";
import type { Metadata } from "next";
import CopyButton from "./_site/CopyButton";
import SiteLink from "./_site/SiteLink";
import SiteShell, { Section, type NavItem } from "./_site/SiteShell";
import DecisionPath from "./_home/DecisionPath";
import DeskShot from "./_home/DeskShot";
import SearchExamples from "./_home/SearchExamples";
import { pageMetadata } from "@/lib/pageMetadata";
import {
  AGENT_REPO,
  AGENT_URL,
  GITHUB_URL,
  PAPER_URL,
  POLARBEAR_REPO,
  POLARBEAR_URL,
  SITE_URL,
  TRADING_DEMO_COMMAND,
  TRADING_REPO,
  TRADING_URL
} from "@/lib/siteLinks";
import { listTradingBlogPosts } from "@/lib/tradingBlog";

export const metadata: Metadata = pageMetadata({
  title: "AllPath: personal assistants that ask before they act",
  description:
    "A stock assistant and a personal agent you run on your own computer, and AI search for small online shops.",
  url: SITE_URL
});

const NAV: readonly NavItem[] = [
  { label: "Projects", href: "#products", phoneOnly: true },
  { label: "Trading Agent", href: "#trading-agent", wideOnly: true },
  { label: "Personal Agent", href: "#personal-agent", wideOnly: true },
  { label: "PolarBear", href: "#polarbear", wideOnly: true },
  { label: "What's new", href: "#new", wideOnly: true },
  { label: "GitHub", href: GITHUB_URL }
];

type News = { date: string; label: string; title: string; from: string; href: string };

/** The two newest Trading Agent posts, then the paper. */
const NEWS: readonly News[] = [
  ...listTradingBlogPosts()
    .slice(0, 2)
    .map((post) => ({
      date: post.date,
      label: shortDate(post.date),
      title: post.title,
      from: "Trading Agent",
      href: `${TRADING_URL}/blog/${post.slug}`
    })),
  {
    date: "2026-10",
    label: "Oct 2026",
    title: "Our Trading Agent paper, accepted to the AI4F workshop at ACM ICAIF 2026",
    from: "arXiv",
    href: PAPER_URL
  }
];

function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default function HomePage() {
  return (
    <SiteShell nav={NAV}>
      <section className="relative overflow-hidden pb-7 min-[861px]:h-[max(780px,calc(100svh-80px))] min-[861px]:max-h-[900px] min-[861px]:pb-0">
        <div className="site-wrap">
          <h1 className="max-w-[11.2em] pt-4 text-[clamp(44px,12.6vw,64px)] !leading-[0.96] !tracking-[-0.045em] min-[861px]:pt-[clamp(20px,4vh,48px)] min-[861px]:text-[clamp(46px,7.3vw,112px)]">
            AI that does the work, then waits for your yes.
          </h1>
          <p className="site-lede mt-5 !max-w-[25em] min-[861px]:mt-8">
            AllPath makes personal assistants that run on your own computer. By default, they ask before they act.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-[26px] gap-y-2 min-[861px]:mt-7">
            <SiteLink className="site-btn" href={`${TRADING_URL}/#quick-start`}>
              Try the Trading Agent
            </SiteLink>
            <a className="site-link" href="#products">
              See all projects
            </a>
          </div>
        </div>
        <DecisionPath />
      </section>

      <div id="products">
        <Section id="trading-agent" tone="white">
          <Head name="Trading Agent">
            It watches your stocks all day and only bothers you when there&apos;s something to decide. Simulated
            accounts only.
          </Head>
          <DeskShot />
          <div className="mt-8 grid items-start gap-8 lg:mt-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div className="max-w-[36em] space-y-3.5">
              <p>
                You agree on a plan in plain words. Ordinary code checks the price every hour while the market is open.
                When a rule fires, you get a card with the order and the reason, in the browser or on Telegram.
              </p>
              <p>
                After the close it reviews the day and suggests changes to the plan. By default, nothing changes until
                you approve.
              </p>
              <Links
                items={[
                  ["How it works", `${TRADING_URL}/`],
                  ["Live paper-account journal", `${TRADING_URL}/journal`],
                  ["Research paper", PAPER_URL],
                  ["Source code", TRADING_REPO]
                ]}
              />
            </div>
            <div className="rounded-[14px] bg-mist px-5 py-[18px]">
              <p className="text-[16px] font-medium">
                See the demo without an account or a key. You need{" "}
                <a className="underline underline-offset-4 hover:text-primary" href="https://docs.astral.sh/uv/getting-started/installation/">
                  uv
                </a>
                .
              </p>
              <code className="mb-3 mt-2 block text-[14px] leading-[1.6] [overflow-wrap:anywhere]">{TRADING_DEMO_COMMAND}</code>
              <CopyButton label="Copy command" text={TRADING_DEMO_COMMAND} />
            </div>
          </div>
        </Section>

        <Section id="personal-agent">
          <div className="grid items-start gap-10 lg:grid-cols-[5fr_6fr] lg:gap-24">
            <div>
              <h2 className="text-[clamp(40px,5.2vw,72px)] leading-none">Personal Agent</h2>
              <p className="site-lede mt-6">
                A chat in your terminal that learns one new job at a time: connect a model, link Telegram, schedule a
                morning briefing. It asks before it writes a file, runs a command or clicks on a page.
              </p>
              <p className="site-lede mt-4">Developer preview. Expect sharp edges.</p>
              <Links
                items={[
                  ["How it works", `${AGENT_URL}/`],
                  ["Install it", `${AGENT_URL}/#quick-start`],
                  ["Source code", AGENT_REPO]
                ]}
              />
            </div>
            <BriefingChat />
          </div>
        </Section>

        <Section id="polarbear" tone="white">
          <Head name="PolarBear">
            Site search for small online shops. It understands what people mean, not only the words they type.
          </Head>
          <SearchExamples />
          <div className="mt-8 grid gap-x-16 gap-y-2 lg:grid-cols-[7fr_5fr]">
            <p className="max-w-[36em]">
              Upload a product list, then paste a snippet into Shopify, WordPress or Wix. You see what shoppers searched
              for and clicked. The hosted version is in beta; you can also run it yourself.
            </p>
            <Links
              items={[
                ["Open PolarBear (sign-in needed)", POLARBEAR_URL],
                ["Setup guide", `${POLARBEAR_REPO}/blob/main/docs/INTEGRATION.md`],
                ["Source code", POLARBEAR_REPO]
              ]}
              tight
            />
          </div>
        </Section>
      </div>

      <Section id="new">
        <h2 className="text-[clamp(40px,5.2vw,72px)] leading-none">What&apos;s new</h2>
        <ul className="mt-10">
          {NEWS.map((item) => (
            <li key={item.href}>
              <SiteLink
                className="group grid gap-1 border-t border-rule py-[18px] lg:grid-cols-[150px_1fr_auto] lg:items-baseline lg:gap-6 lg:py-[22px]"
                href={item.href}
              >
                <time className="text-[16px] text-quiet" dateTime={item.date}>
                  {item.label}
                </time>
                <span className="font-head text-[clamp(20px,1.9vw,26px)] font-medium leading-tight tracking-[-0.015em] group-hover:text-primary">
                  {item.title}
                </span>
                <span className="text-[16px] text-quiet">{item.from}</span>
              </SiteLink>
            </li>
          ))}
        </ul>
        <div className="mt-14 grid gap-x-16 gap-y-12 lg:mt-[88px] lg:grid-cols-2">
          <div className="grid items-start gap-6 sm:grid-cols-[200px_1fr]">
            <Image
              alt=""
              className="h-auto w-full rounded-[10px]"
              height={536}
              sizes="(min-width: 640px) 200px, 100vw"
              src="/trading/game/art/hero.webp"
              width={960}
            />
            <Extra link="Play the game" href={`${TRADING_URL}/game`} title="Bagholder Simulator">
              A three-minute game. Trade through a real market crash or rally with the dates hidden.
            </Extra>
          </div>
          <Extra link="Open Group Chat" href={`${SITE_URL}/chat`} title="Group Chat">
            The first AllPath project: several AI characters in one conversation. No longer developed, still open to try
            with your own OpenRouter key.
          </Extra>
        </div>
      </Section>
    </SiteShell>
  );
}

function Head({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
      <h2 className="text-[clamp(40px,5.2vw,72px)] leading-none">{name}</h2>
      <p className="site-lede">{children}</p>
    </div>
  );
}

function Links({ items, tight = false }: { items: readonly (readonly [string, string])[]; tight?: boolean }) {
  return (
    <ul className={`flex flex-wrap gap-x-7 ${tight ? "" : "pt-2"}`}>
      {items.map(([label, href]) => (
        <li key={label}>
          <SiteLink className="site-link" href={href}>
            {label}
          </SiteLink>
        </li>
      ))}
    </ul>
  );
}

function Extra({ title, link, href, children }: { title: string; link: string; href: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[26px] leading-tight">{title}</h3>
      <p className="mt-2 max-w-[30em] text-quiet">{children}</p>
      <SiteLink className="site-link" href={href}>
        {link}
      </SiteLink>
    </div>
  );
}

/** The scheduling conversation from the agent's own page, shortened. */
function BriefingChat() {
  const bubble = "max-w-[27em] rounded-[20px] px-[18px] py-3.5";
  const me = `${bubble} self-end rounded-br-[4px] bg-primary text-white`;
  const it = `${bubble} self-start rounded-bl-[4px] bg-white`;
  return (
    <div aria-label="Example conversation" className="flex flex-col gap-2.5 text-[17px] leading-[1.45]" role="group">
      <p className={me}>send me a news briefing every morning at 7</p>
      <p className={`${it} border-l-[14px] border-wait`}>
        Please confirm this automation:
        <br />
        Morning brief, every day, 7:00 America/Los_Angeles
        <br />
        Delivered to Telegram, this conversation
      </p>
      <p className={me}>confirm</p>
      <p className={it}>Saved. Next run: tomorrow 07:00.</p>
      <p className="mt-1.5 text-[14px] text-quiet">Example conversation, shortened.</p>
    </div>
  );
}
