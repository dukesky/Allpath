"use client";

import { useRef, useState } from "react";

/** Copies `text`. If the browser blocks the clipboard, says so; the text is
    always visible next to the button and can be selected by hand. */
export default function CopyButton({ text, label, tone = "light" }: { text: string; label: string; tone?: "light" | "dark" }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const timer = useRef<number | undefined>(undefined);

  async function copy() {
    let next: "copied" | "blocked" = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "blocked";
    }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2500);
  }

  const tones = {
    light: "bg-white text-ink hover:bg-ink hover:text-white",
    dark: "bg-white/15 text-white hover:bg-white hover:text-ink"
  };
  return (
    <button
      className={`js-only inline-flex min-h-[44px] shrink-0 items-center rounded-full px-[18px] text-[16px] font-medium transition-colors ${tones[tone]}`}
      onClick={() => void copy()}
      type="button"
    >
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "blocked" ? "Select the text to copy" : label}</span>
    </button>
  );
}
