/**
 * Trading Agent screenshots, used by the home page, /trading and the V2 post.
 *
 * To show a new version of the product: put the new files in a new folder
 * (`public/trading/v3/`, same file names), add an entry to `SETS`, and point
 * `TRADING_SCREENS` at it. Blog posts keep the set they were written about.
 *
 * Check when swapping: the alt texts describe what is on each screen, and
 * `phoneCrop` frames one part of the Desk on small screens.
 */
export type Screen = { src: string; alt: string; width: number; height: number };

export type ScreenSet = {
  desk: Screen & {
    /** Part of the picture shown on phones, as fractions of its size. Leave
        out to show the whole picture. */
    phoneCrop?: { left: number; top: number; width: number; height: number };
  };
  strategies: Screen;
  chat: Screen;
  reviews: Screen;
  strategyDetail: Screen;
  timeline: Screen;
  tour: { video: string; poster: string; width: number; height: number; label: string };
};

const size = { width: 1920, height: 1200 };

const V2: ScreenSet = {
  desk: {
    ...size,
    src: "/trading/v2/desk.png",
    alt: "The Desk: account and holdings on the left, an NVDA chart with its add and stop levels in the middle, and an order waiting for Approve or Reject on the right, above the chat.",
    phoneCrop: { left: 0.722, top: 0.119, width: 0.278, height: 0.55 }
  },
  strategies: {
    ...size,
    src: "/trading/v2/strategies.png",
    alt: "Strategies page: three sample strategies with who decides, price, weight against target, nearest level and last fire."
  },
  chat: {
    ...size,
    src: "/trading/v2/chat.png",
    alt: "Agent page: the agent lists the two things waiting for a decision, with holdings and the waiting cards beside the chat."
  },
  reviews: {
    ...size,
    src: "/trading/v2/reviews.png",
    alt: "Action needed page: a triggered buy order, and a stop change proposed by the nightly review shown side by side."
  },
  strategyDetail: {
    ...size,
    src: "/trading/v2/strategy_detail.png",
    alt: "One strategy: chart, thesis, rules with their state, version history, and a box to ask for a change."
  },
  timeline: {
    ...size,
    src: "/trading/v2/timeline.png",
    alt: "Timeline: every rule fire, order, proposal, nightly review and memory change, in order."
  },
  tour: {
    width: 1600,
    height: 900,
    video: "/trading/v2/desk-tour.mp4",
    poster: "/trading/v2/desk-tour-poster.jpg",
    label:
      "NVDA falls through the add level on the chart, an order card appears with the agent's reasons, the user presses Approve, and the fill shows up on the chart. All figures are demo data."
  }
};

export const SETS = { v2: V2 } as const;

/** The set shown on the product pages. */
export const TRADING_SCREENS: ScreenSet = SETS.v2;
