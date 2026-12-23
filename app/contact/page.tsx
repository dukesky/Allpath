import type { Metadata } from "next";
import CopyButton from "../_site/CopyButton";
import SiteShell, { Section, type NavItem } from "../_site/SiteShell";
import { pageMetadata } from "@/lib/pageMetadata";
import { AGENT_URL, CONTACT_EMAIL, SITE_URL, TRADING_URL } from "@/lib/siteLinks";

export const metadata: Metadata = pageMetadata({
  title: "Contact | AllPath",
  description: "How to reach the people behind AllPath: early users, collaborators, and partners.",
  url: `${SITE_URL}/contact`
});

const NAV: readonly NavItem[] = [
  { label: "Projects", href: `${SITE_URL}/#products`, phoneOnly: true },
  { label: "Trading Agent", href: `${TRADING_URL}/`, wideOnly: true },
  { label: "Personal Agent", href: `${AGENT_URL}/`, wideOnly: true },
  { label: "PolarBear", href: `${SITE_URL}/#polarbear`, wideOnly: true }
];

const TOPICS = [
  ["Investment", "For investors interested in multi-agent AI interaction and future collaboration tools."],
  [
    "Product Collaboration",
    "For teams exploring integrations, co-building, or strategic collaboration around AI workspaces."
  ],
  ["Pilot Users", "For startups, researchers, and creators willing to test AllPath in real workflows."],
  [
    "Research Partnership",
    "For labs and institutions interested in multi-agent reasoning and human-AI interaction design."
  ]
] as const;

export default function ContactPage() {
  return (
    <SiteShell nav={NAV}>
      <section className="site-wrap pb-14 pt-4 lg:pb-20 lg:pt-10">
        <h1 className="site-h1">Contact &amp; Partnership</h1>
        <p className="site-lede mt-6">
          We are looking for early users, collaborators, and strategic partners who want to explore multi-agent AI
          workflows with us.
        </p>
        <h2 className="mt-12 text-[26px] leading-tight">Email</h2>
        <p className="mt-2 max-w-[38em] text-quiet">
          Tell us who you are, what you are working on, and how you would like to collaborate with AllPath.
        </p>
        <p className="mt-4 font-head text-[clamp(24px,3.4vw,44px)] font-medium tracking-[-0.03em]">
          <a className="underline decoration-2 underline-offset-[6px] hover:text-primary" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a className="site-btn" href={`mailto:${CONTACT_EMAIL}?subject=AllPath%20Partnership%20Inquiry`}>
            Send email
          </a>
          <CopyButton label="Copy email" text={CONTACT_EMAIL} />
        </div>
      </section>
      <Section tone="white">
        <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {TOPICS.map(([title, body]) => (
            <li key={title} className="border-t border-rule pt-4">
              <h2 className="text-[23px] leading-tight">{title}</h2>
              <p className="mt-2 max-w-[34em] text-quiet">{body}</p>
            </li>
          ))}
        </ul>
      </Section>
    </SiteShell>
  );
}
