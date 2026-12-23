"use client";

import { useState } from "react";

/* Queries and results documented in PolarBear's demo shop
   (github.com/dukesky/PolarBear, demo-store/README.md and products.csv). */
const EXAMPLES = [
  {
    query: "the door squeaks",
    hits: [
      { name: "Silicone Lubricant Spray", text: "Quiets squeaking hinges and frees sticky locks and sliding tracks without staining wood", price: "$7.80" },
      { name: "Interior Door Hinge Pair", text: "Satin nickel hinges that replace worn ones on a door that sags rubs or will not stay shut", price: "$13.20" }
    ]
  },
  {
    query: "hang a heavy mirror",
    hits: [
      { name: "Heavy Duty Toggle Anchors", text: "Spring-toggle anchors that hold up to 50 lb on hollow drywall for mirrors shelves and TVs", price: "$9.75" },
      { name: "Picture Hanging Kit", text: "Assorted hooks wire and small nails for mounting framed art level and secure on any wall", price: "$11.40" }
    ]
  },
  {
    query: "cold draft from the window",
    hits: [
      { name: "Foam Weather Seal Tape", text: "Self-adhesive foam that blocks cold drafts sneaking in around door and window frames", price: "$8.60" },
      { name: "Window Insulation Film Kit", text: "Clear shrink film that adds a second layer over cold glass and cuts winter heating bills", price: "$15.90" }
    ]
  }
] as const;

export default function SearchExamples() {
  const [active, setActive] = useState(0);
  const { query, hits } = EXAMPLES[active];
  return (
    <div className="mt-8 rounded-[14px] bg-mist p-[clamp(20px,2.6vw,36px)] lg:mt-14">
      <p className="flex min-h-[clamp(56px,5.4vw,76px)] items-center gap-3 rounded-full bg-white px-6 font-head text-[clamp(20px,2.2vw,30px)] font-medium tracking-[-0.02em]">
        <svg aria-hidden className="shrink-0" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" viewBox="0 0 22 22" width="22">
          <circle cx="9" cy="9" r="6.5" />
          <path d="M14 14l6 6" />
        </svg>
        <span>{query}</span>
      </p>
      <div aria-label="Example searches" className="js-only my-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[16px]" role="group">
        {EXAMPLES.map((example, i) => (
          <button
            key={example.query}
            aria-pressed={i === active}
            className={`min-h-[44px] underline underline-offset-4 ${
              i === active ? "font-semibold decoration-primary decoration-[3px]" : "text-quiet decoration-1 hover:text-ink"
            }`}
            onClick={() => setActive(i)}
            type="button"
          >
            {example.query}
          </button>
        ))}
      </div>
      <ul aria-live="polite" className="grid gap-x-12 md:grid-cols-2">
        {hits.map((hit) => (
          <li key={hit.name} className="flex min-h-[104px] justify-between gap-6 border-t border-rule px-1 py-4">
            <div>
              <p className="font-semibold">{hit.name}</p>
              <p className="mt-0.5 max-w-[30em] text-[15px] leading-[1.4] text-quiet">{hit.text}</p>
            </div>
            <p className="font-semibold">{hit.price}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[14px] text-quiet">Examples from the demo shop that ships with the code.</p>
    </div>
  );
}
