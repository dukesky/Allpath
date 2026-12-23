import type { ReactNode } from "react";
import SiteShell, { type NavItem } from "../_site/SiteShell";
import SiteLink from "../_site/SiteLink";
import { CONTACT_EMAIL, PAPER_URL, SITE_URL, TIAN_URL, TRADING_REPO, TRADING_URL } from "@/lib/siteLinks";

/** Page frame of the Trading Agent pages: product page, journal, blog. */
export default function TradingShell({ children, note }: { children: ReactNode; note?: ReactNode }) {
  const nav: NavItem[] = [
    { label: "Quick start", href: `${TRADING_URL}/#quick-start`, wideOnly: true },
    { label: "Journal", href: `${TRADING_URL}/journal` },
    { label: "Blog", href: `${TRADING_URL}/blog` },
    { label: "Game", href: `${TRADING_URL}/game`, wideOnly: true },
    { label: "Paper", href: PAPER_URL, wideOnly: true },
    { label: "GitHub", href: TRADING_REPO, wideOnly: true }
  ];
  return (
    <SiteShell
      footer={{
        note: note ?? <DefaultNote />,
        links: [
          { label: "GitHub", href: TRADING_REPO },
          { label: "Changelog", href: `${TRADING_REPO}/blob/main/CHANGELOG.md` },
          { label: "Paper", href: PAPER_URL },
          { label: "Contact", href: `mailto:${CONTACT_EMAIL}` },
          { label: "Built by Tian Zhang", href: `${TIAN_URL}/` }
        ]
      }}
      nav={nav}
      product={{ name: "Trading Agent", href: `${TRADING_URL}/` }}
    >
      {children}
    </SiteShell>
  );
}

function DefaultNote() {
  return (
    <p>
      AllPath Trading Agent is an open-source project by the team behind{" "}
      <SiteLink className="underline underline-offset-4" href={`${SITE_URL}/`}>
        AllPath
      </SiteLink>
      . Not investment advice. Simulated accounts only.
    </p>
  );
}

/** Footer note of the journal and the blog. */
export const RECORD_NOTE = (
  <p>
    Built in the open:{" "}
    <a className="underline underline-offset-4" href={TRADING_REPO}>
      source on GitHub
    </a>
    . Paper account; past demo performance means nothing. Not investment advice.
  </p>
);
