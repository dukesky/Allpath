/**
 * Trading Agent screenshots, used by the home page, /trading and the V2 post (all V3).
 * V2 is the interface of December 20 to 22, kept for old links to its files.
 *
 * To show a new version of the product: put the new files in a new folder
 * (`public/trading/v4/`, same file names), add an entry to `SETS`, and point
 * `TRADING_SCREENS` at it. Blog posts keep the set they were written about.
 *
 * Check when swapping: the alt texts describe what is on each screen, and
 * `phoneCrop` frames one part of the Desk on small screens.
 */
export type Screen = { src: string; alt: string; width: number; height: number };

export type Clip = { video: string; poster: string; width: number; height: number; label: string };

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
  tour: Clip;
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

const V3: ScreenSet = {
  desk: {
    ...size,
    src: "/trading/v3/desk.png",
    alt: "The Desk: account value, total return and performance against the S&P 500 and Nasdaq 100 in the middle, above the holdings, and an NVDA order waiting for Approve or Reject on the right.",
    phoneCrop: { left: 0.73, top: 0.032, width: 0.27, height: 0.618 }
  },
  strategies: {
    ...size,
    src: "/trading/v3/strategies.png",
    alt: "Strategies page: three sample strategies with who decides, weight against target, the nearest rule, and the price on a scale between its rule levels."
  },
  chat: {
    ...size,
    src: "/trading/v3/chat.png",
    alt: "Agent page: asked why it proposed the NVDA order, the agent names the rule that fired, the room left under the target weight, and that nothing is sent before Approve. A scripted demo answer."
  },
  reviews: {
    ...size,
    src: "/trading/v3/reviews.png",
    alt: "Action needed page: an NVDA buy order with its rule and the agent's analysis, and an AAPL stop change from $225 to $245 proposed by the nightly review, each with Approve and Reject."
  },
  strategyDetail: {
    ...size,
    src: "/trading/v3/strategy_detail.png",
    alt: "One strategy: where the price sits, who decides when a rule fires, the rules as sentences, why you own it, and a box to ask the agent for a change."
  },
  timeline: {
    ...size,
    src: "/trading/v3/timeline.png",
    alt: "Timeline: nightly reviews, orders, proposals and rule fires, newest first, with search by text, ticker or date."
  },
  tour: {
    width: 1600,
    height: 900,
    video: "/trading/v3/desk-tour.mp4",
    poster: "/trading/v3/desk-tour-poster.jpg",
    label:
      "NVDA falls through the buy level on the chart, an order card appears with the rule and the agent's reasons, the user presses Approve, the card says Filled, and the fill shows up on the chart. All figures are demo data."
  }
};

export const SETS = { v2: V2, v3: V3 } as const;

/** The set shown on the product pages. */
export const TRADING_SCREENS: ScreenSet = SETS.v3;

const FILM_LABEL =
  "Introduction film, 54 seconds. You tell the AI you like NVDA; together you turn it into a plan with a buy price, a target and a stop. It watches every day, the price reaches the buy level, it alerts you, and you approve, or let that strategy buy by itself. It runs on your own computer. All figures are sample data.";

/** The introduction film. `allpath-intro-zh.mp4` in the same folder is the
    Chinese cut, linked from the Chinese README. */
export const INTRO_FILM: { wide: Clip; phone: Clip } = {
  wide: {
    width: 1920,
    height: 1080,
    video: "/trading/film/allpath-intro-en.mp4",
    poster: "/trading/film/allpath-intro-en.jpg",
    label: FILM_LABEL
  },
  phone: {
    width: 1080,
    height: 1920,
    video: "/trading/film/allpath-intro-phone-en.mp4",
    poster: "/trading/film/allpath-intro-phone-en.jpg",
    label: FILM_LABEL
  }
};
