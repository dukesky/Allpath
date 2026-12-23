import type { Metadata } from "next";
import SiteLink from "../_site/SiteLink";
import SiteShell, { Section, type NavItem } from "../_site/SiteShell";
import { pageMetadata } from "@/lib/pageMetadata";
import { SITE_URL } from "@/lib/siteLinks";

export const metadata: Metadata = pageMetadata({
  title: "About Group Chat (archived) | AllPath",
  description:
    "Group Chat is the first AllPath project: several AI characters in one conversation. It is no longer developed and still open to try with your own OpenRouter key.",
  url: `${SITE_URL}/about`
});

const NAV: readonly NavItem[] = [
  { label: "Open Group Chat", href: `${SITE_URL}/chat` },
  { label: "Contact", href: `${SITE_URL}/contact`, wideOnly: true }
];

const FEATURES = [
  [
    "Round Table discussions",
    "Let multiple agents review the same prompt, react to prior discussion, and produce contrasting viewpoints in one shared thread."
  ],
  [
    "One-to-One mode",
    "Talk to a single agent directly, or address several of them selectively when you want narrower responses inside the same session."
  ],
  [
    "Story and persona groups",
    "Organize agents into reusable worlds, historical groups, or custom persona libraries so setup becomes fast and expressive."
  ],
  [
    "Files and images in context",
    "Upload text files and images into the conversation so agents can analyze the same material together instead of working from disconnected prompts."
  ]
] as const;

const TODAY_ITEMS = [
  "Round Table multi-agent conversations",
  "One-to-One mode with targeted agent mentions",
  "Story-based quick starts and reusable persona groups",
  "Image and file discussion inside chat",
  "A layout that works on a phone"
] as const;

export default function AboutPage() {
  return (
    <SiteShell nav={NAV} product={{ name: "Group Chat", href: `${SITE_URL}/about` }}>
      <section className="site-wrap pb-14 pt-4 lg:pb-20 lg:pt-10">
        <p className="text-quiet">Archived</p>
        <h1 className="site-h1 mt-2">About Group Chat</h1>
        <p className="site-lede mt-6">
          The first AllPath project. It is no longer developed, and still open to try with your own OpenRouter key.
        </p>
        <p className="mt-6 max-w-[42em]">
          Group Chat is a multi-agent discussion workspace. Instead of working with a single AI assistant, one user can
          bring multiple AI agents into the same conversation, assign them different roles or personalities, and compare
          how they reason through the same problem.
        </p>
        <p className="mt-4 max-w-[42em]">
          The goal was not just to get one answer faster. It was a better environment for analysis, brainstorming,
          disagreement, synthesis, and decision-making.
        </p>
      </section>

      <Section tone="white">
        <Block title="The problem">
          <p>
            Most AI products are built around one-to-one chat. That works for simple requests, but it breaks down when a
            problem needs multiple viewpoints, role-based reasoning, or structured comparison across different styles of
            thinking.
          </p>
          <p>
            Real work often looks more like a discussion than a single answer. Product planning, research, writing,
            teaching, and judgment-heavy decisions all benefit from contrast, challenge, and synthesis. Group Chat was
            designed around that reality.
          </p>
        </Block>
        <Block title="What Group Chat does">
          <dl className="grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {FEATURES.map(([title, body]) => (
              <div key={title}>
                <dt className="font-head text-[21px] font-semibold leading-tight tracking-[-0.02em]">{title}</dt>
                <dd className="mt-1.5 text-[17px] leading-[1.5] text-quiet">{body}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="Why we built it">
          <p>
            We believe AI interaction should move beyond one-user-one-agent chat. Many important decisions need multiple
            perspectives, productive disagreement, and deliberate synthesis. A single assistant is often too narrow a
            frame.
          </p>
          <p>
            Group Chat was an early step toward a more collaborative human-AI interface: one where reasoning can be
            distributed across roles, models, and viewpoints in a format that feels closer to a working group than a
            solo assistant.
          </p>
        </Block>
        <Block title="What works today">
          <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
            {TODAY_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Block>
        <div className="flex flex-wrap items-center gap-x-[26px] gap-y-2 border-t border-rule pt-9">
          <SiteLink className="site-btn" href={`${SITE_URL}/chat`}>
            Open Group Chat
          </SiteLink>
          <SiteLink className="site-link" href={`${SITE_URL}/contact`}>
            Contact
          </SiteLink>
        </div>
      </Section>
    </SiteShell>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-16 gap-y-4 border-t border-rule py-10 lg:grid-cols-[4fr_8fr]">
      <h2 className="text-[clamp(28px,2.7vw,40px)] leading-[1.08]">{title}</h2>
      <div className="max-w-[42em] space-y-4">{children}</div>
    </div>
  );
}
