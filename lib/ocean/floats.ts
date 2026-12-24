import type { Rankable } from "./ranking";

export type FloatKind = "work" | "project" | "paper" | "essay" | "robot";

export type OceanFloat = Rankable & {
  id: string;
  kind: FloatKind;
  /** On the float itself. Short: it has to fit on a phone. */
  label: string;
  /** In "Start here", once the float is one of the top three. */
  title: string;
  text: string;
  link: { label: string; href: string } | { label: string; post: string };
};

/**
 * One float per thing worth showing, in the order a visitor sees before
 * pulling anything (`prior` descending; a test checks it).
 *
 * traits: search, language models, papers, products, finance, agents,
 * playful, hardware, big company.
 */
export const FLOATS: readonly OceanFloat[] = [
  {
    id: "snap",
    kind: "work",
    label: "Agentic search at Snap",
    traits: [1, 0.3, 0, 0, 0, 0.7, 0, 0, 1],
    prior: 1.2,
    title: "Agentic search at Snap",
    text: "An AI agent that does the searching, on top of the search ranking and recommendation models I work on.",
    link: { label: "See my work", href: "#work" }
  },
  {
    id: "agent",
    kind: "project",
    label: "AI trading agent",
    traits: [0, 0.7, 0.4, 1, 1, 1, 0, 0, 0],
    prior: 1.0,
    title: "AllPath Trading Agent",
    text: "A stock assistant you run yourself. It drafts strategies, reviews its own day, and asks before it trades.",
    link: { label: "Open the website", href: "https://trading.all-path.com" }
  },
  {
    id: "distill",
    kind: "paper",
    label: "Shrinking an LLM for live search",
    traits: [1, 1, 1, 0, 0, 0, 0, 0, 0.6],
    prior: 0.75,
    title: "Shrinking an LLM for live search",
    text: "A 7B model taught a small one to judge search results fast enough for Walmart’s live traffic. WWW 2025.",
    link: { label: "Read the paper", href: "https://arxiv.org/abs/2505.07105" }
  },
  {
    id: "walmart",
    kind: "work",
    label: "Product search at Walmart",
    traits: [1, 0.4, 0.4, 0, 0, 0, 0, 0, 1],
    prior: 0.7,
    title: "Product search at Walmart",
    text: "Four years of ranking models for one of the largest online stores.",
    link: { label: "See my work", href: "#work" }
  },
  {
    id: "polar",
    kind: "project",
    label: "PolarBear, open-source search",
    traits: [1, 0, 0, 1, 0, 0, 0, 0, 0],
    prior: 0.5,
    title: "PolarBear",
    text: "A search engine a small shop can set up without writing code.",
    link: { label: "See the code", href: "https://github.com/dukesky/PolarBear" }
  },
  {
    id: "polite",
    kind: "paper",
    label: "Being polite to an LLM judge",
    traits: [0.6, 1, 1, 0, 0, 0, 0.6, 0, 0],
    prior: 0.4,
    title: "Being polite to an LLM judge",
    text: "Does tone change how a language model grades search results? Mostly it changes how strict it is. RecSys 2026.",
    link: { label: "Read the paper", href: "https://doi.org/10.1145/3773078.3841249" }
  },
  {
    id: "future",
    kind: "essay",
    label: "Essay: AI flattens companies",
    traits: [0, 0.5, 0.3, 0, 0.3, 1, 0, 0, 0],
    prior: 0.3,
    title: "AI will flatten companies",
    text: "What changes when agents become part of a company’s structure instead of its tools.",
    link: { label: "Read the essay", post: "future-of-work-ai-flattens-companies" }
  },
  {
    id: "career",
    kind: "project",
    label: "CareerPath, honest resumes",
    traits: [0, 0.8, 0, 1, 0, 0.3, 0, 0, 0],
    prior: 0.15,
    title: "CareerPath",
    text: "Rewrites your resume for a job without inventing anything, and says where you fall short.",
    link: { label: "Try it", href: "https://career-allpath.com" }
  },
  {
    id: "tennis",
    kind: "project",
    label: "Tennis coach from a video",
    traits: [0, 0.4, 0, 0.8, 0, 0.6, 1, 0.3, 0],
    prior: 0.1,
    title: "Rate My Tennis",
    text: "Turns a phone video of your tennis into a coaching report drawn on your own frames.",
    link: { label: "See a report", href: "https://dukesky.github.io/rate-my-tennis-skill/" }
  },
  {
    id: "eagle",
    kind: "work",
    label: "Pricing models at JM Eagle",
    traits: [0, 0, 0, 0, 1, 0, 0, 0.2, 1],
    prior: 0,
    title: "Pricing models at JM Eagle",
    text: "Price quotes and demand forecasts for a pipe manufacturer, from first model to deployed service.",
    link: { label: "See my work", href: "#work" }
  },
  {
    id: "bag",
    kind: "project",
    label: "Bagholder, a market game",
    traits: [0, 0, 0, 0.6, 1, 0, 1, 0, 0],
    prior: -0.1,
    title: "Bagholder Simulator",
    text: "Three minutes with a hidden stretch of real market history. Try to beat doing nothing.",
    link: { label: "Play", href: "https://trading.all-path.com/game" }
  },
  {
    id: "snake",
    kind: "robot",
    label: "A robot that is also a snake",
    traits: [0, 0, 0.3, 0, 0, 0, 0.8, 1, 0],
    prior: -0.3,
    title: "A robot that is also a snake",
    text: "The modular robot our team built at Beihang. It lives at the bottom of this page.",
    link: { label: "Go down and see it", href: "#contact" }
  }
];

/** Page sections that follow the visitor's order: by their best-ranked float. */
export function sectionOrder(order: readonly number[]): FloatKind[] {
  const kinds: FloatKind[] = [];
  for (const i of order) {
    const { kind } = FLOATS[i];
    if (kind !== "robot" && !kinds.includes(kind)) kinds.push(kind);
  }
  return kinds;
}
