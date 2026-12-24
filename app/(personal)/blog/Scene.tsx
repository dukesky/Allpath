"use client";

import { useEffect, useRef } from "react";
import { drawScene, hashString, type Frame, type SceneName } from "./scenes";

/** One moment worth looking at, for people who asked for no motion. */
const STILL_T = 6;

/**
 * A cover picture. The sky and a flat sea are CSS on the box, so there is
 * always something there; this draws the living part over it, and only while
 * it is on screen.
 */
export default function Scene({
  name = "school",
  seed,
  className = ""
}: {
  name?: SceneName;
  seed: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const f: Frame = {
      W: 0,
      H: 0,
      t: still ? STILL_T : 0,
      px: -9999,
      py: -9999,
      over: 0,
      still,
      seed: hashString(seed),
      font: getComputedStyle(canvas).fontFamily
    };
    let raf = 0;
    let prev = 0;
    let inside = false;
    const size = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      f.W = canvas.offsetWidth;
      f.H = canvas.offsetHeight;
      canvas.width = f.W * d;
      canvas.height = f.H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      if (f.W) drawScene(g, name, f);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      f.t += dt;
      f.over += ((inside ? 1 : 0) - f.over) * Math.min(1, dt * 3);
      drawScene(g, name, f);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      f.px = e.clientX - r.left;
      f.py = e.clientY - r.top;
      inside = f.px >= 0 && f.py >= 0 && f.px <= r.width && f.py <= r.height;
    };
    const resized = new ResizeObserver(size);
    resized.observe(canvas);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    });
    if (still) void document.fonts.ready.then(size);
    else {
      seen.observe(canvas);
      addEventListener("pointermove", move, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, [name, seed]);

  return <canvas ref={ref} aria-hidden="true" className={`sea ${className}`} />;
}
