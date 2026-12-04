"use client";

import { useEffect, useRef } from "react";
import { buildFlowPaths, flowPoints, travellerAt } from "@/lib/pathField";

/**
 * Hero animation for the home page: a bundle of thin paths leaving one point
 * and slowly fanning out, with a small light travelling along each. One path
 * is drawn in the accent colour.
 *
 * Contract, so this can be swapped for a richer animation later: no props,
 * fills its parent (which must be positioned and sized), purely decorative
 * (`aria-hidden`), and it must keep these behaviours:
 *   - no animation under `prefers-reduced-motion` (one still frame instead),
 *   - no work while off-screen or while the tab is hidden,
 *   - colours come from the page's `--p-*` CSS variables (light and dark).
 * Plain 2D canvas: roughly 700 line segments a frame, no library.
 */
export default function HeroAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

    let width = 0;
    let height = 0;
    let paths = buildFlowPaths(14, 7);
    let colors = { ink: "#101727", link: "#0958d9", warm: "#e2551f" };
    let time = 18; // start mid-drift so the first frame is already composed
    let last = 0;
    let frame = 0;
    let onScreen = true;

    const readColors = () => {
      const style = getComputedStyle(canvas);
      const pick = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
      colors = {
        ink: pick("--p-ink", colors.ink),
        link: pick("--p-link", colors.link),
        warm: pick("--p-warm", colors.warm)
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const path of paths) {
        const points = flowPoints(path, time, 48);
        ctx.beginPath();
        points.forEach(([u, y], i) => {
          if (i === 0) ctx.moveTo(u * width, y * height);
          else ctx.lineTo(u * width, y * height);
        });
        ctx.strokeStyle = path.accent ? colors.link : colors.ink;
        ctx.globalAlpha = path.accent ? 0.85 : 0.2;
        ctx.lineWidth = path.accent ? 1.6 : 1;
        ctx.stroke();
      }
      for (const path of paths) {
        const dot = travellerAt(path, time);
        const x = dot.u * width;
        const y = dot.y * height;
        ctx.fillStyle = path.accent ? colors.link : colors.warm;
        ctx.globalAlpha = dot.alpha * 0.16;
        ctx.beginPath();
        ctx.arc(x, y, path.accent ? 9 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = dot.alpha * 0.95;
        ctx.beginPath();
        ctx.arc(x, y, path.accent ? 3 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      // Cap the step so a long pause does not show up as a jump.
      time += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    /** Run only when it can be seen and motion is welcome. */
    const sync = () => {
      const shouldRun = onScreen && !document.hidden && !reduceMotion.matches && width > 0;
      if (shouldRun && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun) {
        stop();
        if (width > 0) draw(); // leave a still frame behind
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 9 : 14;
      if (count !== paths.length) paths = buildFlowPaths(count, 7);
      draw();
      sync();
    };

    const onSchemeChange = () => {
      readColors();
      draw();
    };

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reduceMotion.addEventListener("change", sync);
    darkScheme.addEventListener("change", onSchemeChange);

    readColors();
    resize();

    return () => {
      stop();
      sizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduceMotion.removeEventListener("change", sync);
      darkScheme.removeEventListener("change", onSchemeChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}
