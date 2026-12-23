"use client";

import { useEffect, useRef, useState } from "react";
import css from "./DecisionPath.module.css";

type Answer = "waiting" | "approved" | "rejected";

const TEXT: Record<Answer, { title: string; body: string }> = {
  waiting: {
    title: "Buy $2,000 of NVDA?",
    body: "The price fell below the $215 level in your plan. The position stays under your limit."
  },
  approved: {
    title: "Approved.",
    body: "The order goes through the risk limits, then to the practice account."
  },
  rejected: { title: "Rejected.", body: "Nothing is ordered. The plan keeps watching." }
};

/** The hero's working example: a line that waits for the reader's answer.
    Sample data; nothing is sent anywhere. */
export default function DecisionPath() {
  const [answer, setAnswer] = useState<Answer>("waiting");
  const answered = useRef(false);
  const firstButton = useRef<HTMLButtonElement>(null);

  // The pressed button disappears, so hand the focus to its replacement.
  useEffect(() => {
    if (answered.current) firstButton.current?.focus({ preventScroll: true });
  }, [answer]);

  function choose(next: Answer) {
    answered.current = true;
    setAnswer(next);
  }

  const button = "min-h-[44px] rounded-full px-5 text-[16px] font-semibold";
  return (
    <div className={`${css.stage} ${answer === "waiting" ? "" : css[answer]}`} data-answer={answer} id="decision">
      <svg aria-hidden className={css.lineWide} preserveAspectRatio="none" viewBox="0 0 100 460">
        <path className={css.before} d="M-2,415 C30,415 38,110 60.8,110" />
        <path className={css.after} d="M60.8,110 C78,110 84,26 102,26" />
      </svg>
      <svg aria-hidden className={css.lineNarrow} preserveAspectRatio="none" viewBox="0 0 100 104">
        <path className={css.before} d="M-4,18 C36,18 38,84 76,84" />
        <path className={css.after} d="M76,84 C88,84 90,52 104,48" />
      </svg>
      <span aria-hidden className={css.dot} />
      <div aria-label="Example decision, sample data" className={css.card} role="group">
        <div aria-live="polite">
          <p className="font-head text-[26px] font-semibold leading-[1.15] tracking-[-0.02em]">{TEXT[answer].title}</p>
          <p className="mt-2 text-[16px] leading-[1.45] text-quiet">{TEXT[answer].body}</p>
        </div>
        <div className="js-only mt-[18px] flex gap-2.5">
          {answer === "waiting" ? (
            <>
              <button
                ref={firstButton}
                className={`${button} bg-wait transition-colors hover:bg-[#ffc23d]`}
                onClick={() => choose("approved")}
                type="button"
              >
                Approve
              </button>
              <button
                className={`${button} shadow-[inset_0_0_0_1.5px_theme(colors.ink)] transition-colors hover:bg-mist`}
                onClick={() => choose("rejected")}
                type="button"
              >
                Reject
              </button>
            </>
          ) : (
            <button
              ref={firstButton}
              className="min-h-[44px] text-[16px] font-medium underline underline-offset-4"
              onClick={() => choose("waiting")}
              type="button"
            >
              Ask me again
            </button>
          )}
        </div>
        <p className="mt-3.5 text-[14px] text-quiet">
          <span className="js-only">Try it. </span>Sample data, no real order.
        </p>
      </div>
    </div>
  );
}
