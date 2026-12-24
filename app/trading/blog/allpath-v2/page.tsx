import Image from "next/image";
import type { Metadata } from "next";
import { TRADING_DEMO_COMMAND, TRADING_REPO, TRADING_URL } from "@/lib/siteLinks";
import { getTradingBlogPost } from "@/lib/tradingBlog";
import { SETS, type Screen } from "@/lib/tradingScreens";
import { A, BlogPostShell, Code, Figure, H2, P, postMetadata, Terminal } from "../BlogChrome";

const post = getTradingBlogPost("allpath-v2")!;

const START = `git clone https://github.com/dukesky/allpath-trading-agent.git
cd allpath-trading-agent
uv run allpath-trade start`;

/* The screens as of the December 23 update, whatever the product pages show later. */
const SCREENS = SETS.v3;

const CHANGES = [
  ["Home page", "Account figures and a list of strategies", "The Desk: account, holdings, decisions and chat on one screen"],
  ["Stock charts", "None", "Every stock, with the price levels from your rules"],
  ["Getting started", "Broker paper-account keys needed for simulated orders", "Built-in practice account, no broker"],
  ["Your own limits", "Built-in safety limits only", "Stock purchases are also checked against your written plan*"],
  ["After you say no", "The nightly review could propose the same change again", "It waits at least 30 days, unless it has new facts*"],
  ["How you did", "Account value over time", "Also total return, next to the S&P 500 and Nasdaq 100"],
  ["Who decides", "Ask for a change in chat, then approve it", "A setting on each strategy"],
  ["Its memory", "Read only", "Correct or delete its notes"],
  ["History", "Nightly reports", "Also a timeline you can search"]
] as const;

export const metadata: Metadata = postMetadata(post, {
  url: `${TRADING_URL}${SCREENS.tour.poster}`,
  width: SCREENS.tour.width,
  height: SCREENS.tour.height,
  alt: "The Desk with sample data"
});

function Shot({ screen, alt, caption }: { screen: Screen; alt: string; caption: string }) {
  return (
    <Figure caption={caption}>
      <a href={screen.src}>
        <Image
          alt={alt}
          className="h-auto w-full rounded-[10px]"
          height={screen.height}
          sizes="(min-width: 640px) 704px, 100vw"
          src={screen.src}
          width={screen.width}
        />
      </a>
    </Figure>
  );
}

export default function Post() {
  return (
    <BlogPostShell post={post}>
      <P>
        AllPath is a stock assistant that runs on your own computer. You tell it what you think about a stock and it
        drafts a plan: why to own it, where to buy more, where to get out. Once you approve the plan and switch it on,
        it checks the price every hour while the market is open and comes to you when there is something to decide.
      </P>
      <P>
        V1 could already do that, but you had to go looking for things, and you needed keys from a broker to place
        even simulated orders. V2 fixes both and adds a few things V1 did not have.
      </P>

      <H2>How big is the change?</H2>
      <P>
        Nearly everything you see is new. The core underneath is the same: plain code still checks your rules, every
        order still has to pass fixed safety limits, and it still trades simulated accounts only.
      </P>
      <Figure caption="V1 and V2 side by side. * On for a new install that starts with the practice account; otherwise you turn it on.">
        <table className="w-full border-collapse text-[14px] leading-[1.45] sm:text-[16px]">
          <caption className="sr-only">What changed from V1 to V2</caption>
          <thead>
            <tr className="border-b border-rule text-left text-[14px] text-quiet">
              <td className="py-2 pr-3" />
              <th className="w-[34%] py-2 pr-3" scope="col">V1</th>
              <th className="w-[42%] py-2" scope="col">V2</th>
            </tr>
          </thead>
          <tbody>
            {CHANGES.map(([what, before, now]) => (
              <tr key={what} className="border-b border-rule/60 align-top last:border-0">
                <th className="py-3 pr-3 text-left font-semibold" scope="row">{what}</th>
                <td className="py-3 pr-3 text-quiet">{before}</td>
                <td className="py-3">{now}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Figure>

      <Figure caption="V1: the old home page. Orders and the chat were on other pages. Sample data.">
        <Image
          alt="The V1 dashboard with sample data: three account figures and an equity chart, with positions and strategies further down."
          className="aspect-[8/5] w-full rounded-[10px] object-cover object-top"
          height={2360}
          sizes="(min-width: 640px) 704px, 100vw"
          src="/trading/dashboard-dark.png"
          width={2560}
        />
      </Figure>
      <Shot
        alt={SCREENS.desk.alt}
        caption="V2: the Desk. Sample data from the demo."
        screen={SCREENS.desk}
      />

      <H2>One screen for the whole decision</H2>
      <P>
        The Desk shows your account and holdings in the middle, and what is waiting for you on the right. Pick a stock
        to see its chart, with the levels from your plan drawn on it. An order card says what would be bought or sold,
        which rule fired, and what the agent thinks. Press Approve or Reject, or open the chat beside it and ask.
        After you approve, the card says what really happened: filled, partly filled, or not placed and why.
      </P>
      <Figure caption="A price falls through the buy level, an order card appears, and the fill lands on the chart. Recorded from the demo, with sample data.">
        <video
          aria-label={SCREENS.tour.label}
          className="h-auto w-full rounded-xl"
          controls
          height={SCREENS.tour.height}
          muted
          playsInline
          poster={SCREENS.tour.poster}
          preload="none"
          src={SCREENS.tour.video}
          width={SCREENS.tour.width}
        />
      </Figure>

      <H2>Start without a broker</H2>
      <P>
        Connect an AI model, choose how much pretend money to begin with, and answer seven short questions, or skip
        them. It suggests a short list and drafts a first strategy for you to approve. An Alpaca paper account still
        works, but it is optional.
      </P>

      <H2>It holds you to your own plan</H2>
      <P>
        Your answers become a written plan: how much one stock may take, how much cash to keep, how big a loss you
        could sit through. Once you accept it, each stock purchase waiting for your approval is checked against it,
        and the card tells you if it breaks a limit. This is arithmetic, not an AI opinion. Sales and options are not
        checked against these limits.
      </P>

      <H2>It remembers, and you can correct it</H2>
      <P>
        The nightly review now reads what you turned down, and why if you said. With Telegram connected you also get a
        short brief each weekday evening. If it has noted something wrong about you or a stock, you can fix or delete
        that note on the Memory page.
      </P>

      <H2>What has not changed</H2>
      <P>
        It trades simulated accounts only. Orders go to the built-in practice account or to an Alpaca paper
        account, and the risk check refuses any other broker. By default every strategy asks before it places an
        order. You can set one to only alert you, or to run by itself and send you a receipt; the agent cannot switch
        that on for itself.
      </P>
      <P>
        It does not predict prices. It can also be wrong, which is why its reasons are on the card and its memory
        is kept in files you can open.
      </P>
      <P>
        Some limits to know about: it covers US stocks, and the web pages are in English. On a new practice
        install the chat answers in the language you write in; elsewhere, set <Code>AGENT_LANGUAGE=auto</Code>.
        There is no phone app yet. The pages fit a phone browser if you run it with <Code>serve</Code> on your own
        network, and Telegram can carry the messages once you connect it.
      </P>

      <H2>Try it</H2>
      <P>
        The demo needs no account and no AI key. Install{" "}
        <A href="https://docs.astral.sh/uv/getting-started/installation/">uv</A>, then run:
      </P>
      <Terminal>{TRADING_DEMO_COMMAND}</Terminal>
      <P>It opens in your browser with a sample portfolio and an order waiting for your answer. It does not include the plan checks; those need your own setup:</P>
      <Terminal>{START}</Terminal>
      <P>
        Already running AllPath? Pull the latest version and restart. The new screens are there right away. The
        plan checks, briefs and other changes to how it behaves are on for a new install set up with the
        practice account. On existing installs, and on any that use Alpaca keys, they are off until you turn
        them on. They are listed in{" "}
        <A href={`${TRADING_REPO}/blob/main/docs/advanced-setup.md#advisor-features`}>Advanced setup</A>.
      </P>
      <P>
        AllPath is free and open source under the MIT license. If something confuses you in the first ten minutes,{" "}
        <A href={`${TRADING_REPO}/issues`}>open an issue</A>. That is the feedback we can use most.
      </P>
    </BlogPostShell>
  );
}
