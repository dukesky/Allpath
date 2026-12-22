import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import CopyButton from "./CopyButton";

export const metadata: Metadata = {
  title: "AllPath — it watches your stocks and only bothers you when there's something to decide",
  description:
    "An open-source personal stock assistant that runs on your own computer. You talk to it, it writes the plan, plain code watches the price, and it asks you before it acts unless you say otherwise. Simulated accounts only.",
  alternates: { canonical: "https://trading.all-path.com" }
};

const GITHUB = "https://github.com/dukesky/allpath-trading-agent";
const PAPER = "https://arxiv.org/abs/2610.26662";
const GAME = "/trading/game";
const PAPER_PDF = "/trading/allpath-paper-ai4f-2026.pdf";
const CONTACT_EMAIL = "0tianzhang0@gmail.com";

/* How an order happens on the default setting (`confirm`). `auto` strategies
   skip the human node; the text under the pipeline says so. */
const PIPELINE = [
  { label: "rule fires", detail: "price < 150 in a strategy you approved", who: "sentinel" },
  { label: "agent researches", detail: "reads the chart, your memory, the thesis", who: "agent" },
  { label: "card arrives", detail: "the order, the trigger, and what the agent thinks", who: "agent" },
  { label: "you decide", detail: "on the web or in Telegram", who: "you" },
  { label: "risk gate", detail: "deterministic caps — cannot be bypassed", who: "code" },
  { label: "simulated order", detail: "practice account or Alpaca paper", who: "broker" }
] as const;

const PILLARS = [
  {
    eyebrow: "Watching",
    title: "Agree on the plan once. Plain code watches the price.",
    body:
      "A strategy is a short written plan: why you own it, where to add, where to get out. Its rules are checked every hour while the market is open (or as often as you set) by ordinary code, with no AI model and no model cost. The nearest level and the last time a rule fired are on one page.",
    shot: "strategies",
    alt: "Strategies page: three sample strategies with who decides, price, weight against target, nearest level and last fire."
  },
  {
    eyebrow: "Talking",
    title: "Tell it what you think. It does the homework.",
    body:
      "Ask why it proposed something, what your riskiest position is, or for a plan on a stock you have been thinking about. It works in the browser and in Telegram with the same memory, which you can open and read. Bring your own model: OpenRouter, OpenAI, Anthropic, or a free local one.",
    shot: "chat",
    alt: "Agent page: the agent lists the two things waiting for a decision, with holdings and the waiting cards beside the chat."
  },
  {
    eyebrow: "Every night",
    title: "After the close, it checks the day against each plan.",
    body:
      "It reviews fills, prices and triggers, writes down what it learned, and proposes a change when a plan has drifted. You see the change line by line and decide whether it applies.",
    shot: "reviews",
    alt: "Action needed page: a triggered buy order, and a stop change proposed by the nightly review shown side by side."
  }
] as const;

const GUARANTEES = [
  ["Simulated accounts only", "Orders go to the built-in practice account or an Alpaca paper account. The risk gate refuses any other broker."],
  ["It asks, unless you say otherwise", "New strategies wait for your Approve. You can set one to auto; the agent cannot, and a 15% drawdown puts every auto strategy back to asking."],
  ["Risk gate in code", "Position caps and daily limits are deterministic Python the LLM cannot reach around. Every order goes through them, auto strategies included; selling to cut a loss is never blocked by a size cap."],
  ["Strategy edits are diffs", "Chat drafts and reflection proposals land as side-by-side diffs. By default they apply only after you approve them."],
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

const DEMO_COMMAND = "uvx --from git+https://github.com/dukesky/allpath-trading-agent allpath-trade demo";

const STEPS = [
  {
    title: "Look around first (no account, no key)",
    hint: "Opens a sample portfolio in your browser, already signed in: a rule has just fired and an order is waiting. Needs only uv.",
    code: DEMO_COMMAND,
    links: [{ label: "Install uv", href: "https://docs.astral.sh/uv/getting-started/installation/" }]
  },
  {
    title: "Start your own",
    hint: "The first run downloads what it needs, then opens the app in your browser. Keep the terminal window open while you use it.",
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
    <main
      className="min-h-screen bg-[#f8f1e4] bg-cover bg-fixed bg-top text-slate-950"
      style={{ backgroundImage: "url('/home-cream-bg.svg')" }}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <Header />

        {/* ── Hero: cream frame, product in its own dark world ─────────────── */}
        <section className="mt-2 grid items-center gap-10 rounded-[2rem] border border-[#eadfcf] bg-white/65 px-6 py-10 shadow-[0_24px_80px_rgba(96,72,32,0.10)] backdrop-blur lg:grid-cols-[1.05fr_1.25fr] lg:px-12 lg:py-14">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.28em] text-primary">
              AllPath · Trading Agent
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3rem]">
              It watches your stocks all day.
              <br />
              <span className="text-slate-500">It only bothers you when there&apos;s something to decide.</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-700 sm:text-lg">
              A personal stock assistant that runs on your own computer. You talk to it, it writes
              the plan, and when a rule fires it tells you why and asks what you want to do. Open
              source, simulated accounts only.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-primary"
                href={GITHUB}
              >
                <GitHubMark /> View on GitHub
              </a>
              <a
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition hover:border-primary hover:text-primary"
                href="#quick-start"
              >
                Try it in one command
              </a>
              <Link
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/40 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800 transition hover:border-emerald-600"
                href="/trading/journal"
              >
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60"></span><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600"></span></span>
                Live journal
              </Link>
              <a
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition hover:border-primary hover:text-primary"
                href={PAPER}
              >
                Read the paper (arXiv)
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-600">Paper accepted to the AI4F workshop at ACM ICAIF 2026 · <a className="underline-offset-2 hover:underline" href={PAPER_PDF}>PDF</a></p>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <div>
                <dt>Account</dt>
                <dd className="mt-1 text-sm normal-case tracking-normal text-slate-900">Simulated only</dd>
              </div>
              <div>
                <dt>Models</dt>
                <dd className="mt-1 text-sm normal-case tracking-normal text-slate-900">OpenRouter · OpenAI · Anthropic</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd className="mt-1 text-sm normal-case tracking-normal text-slate-900">Python · SQLite</dd>
              </div>
            </dl>
          </div>

          <figure className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-800/60 bg-[#14151a] shadow-[0_30px_90px_rgba(16,23,39,0.35)]">
              <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="ml-3 font-mono text-[11px] text-white/40">localhost — Desk</span>
              </div>
              <video
                aria-label="NVDA falls through the add level on the chart, an order card appears with the agent's reasons, the user presses Approve, and the fill shows up on the chart. All figures are demo data."
                autoPlay
                className="h-auto w-full"
                controls
                height={900}
                loop
                muted
                playsInline
                poster="/trading/v2/desk-tour-poster.jpg"
                preload="metadata"
                src="/trading/v2/desk-tour.mp4"
                width={1600}
              />
            </div>
            <figcaption className="mt-3 text-center font-mono text-[11px] text-slate-500">
              demo data — not a real account
            </figcaption>
          </figure>
        </section>

        {/* ── Mini-game: Bagholder Simulator (static build from dukesky/allpath-trading-game) ── */}
        <section className="mt-8 grid items-center gap-6 overflow-hidden rounded-[2rem] border-[3px] border-[#2b1d14] bg-[#ffd166] p-5 shadow-[6px_6px_0_#2b1d14] sm:grid-cols-[1.1fr_1fr] sm:p-8">
          <a className="block overflow-hidden rounded-2xl border-[3px] border-[#2b1d14] bg-[#f8f1e4]" href={GAME}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Cartoon: a nervous leek trader at a desk while a whale in a suit holds a sickle behind it"
              className="aspect-video h-auto w-full object-cover"
              height={540}
              loading="lazy"
              src="/trading/game/art/hero.webp"
              width={960}
            />
          </a>
          <div className="text-[#2b1d14]">
            <p className="text-sm font-semibold">Free mini-game · 3 minutes</p>
            <h3 className="mt-1 text-3xl font-black tracking-tight">Bagholder Simulator 🥬</h3>
            <p className="mt-3 leading-7">
              Trade through a real market crash or rally with the dates hidden. Buy, sell or hold each round,
              then see the year and whether you beat a rules robot that never panics. English and 中文.
            </p>
            <a
              className="mt-5 inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#2b1d14] bg-[#ff6b35] px-6 py-3 font-bold text-white shadow-[4px_4px_0_#2b1d14] transition active:translate-x-1 active:translate-y-1 active:shadow-none"
              href={GAME}
            >
              Play the game
            </a>
          </div>
        </section>

        {/* ── Signature: the pipeline ────────────────────────────────────────── */}
        <section className="mt-8 rounded-[2rem] border border-[#eadfcf] bg-white/70 px-6 py-10 backdrop-blur lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-500">How an order happens</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Six steps. By default, one of them is you.
          </h3>
          <ol className="mt-8 grid gap-3 md:grid-cols-6">
            {PIPELINE.map((step, i) => {
              const you = step.who === "you";
              return (
                <li
                  key={step.label}
                  className={`relative rounded-2xl border p-4 ${
                    you
                      ? "border-primary bg-primary/[0.06] shadow-[0_0_0_4px_rgba(9,88,217,0.10)]"
                      : "border-slate-200 bg-white/80"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    <span>{step.who}</span>
                    {i < PIPELINE.length - 1 && (
                      <span aria-hidden className="hidden text-slate-300 md:inline">→</span>
                    )}
                  </div>
                  <p className={`mt-2 text-sm font-semibold ${you ? "text-primary" : "text-slate-900"}`}>
                    {step.label}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{step.detail}</p>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-600">
            This is the default setting, <code className="font-mono text-xs">confirm</code>: the order
            waits until you answer. You choose per strategy.{" "}
            <code className="font-mono text-xs">notify</code> only tells you.{" "}
            <code className="font-mono text-xs">auto</code> skips your step: the rule places the
            simulated order through the same risk gate, some rules after a quick go-or-skip check by
            a model, and you get a receipt. Only you can switch a
            strategy to <code className="font-mono text-xs">auto</code>, and the agent you chat with
            cannot place an order on its own.
          </p>
        </section>

        {/* ── Three pillars ──────────────────────────────────────────────────── */}
        <section className="mt-8 space-y-6">
          {PILLARS.map((p, i) => (
            <article
              key={p.eyebrow}
              className={`grid items-center gap-8 rounded-[2rem] border border-[#eadfcf] bg-white/70 p-6 backdrop-blur lg:grid-cols-2 lg:p-10 ${
                i % 2 === 1 ? "lg:[&>figure]:order-first" : ""
              }`}
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">{p.eyebrow}</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{p.title}</h3>
                <p className="mt-4 text-base leading-7 text-slate-700">{p.body}</p>
              </div>
              <figure className="overflow-hidden rounded-2xl border border-slate-800/60 bg-[#14151a] shadow-[0_20px_60px_rgba(16,23,39,0.25)]">
                <Image
                  alt={p.alt}
                  className="h-auto w-full"
                  height={900}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  src={`/trading/v2/${p.shot}.png`}
                  width={1440}
                />
              </figure>
            </article>
          ))}
        </section>

        {/* ── Guarantees ────────────────────────────────────────────────────── */}
        <section className="mt-8 rounded-[2rem] bg-[#101727] px-6 py-12 text-slate-100 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-400">What it will not do</p>
          <h3 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Built for the boring failure modes. No real money, no way around the limits.
          </h3>
          <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {GUARANTEES.map(([title, body]) => (
              <li key={title} className="border-t border-white/10 pt-4">
                <p className="font-mono text-sm text-white">{title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Quick start ───────────────────────────────────────────────────── */}
        <section
          id="quick-start"
          className="mt-8 scroll-mt-24 rounded-[2rem] border border-[#eadfcf] bg-white/70 px-6 py-10 backdrop-blur lg:px-12"
        >
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-500">Quick start</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Try it in one command. Set it up in ten minutes.
          </h3>

          {/* One-prompt setup: paste into a coding agent, get a dashboard. */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#14151a]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                  Or: one prompt, zero steps
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Using Claude Code, Codex, Cursor — any coding agent? Paste this and it does the
                  setup for you.
                </p>
              </div>
              <CopyButton text={AGENT_PROMPT} />
            </div>
            <pre className="max-h-72 min-w-0 overflow-y-auto whitespace-pre-wrap break-words px-5 py-4 font-mono text-[12px] leading-6 text-slate-300">
              {AGENT_PROMPT}
            </pre>
            <p className="border-t border-slate-800 px-5 py-3 text-xs leading-5 text-slate-500">
              Your API keys never touch the agent chat — the app&apos;s own setup wizard collects
              them locally afterwards. Prefer doing it by hand? The steps are below.
            </p>
          </div>

          <ol className="mt-8 space-y-4">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="grid gap-4 rounded-2xl border border-slate-200 bg-white/85 p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8 lg:p-6"
              >
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-base font-semibold text-slate-900">{s.title}</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{s.hint}</p>
                  {s.links.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.links.map((l) => (
                        <a
                          key={l.href}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-primary hover:text-primary"
                          href={l.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {l.label} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <pre className="min-w-0 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-[#14151a] p-4 font-mono text-[12.5px] leading-6 text-slate-200">
                  {s.code}
                </pre>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Full setup, the strategy YAML reference, and every safety note are in the{" "}
            <a className="font-medium text-primary underline-offset-2 hover:underline" href={`${GITHUB}#readme`}>
              README
            </a>{" "}
            (English and Chinese). Orders only ever go to a simulated account: the risk gate refuses any
            other broker.
          </p>
        </section>

        {/* ── Gallery ───────────────────────────────────────────────────────── */}
        <section className="mt-8 rounded-[2rem] border border-[#eadfcf] bg-white/70 px-6 py-10 backdrop-blur lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-500">More of the UI</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["strategy_detail", "One strategy: chart, thesis, rules with their state, version history, and a box to ask for a change."],
              ["desk", "The Desk: account, performance against the index, chart with your levels, what needs a decision, and the chat."],
              ["timeline", "Timeline: every rule fire, order, proposal, nightly review and memory change, in order."]
            ].map(([shot, alt]) => (
              <figure key={shot} className="overflow-hidden rounded-2xl border border-slate-800/60 bg-[#14151a]">
                <Image alt={alt} className="h-auto w-full" height={900} sizes="(min-width: 1024px) 400px, 100vw" src={`/trading/v2/${shot}.png`} width={1440} />
                <figcaption className="px-3 py-2 text-[11px] leading-5 text-slate-400">{alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ── Footer ────────────────────────────────────────────────────────── */}
        <footer className="mt-10 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/88 px-5 py-5 text-sm text-slate-600 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <p>
            AllPath Trading Agent is an open-source project by the team behind{" "}
            <Link className="font-medium text-slate-900 hover:text-primary" href="/">
              AllPath
            </Link>
            . Not investment advice. Simulated accounts only.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a className="hover:text-primary" href={GITHUB}>
              GitHub
            </a>
            <a className="hover:text-primary" href={`${GITHUB}/blob/main/CHANGELOG.md`}>
              Changelog
            </a>
            <a className="hover:text-primary" href={PAPER}>
              Paper
            </a>
            <a className="hover:text-primary" href={`mailto:${CONTACT_EMAIL}`}>
              Contact
            </a>
            <a className="hover:text-primary" href="https://tianzhang.all-path.com">
              Built by Tian Zhang
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}

function Header() {
  return (
    <header className="sticky top-4 z-20 mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/88 px-4 py-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Link className="relative h-12 w-12 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm" href="/">
          <Image alt="AllPath logo" className="object-contain" fill sizes="48px" src="/allpath-logo-mark.png" />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">Trading Agent</h1>
            <span className="rounded-full border border-slate-300 bg-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-slate-600">
              open source
            </span>
          </div>
          <p className="text-sm text-slate-600">
            by{" "}
            <Link className="hover:text-primary" href="/">
              AllPath
            </Link>
          </p>
        </div>
      </div>
      <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
        <a className="transition hover:text-primary" href="#quick-start">
          Quick start
        </a>
        <Link className="transition hover:text-primary" href="/trading/journal">
          Live journal
        </Link>
        <Link className="transition hover:text-primary" href="/trading/blog">
          Blog
        </Link>
        <a className="transition hover:text-primary" href={GAME}>
          🥬 Game
        </a>
        <a className="transition hover:text-primary" href={PAPER}>
          Paper
        </a>
        <Link className="transition hover:text-primary" href="/">
          AllPath
        </Link>
        <a className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-white transition hover:bg-primary" href={GITHUB}>
          <GitHubMark /> GitHub
        </a>
      </nav>
    </header>
  );
}

function GitHubMark() {
  return (
    <svg aria-hidden className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
