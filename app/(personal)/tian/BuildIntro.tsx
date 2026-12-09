"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  BUILD_INTRO_ID,
  INTRO_BLOCKS,
  clearSeen,
  isComplete,
  isTap,
  keepInside,
  layoutIntro,
  markSeen,
  readSeen,
  shouldShowIntro,
  snaps,
  type IntroBlockId,
  type Point
} from "@/lib/buildIntro";

/**
 * The "build" intro for the home page. A first-time visitor sees a blank
 * sheet with three loose blocks — Build / Something / Interesting — and
 * stacks them. The stack clicks shut, the words fly to the tagline in the
 * hero, and the sheet lifts off the page.
 *
 * It is an overlay, never a gate: the page underneath is fully rendered on
 * the server and is what search engines, link previews and no-JS readers get.
 *
 * Contract, so this can be replaced by a richer intro later:
 *   - renders `<div id={BUILD_INTRO_ID} hidden>` on the server; the inline
 *     script from `introBootScript` un-hides it before first paint when the
 *     intro should show (rules: `shouldShowIntro` in `lib/buildIntro.ts`);
 *   - sets `data-ready` on that element once mounted (the boot script
 *     uncovers the page by itself if that never happens);
 *   - Skip is there from the first frame; Escape skips, and so does Enter
 *     unless a block has focus (then Enter/Space puts that block in place);
 *   - remembers finish/skip with `markSeen`, and replays on `REPLAY_EVENT`;
 *   - sound only after the visitor's own gesture, never on skip.
 * The page marks the tagline words with `data-intro-word="<block id>"`; that
 * is where the blocks land. Without those marks the intro simply fades out.
 */

const REPLAY_EVENT = "build-intro:replay";

type Phase = "off" | "play" | "locking" | "resolving" | "leaving";
type Landing = Record<string, { x: number; y: number; scale: number }>;

/* ── Sound: two short noise ticks, synthesised. No file, no library. ────── */

let audio: AudioContext | null = null;

/** Called from the visitor's own pointer/key gesture on a block. */
function wakeAudio() {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audio ??= new Ctor();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    audio = null;
  }
}

function tick(delay: number, gain: number, pitch: number) {
  if (!audio || audio.state !== "running") return;
  try {
    const length = Math.floor(audio.sampleRate * 0.04);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 6);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = pitch;
    filter.Q.value = 1.4;
    const volume = audio.createGain();
    volume.gain.value = gain;
    source.connect(filter).connect(volume).connect(audio.destination);
    source.start(audio.currentTime + delay);
  } catch {
    /* sound is a garnish: never let it break the intro */
  }
}

const snapSound = () => tick(0, 0.07, 1900);
/** 咔-嚓: a high tick, then a lower, slightly louder one. */
const lockSound = () => {
  tick(0, 0.16, 2700);
  tick(0.075, 0.22, 1250);
};

/* ── Keeping the page underneath out of reach while the intro is up ─────── */

function setPageInert(root: HTMLElement, inert: boolean) {
  let node: HTMLElement | null = root;
  while (node && node.parentElement) {
    for (const sibling of Array.from(node.parentElement.children)) {
      if (sibling !== node && sibling.tagName !== "SCRIPT") sibling.toggleAttribute("inert", inert);
    }
    if (node.parentElement.classList.contains("personal")) break;
    node = node.parentElement;
  }
  document.documentElement.style.overflow = inert ? "hidden" : "";
}

function taglineWords(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-intro-word]"));
}

export default function BuildIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const drag = useRef<{ id: IntroBlockId; pointerId: number; down: Point; grab: Point } | null>(null);
  const timers = useRef<number[]>([]);
  // Mirrors of state for event handlers, so they never act on a stale value.
  const phaseRef = useRef<Phase>("off");
  const placedRef = useRef<string[]>([]);

  const [phase, setPhaseState] = useState<Phase>("off");
  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [positions, setPositions] = useState<Record<string, Point>>({});
  const [placed, setPlaced] = useState<string[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [landing, setLanding] = useState<Landing | null>(null);
  const [shown, setShown] = useState(false);

  const layout = size.w > 0 ? layoutIntro(size.w, size.h) : null;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const start = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const w = window.innerWidth;
    const h = window.innerHeight;
    setSize({ w, h });
    setPositions(Object.fromEntries(layoutIntro(w, h).blocks.map((b) => [b.id, { x: b.start.x, y: b.start.y }])));
    placedRef.current = [];
    setPlaced([]);
    setDragging(null);
    setLanding(null);
    setShown(false);
    setPhase("play");
    root.hidden = false;
    setPageInert(root, true);
    root.focus({ preventScroll: true });
    // A timer, not rAF: the blocks must also appear in a background tab.
    timers.current.push(window.setTimeout(() => setShown(true), 40));
  }, [setPhase]);

  /** Take the sheet away for good. `remember` is false only on unmount. */
  const finish = useCallback((remember = true) => {
    const root = rootRef.current;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    taglineWords().forEach((word) => (word.style.visibility = ""));
    if (root) setPageInert(root, false);
    if (remember) markSeen(window.localStorage);
    drag.current = null;
    setPhase("off");
  }, [setPhase]);

  /** Fade out without the build: Skip, Escape, Enter. No sound. */
  const skip = useCallback(() => {
    if (phaseRef.current !== "play") return;
    setPhase("leaving");
    timers.current.push(window.setTimeout(() => finish(), 260));
  }, [finish, setPhase]);

  // Take over from the boot script (or decide here after an in-app navigation).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.setAttribute("data-ready", "1");
    let storage: Storage | null = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    const show = shouldShowIntro({
      seen: readSeen(storage),
      hash: window.location.hash,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
    });
    if (show) start();
    else {
      root.hidden = true;
      document.documentElement.style.overflow = "";
    }

    const replay = () => {
      clearSeen(storage);
      window.scrollTo(0, 0);
      start();
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => {
      window.removeEventListener(REPLAY_EVENT, replay);
      finish(false);
    };
  }, [start, finish]);

  // Follow the viewport: loose blocks go back to their starting places.
  useEffect(() => {
    if (phase !== "play") return;
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setSize({ w, h });
      setPositions(Object.fromEntries(layoutIntro(w, h).blocks.map((b) => [b.id, { x: b.start.x, y: b.start.y }])));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [phase]);

  /** The last block is in: click shut, then land the words on the tagline. */
  const complete = useCallback(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    later(() => {
      setPhase("locking");
      later(lockSound, 90);
    }, 240);
    later(() => {
      const words = taglineWords();
      const targets: Landing = {};
      for (const word of words) {
        const rect = word.getBoundingClientRect();
        const label = labelRefs.current[word.dataset.introWord ?? ""];
        if (!label || rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) continue;
        targets[word.dataset.introWord as string] = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          scale: rect.height / label.offsetHeight
        };
      }
      if (calm || Object.keys(targets).length < INTRO_BLOCKS.length) {
        setPhase("leaving");
        later(() => finish(), 320);
        return;
      }
      words.forEach((word) => (word.style.visibility = "hidden"));
      setLanding(targets);
      setPhase("resolving");
      later(() => finish(), 820);
    }, 240 + 620);
  }, [finish, setPhase]);

  const place = useCallback(
    (id: string) => {
      if (phaseRef.current !== "play" || placedRef.current.includes(id)) return;
      const next = [...placedRef.current, id];
      placedRef.current = next;
      setPlaced(next);
      if (isComplete(next)) complete();
      else snapSound();
    },
    [complete]
  );

  const onPointerDown = (id: IntroBlockId) => (event: PointerEvent<HTMLButtonElement>) => {
    if (phase !== "play" || placed.includes(id) || drag.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    wakeAudio();
    const at = positions[id];
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id,
      pointerId: event.pointerId,
      down: { x: event.clientX, y: event.clientY },
      grab: { x: event.clientX - at.x, y: event.clientY - at.y }
    };
    setDragging(id);
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current;
    if (!held || held.pointerId !== event.pointerId || !layout) return;
    const block = layout.blocks.find((b) => b.id === held.id);
    if (!block) return;
    const next = keepInside(
      { x: event.clientX - held.grab.x, y: event.clientY - held.grab.y },
      block.width,
      layout.blockHeight,
      size.w,
      size.h
    );
    setPositions((current) => ({ ...current, [held.id]: next }));
  };

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current;
    if (!held || held.pointerId !== event.pointerId || !layout) return;
    drag.current = null;
    setDragging(null);
    const block = layout.blocks.find((b) => b.id === held.id);
    if (!block) return;
    const up = { x: event.clientX, y: event.clientY };
    const centre = { x: up.x - held.grab.x, y: up.y - held.grab.y };
    // Near enough is in; and a plain tap puts the block in place too.
    if (event.type !== "pointercancel" && (isTap(held.down, up) || snaps(centre, block.slot, layout.tolerance))) {
      place(held.id);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (phase !== "play") return;
    const onBlock = (event.target as HTMLElement).closest("[data-block]");
    if (event.key === "Escape" || (event.key === "Enter" && !onBlock)) {
      event.preventDefault();
      skip();
    }
  };

  const active = phase !== "off";
  const sealed = phase === "locking" || phase === "resolving";
  const fading = phase === "resolving" || phase === "leaving";

  return (
    <div
      ref={rootRef}
      suppressHydrationWarning
      aria-label="Intro: build the tagline. Put the three blocks in place, or skip."
      aria-modal="true"
      className="fixed inset-0 z-50 touch-none select-none overflow-hidden outline-none"
      hidden={!active}
      id={BUILD_INTRO_ID}
      role="dialog"
      style={{
        backgroundColor: fading ? "transparent" : "var(--p-bg)",
        transition: `background-color ${phase === "resolving" ? 700 : 260}ms ease`,
        pointerEvents: fading ? "none" : undefined
      }}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      {/* Rendered on the server too, so it is there from the first frame. */}
      <button
        className="absolute right-3 top-3 z-10 rounded-full px-4 py-3 text-sm text-p-body underline decoration-p-rule underline-offset-4 transition-opacity hover:decoration-p-link sm:right-6 sm:top-5"
        style={{ opacity: phase === "play" || phase === "off" ? 1 : 0 }}
        type="button"
        onClick={skip}
      >
        Skip <span aria-hidden="true">→</span>
      </button>

      {layout && active && (
        <>
          {layout.blocks.map((block) => (
            <div
              key={`slot-${block.id}`}
              aria-hidden="true"
              className="absolute left-0 top-0 rounded-[10px] border border-dashed border-p-muted"
              style={{
                width: block.width,
                height: layout.blockHeight,
                transform: `translate3d(${block.slot.x - block.width / 2}px, ${block.slot.y - layout.blockHeight / 2}px, 0)`,
                opacity: !shown || placed.includes(block.id) || phase !== "play" ? 0 : 0.55,
                transition: "opacity 300ms ease"
              }}
            />
          ))}

          {layout.blocks.map((block, index) => {
            const isPlaced = placed.includes(block.id);
            const isHeld = dragging === block.id;
            const land = landing?.[block.id];
            const at = land ?? (sealed ? block.locked : isPlaced ? block.slot : (positions[block.id] ?? block.start));
            const rotate = isPlaced || isHeld ? 0 : block.start.rotate;
            const scale = land ? land.scale : isHeld ? 1.04 : 1;
            const style: CSSProperties = {
              width: block.width,
              height: layout.blockHeight,
              fontSize: layout.fontSize,
              transform: `translate3d(${at.x - block.width / 2}px, ${at.y - layout.blockHeight / 2}px, 0) rotate(${rotate}deg) scale(${scale})`,
              transition: isHeld
                ? "box-shadow 160ms ease, border-color 200ms ease"
                : land
                  ? "transform 700ms cubic-bezier(0.6, 0, 0.2, 1), background-color 380ms ease, border-color 380ms ease, box-shadow 200ms ease, color 700ms ease"
                  : `transform ${sealed ? 170 : 340}ms cubic-bezier(0.2, 0.9, 0.25, ${sealed ? 1 : 1.2}), opacity 400ms ease ${index * 70}ms, box-shadow 200ms ease, border-color 200ms ease, background-color 200ms ease`,
              opacity: !shown || phase === "leaving" ? 0 : 1,
              backgroundColor: land ? "transparent" : "var(--p-bg)",
              borderColor: land ? "transparent" : phase === "locking" ? "var(--p-link)" : "var(--p-ink)",
              color: land ? "var(--p-body)" : "var(--p-ink)",
              boxShadow: land
                ? "none"
                : phase === "locking"
                  ? "0 0 0 4px color-mix(in srgb, var(--p-link) 22%, transparent)"
                  : isHeld
                    ? "0 7px 0 var(--p-ink), 0 22px 28px -12px rgba(16, 23, 39, 0.45)"
                    : isPlaced
                      ? "0 0 0 var(--p-ink)"
                      : "0 5px 0 var(--p-ink)",
              zIndex: isHeld ? 3 : isPlaced ? 1 : 2,
              cursor: isPlaced ? "default" : isHeld ? "grabbing" : "grab"
            };
            return (
              <button
                key={block.id}
                aria-label={isPlaced ? `${block.id}: in place` : `Put "${INTRO_BLOCKS[index].label}" in place`}
                aria-pressed={isPlaced}
                className="absolute left-0 top-0 flex touch-none items-center justify-center rounded-[10px] border-[1.5px] font-display leading-none outline-none focus-visible:ring-2 focus-visible:ring-p-link focus-visible:ring-offset-2 focus-visible:ring-offset-p-bg"
                data-block={block.id}
                style={style}
                type="button"
                onClick={(event) => {
                  // Keyboard activation only: pointer taps are handled on pointerup.
                  if (event.detail === 0 && phase === "play") {
                    wakeAudio();
                    place(block.id);
                  }
                }}
                onPointerCancel={onPointerUp}
                onPointerDown={onPointerDown(block.id)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
              >
                <span
                  ref={(el) => {
                    labelRefs.current[block.id] = el;
                  }}
                >
                  {INTRO_BLOCKS[index].label}
                </span>
              </button>
            );
          })}

          <p
            className="pointer-events-none absolute inset-x-0 bottom-5 px-6 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-p-muted sm:bottom-8"
            style={{ opacity: shown && phase === "play" ? 1 : 0, transition: "opacity 400ms ease" }}
          >
            {placed.length === 0 ? "Drag the blocks into place" : `${placed.length} of ${INTRO_BLOCKS.length}`}
          </p>
        </>
      )}
    </div>
  );
}

/** Small control that plays the intro again (for the bottom of the page). */
export function RebuildLink({ className }: { className?: string }) {
  return (
    <button className={className} type="button" onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>
      Rebuild <span aria-hidden="true">↺</span>
    </button>
  );
}
