import Image from "next/image";
import type { Metadata } from "next";
import { getTradingBlogPost } from "@/lib/tradingBlog";
import { A, BlogPostShell, Code, Figure, H2, P, Terminal } from "../BlogChrome";

const post = getTradingBlogPost("allpath-v2")!;
const GITHUB = "https://github.com/dukesky/allpath-trading-agent";

const DEMO = "uvx --from git+https://github.com/dukesky/allpath-trading-agent allpath-trade demo";

const START = `git clone https://github.com/dukesky/allpath-trading-agent.git
cd allpath-trading-agent
uv run allpath-trade start`;

export const metadata: Metadata = {
  title: `${post.title} | AllPath Trading Agent`,
  description: post.summary,
  alternates: { canonical: `https://trading.all-path.com/blog/${post.slug}` },
  openGraph: {
    title: post.title,
    description: post.summary,
    type: "article",
    publishedTime: post.date,
    images: ["https://trading.all-path.com/trading/v2/desk-tour-poster.jpg"]
  }
};

function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <Figure caption={caption}>
      <a href={src}>
        <Image
          alt={alt}
          className="h-auto w-full rounded-xl"
          height={1200}
          sizes="(min-width: 640px) 664px, 100vw"
          src={src}
          width={1920}
        />
      </a>
    </Figure>
  );
}

export default function Post() {
  return (
    <BlogPostShell post={post}>
      <P>
        You have a view on a stock. Turning that view into price levels, checking them every day, and
        remembering in three months why you bought it is the tedious part. AllPath is built to take over that part.
      </P>
      <P>
        You tell it what you think. It looks up prices and news and drafts a plan: a reason to own the stock,
        places to add, a place to get out. Once you approve the plan and switch it on, it checks those levels
        every hour while the market is open, or as often as you set. When a check finds one has been
        reached, it comes back to you with an order and its reasons.
      </P>
      <P>
        The first version could already do this, but you had to go looking for things: your account on one page,
        orders from rules on another, the chat on a third, and no price chart for a stock at all. To place
        simulated orders, you first had to get Alpaca paper keys. V2 is mostly about those two problems.
      </P>

      <Figure caption="18 seconds of the new home page: a price falls through the add level, an order card appears, and the fill lands on the chart. Recorded from the demo, with sample data.">
        <video
          aria-label="Screen recording of the Desk with sample data"
          className="h-auto w-full rounded-xl"
          controls
          height={900}
          muted
          playsInline
          poster="/trading/v2/desk-tour-poster.jpg"
          preload="none"
          src="/trading/v2/desk-tour.mp4"
          width={1600}
        />
      </Figure>

      <H2>Everything for one decision is on one screen</H2>
      <P>
        The home page is now called the Desk. Your account and holdings are on the left. The middle shows
        the stock you picked, with the plan&apos;s own levels drawn on the chart: where it would add, where
        it would stop, and where past orders filled. On the right are the things waiting for you, above the chat.
      </P>
      <Shot
        alt="The Desk with sample data: account and holdings on the left, an NVDA chart with add and stop levels in the middle, a waiting order and the chat on the right."
        caption="The Desk. Sample data from the demo."
        src="/trading/v2/desk.png"
      />
      <P>
        An order card says what would be bought or sold, which rule fired if one did, and what the agent makes of
        it. You press Approve or Reject. If something is unclear, you ask in the chat next to it.
      </P>
      <P>
        Your account can also be drawn against the S&amp;P 500 and the Nasdaq 100, or on the performance page
        against other tickers you type, so you can see how much of a good month was just the market.
      </P>

      <Shot
        alt="The Strategies page with sample data: each strategy with its weight against target, nearest price level and when a rule last fired."
        caption="Every strategy with its weight against target, the nearest level and the last time a rule fired. Sample data."
        src="/trading/v2/strategies.png"
      />

      <H2>You can start without a broker</H2>
      <P>
        A setup page now opens in your browser. You connect an AI model and choose how much pretend money to
        begin with. Then, in the chat, it asks seven short questions: how long you are investing for,
        what you hope for, how big a loss you could sit through, how much one stock may take of the account,
        how much cash to keep, what you own or follow, and how involved you want to be. You can skip them.
      </P>
      <P>
        It then suggests a short list, drafts a first strategy for the stock you pick, and writes your answers up
        as a plan. Nothing is saved until you accept it, and a strategy does nothing until you switch it on.
        An Alpaca paper account still works, but it is now optional. If you choose Alpaca, the plan checks and
        briefs described below start switched off.
      </P>

      <H2>Purchases are checked against your plan</H2>
      <P>
        Most of us have limits we set on a calm day. Once you accept your plan, V2 holds each stock purchase
        waiting for your approval against it: does it fit, is it close to a limit, or does it break one? The
        answer appears on the card with the number behind it. The check is arithmetic, with no AI model
        involved. Sales and options are not checked against these limits.
      </P>
      <P>
        If you ask in chat for a trade that goes against your plan, it tells you which part and waits for
        you to confirm in a second message. Then it makes the order card, and you approve or reject it as
        usual. The separate safety limits, such as the largest single order, still apply.
      </P>

      <H2>It remembers what you said no to</H2>
      <P>
        Each night it checks the day against every plan and may propose a change to a strategy. In V2 that review
        reads what you turned down, and why if you said. It will not propose the same change again for 30
        days unless it can point to something new.
      </P>
      <P>
        With Telegram connected, you get a short brief each weekday evening, one line if nothing happened. On
        Fridays there is a look back at the week. If you have been away for a few days, it starts with what
        you missed.
      </P>
      <P>
        A new Timeline page keeps the record, newest first: rules that fired, orders, proposals and nightly
        reviews.
      </P>

      <H2>What has not changed</H2>
      <P>
        It trades simulated accounts only. Orders go to the built-in practice account or to an Alpaca paper
        account, and the risk check refuses any other broker. By default every strategy asks before it places an
        order. You can set one to <Code>notify</Code> (just tell me) or <Code>auto</Code> (place the
        simulated order and send me a receipt); the agent cannot switch that on for itself.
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
      <Terminal>{DEMO}</Terminal>
      <P>It opens in your browser with a sample portfolio and an order waiting for your answer. It does not include the plan checks; those need your own setup:</P>
      <Terminal>{START}</Terminal>
      <P>
        Already running AllPath? Pull the latest version and restart. The new screens are there right away. The
        plan checks, briefs and other changes to how it behaves are on for a new install set up with the
        practice account. On existing installs, and on any that use Alpaca keys, they are off until you turn
        them on. They are listed in{" "}
        <A href={`${GITHUB}/blob/main/docs/advanced-setup.md#advisor-features`}>Advanced setup</A>.
      </P>
      <P>
        AllPath is free and open source under the MIT license. If something confuses you in the first ten minutes,{" "}
        <A href={`${GITHUB}/issues`}>open an issue</A>. That is the feedback we can use most.
      </P>
    </BlogPostShell>
  );
}
