import Image from "next/image";
import type { Metadata } from "next";
import CodeBlock from "../_site/CodeBlock";
import PathSteps from "../_site/PathSteps";
import SiteLink from "../_site/SiteLink";
import { Section } from "../_site/SiteShell";
import { pageMetadata } from "@/lib/pageMetadata";
import { PAPER_URL, TRADING_DEMO_COMMAND, TRADING_REPO, TRADING_URL } from "@/lib/siteLinks";
import { TRADING_SCREENS } from "@/lib/tradingScreens";
import TourVideo, { IntroFilm } from "./TourVideo";
import TradingShell from "./TradingShell";

export const metadata: Metadata = pageMetadata({
  title: "AllPath Trading Agent: it watches your stocks and asks you when there's something to decide",
  description:
    "An open-source personal stock assistant that runs on your own computer. You talk to it, it writes the plan, plain code watches the price, and it asks you before it acts unless you say otherwise. Simulated accounts only.",
  url: TRADING_URL
});

const PAPER_PDF = "/trading/allpath-paper-ai4f-2026.pdf";

const FACTS = [
  ["Account", "Simulated only"],
  ["Models", "OpenRouter, OpenAI, Anthropic, or a local one"],
  ["Built with", "Python and SQLite"]
] as const;

const GALLERY = ["strategyDetail", "desk", "timeline"] as const;

/* How an order happens on the default setting (`confirm`). `auto` strategies
   skip the human node; the text under the pipeline says so. */
const PIPELINE = [
  { label: "Rule fires", detail: "Price below 150, in a strategy you approved", who: "Price check" },
  { label: "Agent researches", detail: "Reads the chart, your memory, the thesis", who: "Agent" },
  { label: "Card arrives", detail: "The order, the trigger, and what the agent thinks", who: "Agent" },
  { label: "You decide", detail: "On the web or in Telegram", who: "You" },
  { label: "Risk gate", detail: "Fixed caps that cannot be bypassed", who: "Code" },
  { label: "Simulated order", detail: "Practice account or Alpaca paper", who: "Account" }
] as const;

const PILLARS = [
  {
    title: "Agree on the plan once. Plain code watches the price.",
    body:
      "A strategy is a short written plan: why you own it, where to add, where to get out. Its rules are checked every hour while the market is open (or as often as you set) by ordinary code, with no AI model and no model cost. One page shows, for every strategy, the nearest rule and whether something is waiting for you.",
    shot: "strategies"
  },
  {
    title: "Tell it what you think. It does the homework.",
    body:
      "Ask why it proposed something, what your riskiest position is, or for a plan on a stock you have been thinking about. It works in the browser and in Telegram with the same memory, which you can open, read and correct. Bring your own model: OpenRouter, OpenAI, Anthropic, or a free local one.",
    shot: "chat"
  },
  {
    title: "After the close, it checks the day against each plan.",
    body:
      "It reviews fills, prices and triggers, writes down what it learned, and proposes a change when a plan has drifted. You see what would change, from the old value to the new one, with the full change under Details, and decide whether it applies.",
    shot: "reviews"
  }
] as const;

const GUARANTEES = [
  ["Simulated accounts only", "Orders go to the built-in practice account or an Alpaca paper account. The risk gate refuses any other broker."],
  ["It asks, unless you say otherwise", "New strategies wait for your Approve. You can set one to auto; the agent cannot, and a 15% drawdown puts every auto strategy back to asking."],
  ["Risk gate in code", "Position caps and daily limits are deterministic Python the LLM cannot reach around. Every order goes through them, auto strategies included; selling to cut a loss is never blocked by a size cap."],
  ["Strategy edits show what changes", "Chat drafts and reflection proposals arrive as a card that says what would change, with the file's side-by-side diff under Details. By default they apply only after you approve them."],
  ["Runs on your machine", "SQLite, local YAML, your own API keys. Nothing leaves your box but the calls you configured."],
  ["Honest state", "Draft strategies are labelled not monitored. Fills show submitted vs filled. A stale heartbeat shows as stale."]
] as const;

/* Handed verbatim to the user's coding agent (Claude Code, Codex, Cursor…).
   Deliberately keeps every secret OUT of the agent's hands: the app's own
   first-run wizard and Settings page collect the keys afterwards. */
const AGENT_PROMPT = `Set up the AllPath stock assistant (https://github.com/dukesky/allpath-trading-agent) on this machine and leave it open in my browser:

1. Check that uv is installed (install it if missing: https://docs.astral.sh/uv/getting-started/installation/). uv brings its own Python if needed.
2. git clone https://github.com/dukesky/allpath-trading-agent and cd into it.
3. Start it as a background process: uv run allpath-trade start
4. It opens my browser already signed in. If no browser opens, show me the one-time link it printed.
5. Stop there. I will do the setup in the browser: pick an AI model, paste my own key, choose the built-in practice account. Do not ask me for API keys in this chat, and never commit .env.

It listens on this computer only and uses simulated accounts. Do not change that.`;

const STEPS = [
  {
    title: "Look around first (no account, no key)",
    hint: "Opens a sample portfolio in your browser, already signed in: a rule has just fired and an order is waiting. Needs only uv.",
    code: TRADING_DEMO_COMMAND,
    copy: true,
    links: [{ label: "Install uv", href: "https://docs.astral.sh/uv/getting-started/installation/" }]
  },
  {
    title: "Start your own",
    hint: "The first run downloads what it needs, then opens the app in your browser. Keep the terminal window open while you use it.",
    copy: true,
    code: "git clone https://github.com/dukesky/allpath-trading-agent.git\ncd allpath-trading-agent\nuv run allpath-trade start",
    links: []
  },
  {
    title: "Finish setup in the browser",
    hint: "Pick an AI model and paste its key (you pay the provider for what you use), or run a free local model. Then choose the built-in practice account. You do not need a broker.",
    code: "1. Connect an AI model   → Test it\n2. Choose an account     → practice account\n3. Meet your advisor     → seven short questions",
    links: [
      { label: "OpenRouter keys", href: "https://openrouter.ai/settings/keys" },
      { label: "OpenAI keys", href: "https://platform.openai.com/api-keys" },
      { label: "Anthropic keys", href: "https://console.anthropic.com/settings/keys" }
    ]
  },
  {
    title: "Get your first plan",
    hint: "Say what you think in plain words. The draft lands under Action needed; read it, approve it, and activate it so its rules start being checked.",
    code: "You:   Add to NVDA on pullbacks under 170, up to 20% of the account,\n       and get out below 140.\nAgent: Drafted. It is waiting under Action needed.",
    links: []
  }
] as const;

export default function TradingPage() {
  return (
    <TradingShell>
      <section className="pb-section pt-4 lg:pt-10">
        <div className="site-wrap">
          <h1 className="site-h1 max-w-[15em]">
            It watches your stocks all day. It only bothers you when there&apos;s something to decide.
          </h1>
          <div className="mt-6 grid items-end gap-8 lg:mt-9 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div>
              <p className="site-lede">
                A personal stock assistant that runs on your own computer. You talk to it, it writes the plan, and when
                a rule fires it tells you why and asks what you want to do. Open source, simulated accounts only.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-[26px] gap-y-2">
                <a className="site-btn" href="#quick-start">
                  Try it in one command
                </a>
                <SiteLink className="site-link" href={`${TRADING_URL}/blog/allpath-v2`}>
                  What&apos;s new in V2
                </SiteLink>
                <SiteLink className="site-link" href={`${TRADING_URL}/journal`}>
                  Read the live journal
                </SiteLink>
              </div>
            </div>
            <dl className="text-[16px]">
              {FACTS.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-6 border-t border-rule py-2.5">
                  <dt className="shrink-0 text-quiet">{term}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="-mx-gutter mt-10 lg:mx-0 lg:mt-14">
            <IntroFilm />
            <figcaption className="mt-3 px-gutter text-[15px] text-quiet lg:px-0">
              54 seconds, with sound if you turn it on. Sample data and a simulated account, not real results.
            </figcaption>
          </figure>
        </div>
      </section>

      <Section tone="white">
        <h2 className="site-h2 max-w-[14em]">Six steps. By default, one of them is you.</h2>
        <PathSteps steps={PIPELINE} waitAt={PIPELINE.findIndex((step) => step.who === "You")} />
        <p className="mt-10 max-w-[46em] text-quiet">
          This is the default setting, <Setting>confirm</Setting>: the order waits until you answer. You choose per
          strategy. <Setting>notify</Setting> only tells you. <Setting>auto</Setting> skips your step: the rule places
          the simulated order through the same risk gate, some rules after a quick go-or-skip check by a model, and you
          get a receipt. Only you can switch a strategy to <Setting>auto</Setting>, and the agent you chat with cannot
          place an order on its own.
        </p>
        <figure className="mt-12">
          <TourVideo />
          <figcaption className="mt-3 text-[15px] text-quiet">
            The same steps in the app itself, recorded from the demo. Sample data, not a real account.
          </figcaption>
        </figure>
      </Section>

      <Section>
        <div className="space-y-section">
          {PILLARS.map((pillar) => (
            <article key={pillar.shot} className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
              <div>
                <h2 className="text-[clamp(28px,2.7vw,40px)] leading-[1.08]">{pillar.title}</h2>
                <p className="mt-4 max-w-[34em] text-quiet">{pillar.body}</p>
              </div>
              <Shot name={pillar.shot} sizes="(min-width: 1024px) 720px, 100vw" />
            </article>
          ))}
        </div>
      </Section>

      <Section tone="ink">
        <h2 className="site-h2 max-w-[17em]">
          Built for the boring failure modes. No real money, no way around the limits.
        </h2>
        <ul className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {GUARANTEES.map(([title, body]) => (
            <li key={title} className="border-t border-white/25 pt-4">
              <h3 className="text-[21px] leading-tight">{title}</h3>
              <p className="mt-2 text-[16px] leading-[1.5] text-white/75">{body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section className="scroll-mt-4" id="quick-start" tone="white">
        <h2 className="site-h2 max-w-[13em]">Try it in one command. Set it up in ten minutes.</h2>
        <ol className="mt-12">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="grid gap-5 border-t border-rule py-7 lg:grid-cols-[5fr_7fr] lg:gap-16"
            >
              <div>
                <h3 className="text-[23px] leading-tight">
                  {i + 1}. {step.title}
                </h3>
                <p className="mt-2 max-w-[34em] text-[16px] leading-[1.5] text-quiet">{step.hint}</p>
                {step.links.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-x-6 text-[16px]">
                    {step.links.map((link) => (
                      <a key={link.href} className="site-link" href={link.href}>
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <CodeBlock className="self-start" copy={"copy" in step ? step.code : undefined} copyLabel="Copy command">
                {step.code}
              </CodeBlock>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-5 border-t border-rule pt-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <h3 className="text-[26px] leading-tight">Or let your coding agent do it</h3>
            <p className="mt-2 max-w-[34em] text-quiet">
              Using Claude Code, Codex, Cursor or another coding agent? Paste this and it does the setup for you.
            </p>
            <p className="mt-4 max-w-[36em] text-[16px] leading-[1.5] text-quiet">
              Your API keys never touch the agent chat: the app&apos;s own setup pages collect them locally afterwards.
            </p>
          </div>
          <CodeBlock copy={AGENT_PROMPT} copyLabel="Copy prompt">
            {AGENT_PROMPT}
          </CodeBlock>
        </div>
        <p className="mt-10 max-w-[46em] text-quiet">
          Full setup, the strategy YAML reference, and every safety note are in the{" "}
          <a className="text-ink underline underline-offset-4 hover:text-primary" href={`${TRADING_REPO}#readme`}>
            README
          </a>{" "}
          (English and Chinese). Orders only ever go to a simulated account: the risk gate refuses any other broker.
        </p>
      </Section>

      <Section>
        <h2 className="site-h2">More of the app</h2>
        <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {GALLERY.map((name) => (
            <figure key={name}>
              <Shot name={name} sizes="(min-width: 768px) 420px, 100vw" />
              <figcaption className="mt-3 text-[15px] leading-[1.45] text-quiet">{TRADING_SCREENS[name].alt}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-section grid gap-x-16 gap-y-12 border-t border-rule pt-12 lg:grid-cols-2">
          <div>
            <h3 className="text-[26px] leading-tight">The research paper</h3>
            <p className="mt-2 max-w-[32em] text-quiet">
              Accepted to the AI4F workshop at ACM ICAIF 2026.
            </p>
            <div className="flex flex-wrap gap-x-7">
              <a className="site-link" href={PAPER_URL}>
                Read it on arXiv
              </a>
              <a className="site-link" href={PAPER_PDF}>
                PDF
              </a>
            </div>
          </div>
          {/* Bagholder Simulator: static build from dukesky/allpath-trading-game. */}
          <div className="grid items-start gap-6 sm:grid-cols-[200px_1fr]">
            <Image
              alt="Cartoon: a nervous leek trader at a desk while a whale in a suit holds a sickle behind it"
              className="h-auto w-full rounded-[10px]"
              height={536}
              sizes="(min-width: 640px) 200px, 100vw"
              src="/trading/game/art/hero.webp"
              width={960}
            />
            <div>
              <h3 className="text-[26px] leading-tight">Bagholder Simulator</h3>
              <p className="mt-2 max-w-[32em] text-quiet">
                A free three-minute game. Trade through a real market crash or rally with the dates hidden, then see
                the year and whether you beat a rules robot that never panics. In English and Chinese.
              </p>
              <SiteLink className="site-link" href={`${TRADING_URL}/game`}>
                Play the game
              </SiteLink>
            </div>
          </div>
        </div>
      </Section>
    </TradingShell>
  );
}

function Shot({ name, sizes }: { name: "desk" | "strategies" | "chat" | "reviews" | "strategyDetail" | "timeline"; sizes: string }) {
  const { src, alt, width, height } = TRADING_SCREENS[name];
  return (
    <a className="block" href={src}>
      <Image alt={alt} className="h-auto w-full rounded-[10px]" height={height} sizes={sizes} src={src} width={width} />
    </a>
  );
}

function Setting({ children }: { children: string }) {
  return <code className="rounded bg-mist px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{children}</code>;
}
