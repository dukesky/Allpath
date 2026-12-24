"use client";

import { useEffect, useRef } from "react";
import { FISH, pose } from "../tian/ocean/creatures";

/** A fish along the top edge that shows how far into the essay the reader is. */
export default function ReadingFish({ of }: { of: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const fish = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = bar.current;
    const g = fish.current?.getContext("2d");
    const article = document.getElementById(of);
    if (!el || !g || !article) return;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    g.scale(2, 2);
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = article.getBoundingClientRect();
      const done = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      el.style.setProperty("--done", String(done));
      el.toggleAttribute("data-on", r.top < 0);
      g.clearRect(0, 0, 44, 30);
      // The tail beats with the scrolling, not on its own.
      pose(g, "fish", 24, 15, 11, { t: still ? 0 : scrollY / 60, seed: 1 }, FISH[1]);
    };
    const queue = () => (raf ||= requestAnimationFrame(draw));
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [of]);

  return (
    <div ref={bar} aria-hidden="true" className="progress">
      <canvas ref={fish} width={88} height={60} />
    </div>
  );
}
