/**
 * Pure logic for the "build" intro on the personal home page (`/tian`): the
 * visitor drags three blocks — Build / Something / Interesting — into a
 * stack, the stack clicks shut, and the page appears.
 *
 * Everything here is free of React and the DOM so it can be tested: when the
 * intro shows, the "seen" flag, the layout for a viewport, and the snap rules.
 * The component is `app/(personal)/tian/BuildIntro.tsx`.
 */

export const INTRO_STORAGE_KEY = "allpath-tian-build-intro";
/** `id` of the overlay element; the boot script looks it up. */
export const BUILD_INTRO_ID = "build-intro";
const SEEN_VALUE = "done";

/** The blocks, top of the stack first. Together they are the tagline. */
export const INTRO_BLOCKS = [
  { id: "build", label: "Build" },
  { id: "something", label: "Something" },
  { id: "interesting", label: "Interesting" }
] as const;

export type IntroBlockId = (typeof INTRO_BLOCKS)[number]["id"];

/* ── When the intro shows ───────────────────────────────────────────────── */

export type IntroConditions = {
  /** The visitor finished or skipped it before (on this browser). */
  seen: boolean;
  /** `location.hash`, e.g. "" or "#projects". */
  hash: string;
  /** `prefers-reduced-motion: reduce`. */
  reducedMotion: boolean;
};

/**
 * First visit to the top of the page only. A link to a section (`#projects`)
 * goes straight to the content, and so does anyone who asked for less motion.
 * (With JavaScript off nothing runs at all: the page is plain HTML.)
 */
export function shouldShowIntro({ seen, hash, reducedMotion }: IntroConditions): boolean {
  if (seen || reducedMotion) return false;
  return hash === "" || hash === "#";
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Storage can be missing or throw (private windows, blocked site data). */
export function readSeen(storage: StorageLike | null | undefined): boolean {
  try {
    return storage?.getItem(INTRO_STORAGE_KEY) === SEEN_VALUE;
  } catch {
    return false;
  }
}

export function markSeen(storage: StorageLike | null | undefined): void {
  try {
    storage?.setItem(INTRO_STORAGE_KEY, SEEN_VALUE);
  } catch {
    /* not remembered: the intro shows again next time, which is harmless */
  }
}

export function clearSeen(storage: StorageLike | null | undefined): void {
  try {
    storage?.removeItem(INTRO_STORAGE_KEY);
  } catch {
    /* nothing to clear */
  }
}

/**
 * Inline script for the page's HTML. It runs before first paint and reveals
 * the (server-rendered, hidden) cover when the intro should show, so the real
 * page never flashes first. Same rules as `shouldShowIntro`; a test runs this
 * string against that function. If the app's JavaScript never takes over, the
 * cover removes itself after `failsafeMs`. It touches nothing but the cover
 * (changing `<html>` here would be a hydration mismatch).
 */
export function introBootScript(coverId: string, failsafeMs = 4000): string {
  return `(function(){try{var s=false;try{s=localStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})===${JSON.stringify(
    SEEN_VALUE
  )}}catch(e){}var r=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;var h=location.hash;if(s||r||!(h===""||h==="#"))return;var c=document.getElementById(${JSON.stringify(
    coverId
  )});if(!c)return;c.hidden=false;c.setAttribute("data-boot","1");setTimeout(function(){if(!c.getAttribute("data-ready"))c.hidden=true},${failsafeMs})}catch(e){}})()`;
}

/* ── Layout ─────────────────────────────────────────────────────────────── */

export type Point = { x: number; y: number };

export type IntroLayout = {
  fontSize: number;
  blockHeight: number;
  /** Per block, in `INTRO_BLOCKS` order. Points are block centres, in px. */
  blocks: Array<{
    id: IntroBlockId;
    width: number;
    /** Where the block waits to be picked up, slightly turned. */
    start: Point & { rotate: number };
    /** Its place in the stack. */
    slot: Point;
    /** Its place once the stack has clicked shut (no gaps). */
    locked: Point;
  }>;
  /** A block dropped this close to its slot snaps in. */
  tolerance: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Where everything goes for a viewport. Wide screens: the stack in the
 * middle, loose blocks to the sides. Narrow screens: the stack in the upper
 * part, loose blocks underneath, within reach of a thumb.
 */
export function layoutIntro(width: number, height: number): IntroLayout {
  const w = Math.max(280, width);
  const h = Math.max(320, height);
  const wide = w >= 640;
  const fontSize = Math.round(clamp(w * 0.068, 22, 34));
  const blockHeight = Math.max(52, Math.round(fontSize * 2.1));
  const gap = Math.round(blockHeight * 0.24);
  const count = INTRO_BLOCKS.length;
  const stackHeight = count * blockHeight + (count - 1) * gap;
  const stackTop = wide ? Math.max(24, (h - stackHeight) / 2 - h * 0.05) : Math.max(72, h * 0.15);
  const stackMiddle = stackTop + stackHeight / 2;

  // Laid like bricks: each course a little off the one below.
  const stagger = [-0.7, 0.55, -0.25];
  const starts = wide
    ? [
        { x: 0.19, y: 0.7, rotate: -7 },
        { x: 0.81, y: 0.27, rotate: 5 },
        { x: 0.79, y: 0.76, rotate: -4 }
      ]
    : [
        { x: 0.66, y: 0, rotate: 5 },
        { x: 0.38, y: 1, rotate: -6 },
        { x: 0.6, y: 2, rotate: 3 }
      ];
  const looseTop = stackTop + stackHeight + blockHeight * 0.95;
  const looseStep = Math.min(blockHeight * 1.5, (h - looseTop - blockHeight * 0.7) / (count - 1));

  const blocks = INTRO_BLOCKS.map((block, i) => {
    const blockWidth = Math.round(block.label.length * fontSize * 0.56 + fontSize * 1.7);
    const half = blockWidth / 2 + 12;
    const slotX = clamp(w / 2 + stagger[i] * fontSize, half, w - half);
    const start = starts[i];
    return {
      id: block.id,
      width: blockWidth,
      start: {
        x: clamp(start.x * w, half, w - half),
        y: wide
          ? clamp(start.y * h, blockHeight / 2 + 12, h - blockHeight / 2 - 12)
          : clamp(looseTop + start.y * looseStep, blockHeight / 2 + 12, h - blockHeight / 2 - 12),
        rotate: start.rotate
      },
      slot: { x: slotX, y: stackTop + blockHeight / 2 + i * (blockHeight + gap) },
      locked: { x: slotX, y: stackMiddle + (i - (count - 1) / 2) * blockHeight }
    };
  });

  return { fontSize, blockHeight, blocks, tolerance: Math.max(72, Math.round(blockHeight * 1.4)) };
}

/* ── Snapping ───────────────────────────────────────────────────────────── */

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Generous on purpose: near enough is in. */
export function snaps(position: Point, slot: Point, tolerance: number): boolean {
  return distance(position, slot) <= tolerance;
}

/** A press that barely moved is a tap, and a tap puts the block in place. */
export function isTap(down: Point, up: Point, slop = 8): boolean {
  return distance(down, up) <= slop;
}

export function isComplete(placed: ReadonlySet<string> | readonly string[]): boolean {
  const have = new Set(placed);
  return INTRO_BLOCKS.every((block) => have.has(block.id));
}

/** Keep a dragged block's centre inside the viewport. */
export function keepInside(position: Point, blockWidth: number, blockHeight: number, width: number, height: number): Point {
  return {
    x: clamp(position.x, blockWidth / 2, Math.max(blockWidth / 2, width - blockWidth / 2)),
    y: clamp(position.y, blockHeight / 2, Math.max(blockHeight / 2, height - blockHeight / 2))
  };
}
