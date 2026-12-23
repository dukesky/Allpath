import type { ReactNode } from "react";
import type { Metadata } from "next";
import CodeBlock from "../_site/CodeBlock";
import PathSteps from "../_site/PathSteps";
import SiteLink from "../_site/SiteLink";
import SiteShell, { Section, type NavItem } from "../_site/SiteShell";
import { pageMetadata } from "@/lib/pageMetadata";
import { AGENT_REPO, AGENT_URL, CONTACT_EMAIL, SITE_URL, TRADING_URL } from "@/lib/siteLinks";

export const metadata: Metadata = pageMetadata({
  title: "AllPath Personal Agent: a local agent that teaches itself to you",
  description:
    "A personal agent that runs on your machine and introduces its own capabilities one at a time: connect a model in conversation, link Telegram, schedule a daily briefing. Side effects wait for your approval, and secrets stay out of the model's context.",
  url: AGENT_URL
});

const NAV: readonly NavItem[] = [
  { label: "Quick start", href: "#quick-start" },
  { label: "Trading Agent", href: `${TRADING_URL}/`, wideOnly: true },
  { label: "GitHub", href: AGENT_REPO, wideOnly: true }
];

const FACTS = [
  ["Runs", "On your machine"],
  ["Models", "Claude, OpenAI, Gemini, Grok"],
  ["Built with", "Python and SQLite"]
] as const;

/* The curriculum ladder is the product's actual state machine — the page's
   structural sequence is real, not decoration. */
const LADDER = [
  ["unseen", "you haven't met it yet"],
  ["offered", "suggested once, after your answer"],
  ["tried", "you expressed the intent"],
  ["succeeded", "verified by a real execution"],
  ["habitual", "used three times, never taught again"]
] as const;

const SURFACES = [
  {
    title: "The launch card",
    body:
      "Every start shows exactly one next step, chosen from what you haven't learned yet. Finish it, or dismiss it, and the card moves on. It never repeats a lesson you've completed."
  },
  {
    title: "The composer hint",
    body:
      "A quiet one-liner beside the input: the next capability worth trying, phrased as something you can type right now. It advances the moment you connect a channel mid-session."
  },
  {
    title: "The NEXT card",
    body:
      "After an answer, never instead of one: at most one suggestion per session, with cross-session cooldowns. Decline it and it stays declined."
  }
] as const;

const PATH = [
  {
    label: "Connect a model",
    detail: "In conversation; the API key is hidden and verified before saving",
    who: "In the chat"
  },
  {
    label: "Connect Telegram",
    detail: "A four-step guided flow; the bot answers you minutes later",
    who: "In the chat"
  },
  {
    label: "Create an automation",
    detail: "Say it in Telegram; delivery preselects this conversation",
    who: "In the chat"
  },
  {
    label: "The briefing arrives",
    detail: "Next morning, in your pocket, from your own machine",
    who: "On your phone"
  }
] as const;

const GUARANTEES = [
  [
    "Evidence, not vibes",
    "The curriculum advances only on verified execution records: a lesson counts as learned when the tool actually ran, never because a tip was shown."
  ],
  [
    "Every side effect waits",
    "Writing files, running commands, clicking pages: side-effecting tools ask first, with the exact bounded arguments in the approval panel."
  ],
  [
    "Secrets never meet the model",
    "API keys and bot tokens go through hidden input into a local secret store. They never enter conversation history, model context, or logs."
  ],
  [
    "Public internet only",
    "The browser and web lookup refuse local and private addresses, on the first request and on every redirect hop."
  ],
  [
    "Unattended runs can't go rogue",
    "Scheduled jobs keep side-effect tools denied. A denied request marks the run “needs attention” instead of failing silently."
  ],
  [
    "Yours, inspectably",
    "Python, SQLite, and plain TOML in ~/.allpath-agent. Only the model, channel and web requests you set up leave it."
  ]
] as const;

const STEPS = [
  {
    title: "Install",
    hint: "One line. The installer manages Python and a private virtualenv, then opens your first conversation. No API key is needed to look around.",
    code: "curl -fsSL https://raw.githubusercontent.com/dukesky/allpath-agent/main/scripts/install.sh | sh",
    copy: true
  },
  {
    title: "Connect a model, in the chat",
    hint: "Say it instead of configuring it. Use a Claude Code or Codex account you already have, or an API key from Anthropic, OpenAI, Gemini, or Grok. Keys are entered hidden and verified before anything is saved.",
    code: "You> connect a model\n# guided picker → hidden key entry → verified → live"
  },
  {
    title: "Connect Telegram",
    hint: "A four-step guided flow around the official BotFather. Message your bot once afterwards so it becomes a delivery destination.",
    code: "You> connect Telegram\n# BotFather → username → hidden token → verified\nallpath-agent gateway   # start answering from your phone"
  },
  {
    title: "Schedule your briefing",
    hint: "From the terminal or straight from Telegram. The agent collects what's missing, echoes the full plan, and saves only after you confirm.",
    code: "You> create automation\n# name → task → schedule (0 7 * * *) → timezone → confirm\n# delivery: telegram · this conversation"
  },
  {
    title: "Let it run",
    hint: "Install the gateway as a background service and the briefing shows up every morning, with no terminal window open.",
    code: "allpath-agent gateway install\nallpath-agent gateway status",
    copy: true
  }
] as const;

export default function AgentPage() {
  return (
    <SiteShell
      footer={{
        note: (
          <p>
            AllPath Personal Agent is a project by the team behind{" "}
            <SiteLink className="underline underline-offset-4" href={`${SITE_URL}/`}>
              AllPath
            </SiteLink>
            . It runs on your machine, with your keys, under your approval.
          </p>
        ),
        links: [
          { label: "GitHub", href: AGENT_REPO },
          { label: "Changelog", href: `${AGENT_REPO}/blob/main/CHANGELOG.md` },
          { label: "Trading Agent", href: `${TRADING_URL}/` },
          { label: "Contact", href: `mailto:${CONTACT_EMAIL}` }
        ]
      }}
      nav={NAV}
      product={{ name: "Personal Agent", href: `${AGENT_URL}/` }}
    >
      <section className="site-wrap grid items-center gap-12 pb-section pt-4 lg:grid-cols-[6fr_6fr] lg:gap-16 lg:pt-10">
        <div>
          <p className="text-quiet">Developer preview</p>
          <h1 className="site-h1 mt-2">A personal agent that teaches itself to you.</h1>
          <p className="site-lede mt-6">
            Most agents hand you fifty tools and a manual. AllPath starts as a plain chat and introduces one capability
            at a time, when your own messages show you&apos;re ready for it, and only until you&apos;ve actually used it.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-[26px] gap-y-2">
            <a className="site-btn" href="#quick-start">
              First briefing by tomorrow
            </a>
            <a className="site-link" href={AGENT_REPO}>
              View on GitHub
            </a>
          </div>
          <dl className="mt-9 max-w-[30em] text-[16px]">
            {FACTS.map(([term, value]) => (
              <div key={term} className="flex justify-between gap-6 border-t border-rule py-2.5">
                <dt className="shrink-0 text-quiet">{term}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="min-w-0">
          {/* Recreated from the app: panel names and the NEXT card are its own wording. */}
          <div className="overflow-hidden rounded-[14px] bg-ink font-mono text-[13px] leading-relaxed">
            <div className="space-y-3 px-4 py-4 text-slate-300">
              <TermPanel tone="user" label="YOU">
                <span className="text-sky-300">❯</span> send me a news briefing every morning at 7
              </TermPanel>
              <p className="pl-1 text-[12px] text-slate-400">● create_automation · guided flow</p>
              <TermPanel tone="agent" label="ALLPATH · SETUP">
                Please confirm this automation:
                <br />• Morning brief — every day, 7:00 America/Los_Angeles
                <br />• Delivered to: telegram · this conversation
              </TermPanel>
              <TermPanel tone="user" label="YOU">
                <span className="text-sky-300">❯</span> confirm
              </TermPanel>
              <TermPanel tone="agent" label="ALLPATH · SETUP">
                Saved. Next run: tomorrow 07:00.
              </TermPanel>
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/[0.07] px-3 py-2 text-emerald-300">
                <p className="text-[12px] text-emerald-400/80">
                  NEXT · workspace_files
                </p>
                <p className="mt-1 text-[13px] text-emerald-200/90">
                  Start Allpath in a project folder and ask it to explain the codebase.
                </p>
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-[15px] text-quiet">
            How it looks in the terminal: panels, activity lines, one NEXT card.
          </figcaption>
        </figure>
      </section>

      <Section tone="white">
        <h2 className="site-h2 max-w-[17em]">
          It keeps a curriculum of itself, and tracks what you&apos;ve actually learned.
        </h2>
        <p className="mt-6 max-w-[44em] text-quiet">
          Sixteen capabilities, each with prerequisites and a lifecycle. Progress moves on deterministic evidence (a
          tool that really executed, a channel that really verified), so the agent knows the difference between “I
          showed you a tip” and “you can do this now.”
        </p>
        <ol className="mt-10 grid gap-x-8 md:grid-cols-5">
          {LADDER.map(([state, gloss], i) => (
            <li key={state} className="border-t border-rule py-3.5">
              <p className="font-head text-[21px] font-semibold tracking-[-0.02em]">
                {i + 1}. {state}
              </p>
              <p className="mt-1 text-[16px] leading-[1.4] text-quiet">{gloss}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid gap-x-12 gap-y-9 md:grid-cols-3">
          {SURFACES.map((surface) => (
            <article key={surface.title}>
              <h3 className="text-[23px] leading-tight">{surface.title}</h3>
              <p className="mt-2 text-[17px] leading-[1.5] text-quiet">{surface.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 max-w-[44em] font-medium">
          Dismiss any lesson once and it stays dismissed. Nothing curriculum-related ever enters model context.
        </p>
      </Section>

      <Section>
        <h2 className="site-h2 max-w-[14em]">Four conversations. Tomorrow morning it&apos;s just there.</h2>
        <PathSteps steps={PATH} />
        <p className="mt-10 max-w-[46em] text-quiet">
          Every step happens inside the conversation: no config files, no dashboard scavenger hunt. The whole path is
          covered by a deterministic end-to-end test against fake transports, and it&apos;s the same sequence the launch
          card walks you through.
        </p>
      </Section>

      <Section tone="ink">
        <h2 className="site-h2 max-w-[15em]">The safety model is part of the product, not the disclaimer.</h2>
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
        <h2 className="site-h2 max-w-[13em]">From nothing to a morning briefing, in five steps.</h2>
        <ol className="mt-12">
          {STEPS.map((step, i) => (
            <li key={step.title} className="grid gap-5 border-t border-rule py-7 lg:grid-cols-[5fr_7fr] lg:gap-16">
              <div>
                <h3 className="text-[23px] leading-tight">
                  {i + 1}. {step.title}
                </h3>
                <p className="mt-2 max-w-[34em] text-[16px] leading-[1.5] text-quiet">{step.hint}</p>
              </div>
              <CodeBlock className="self-start" copy={"copy" in step ? step.code : undefined} copyLabel="Copy command">
                {step.code}
              </CodeBlock>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[46em] text-quiet">
          Developer preview: expect sharp edges. 300 automated tests and an honest changelog travel with it.
        </p>
      </Section>
    </SiteShell>
  );
}

function TermPanel({
  tone,
  label,
  children
}: {
  tone: "user" | "agent";
  label: string;
  children: ReactNode;
}) {
  const border = tone === "user" ? "border-sky-500/30" : "border-slate-600/50";
  const labelColor = tone === "user" ? "text-sky-400/90" : "text-slate-400";
  return (
    <div className={`rounded-lg border ${border} bg-white/[0.02] px-3 py-2`}>
      <p className={`text-[12px] ${labelColor}`}>{label}</p>
      <p className="mt-1 text-[13px] text-slate-200">{children}</p>
    </div>
  );
}
