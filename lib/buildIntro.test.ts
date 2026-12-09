import { describe, expect, it } from "vitest";
import {
  INTRO_BLOCKS,
  INTRO_STORAGE_KEY,
  clearSeen,
  distance,
  introBootScript,
  isComplete,
  isTap,
  keepInside,
  layoutIntro,
  markSeen,
  readSeen,
  shouldShowIntro,
  snaps
} from "./buildIntro";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k)
  };
}

const brokenStorage = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
  removeItem: () => {
    throw new Error("blocked");
  }
};

describe("when the intro shows", () => {
  it("shows on a first visit to the top of the page", () => {
    expect(shouldShowIntro({ seen: false, hash: "", reducedMotion: false })).toBe(true);
    expect(shouldShowIntro({ seen: false, hash: "#", reducedMotion: false })).toBe(true);
  });

  it("does not show again once finished or skipped", () => {
    expect(shouldShowIntro({ seen: true, hash: "", reducedMotion: false })).toBe(false);
  });

  it("does not show on a link to a section", () => {
    expect(shouldShowIntro({ seen: false, hash: "#projects", reducedMotion: false })).toBe(false);
    expect(shouldShowIntro({ seen: false, hash: "#about", reducedMotion: false })).toBe(false);
  });

  it("does not show for visitors who asked for reduced motion", () => {
    expect(shouldShowIntro({ seen: false, hash: "", reducedMotion: true })).toBe(false);
  });
});

describe("the seen flag", () => {
  it("is remembered, and can be cleared for a replay", () => {
    const storage = memoryStorage();
    expect(readSeen(storage)).toBe(false);
    markSeen(storage);
    expect(storage.getItem(INTRO_STORAGE_KEY)).toBe("done");
    expect(readSeen(storage)).toBe(true);
    clearSeen(storage);
    expect(readSeen(storage)).toBe(false);
  });

  it("ignores other values under the key", () => {
    expect(readSeen(memoryStorage({ [INTRO_STORAGE_KEY]: "maybe" }))).toBe(false);
  });

  it("survives missing or throwing storage", () => {
    expect(readSeen(null)).toBe(false);
    expect(readSeen(brokenStorage)).toBe(false);
    expect(() => markSeen(brokenStorage)).not.toThrow();
    expect(() => clearSeen(brokenStorage)).not.toThrow();
    expect(() => markSeen(undefined)).not.toThrow();
  });
});

describe("boot script", () => {
  /** Run the inline script in a fake page; report whether it showed the cover. */
  function boot(opts: { seen?: boolean; hash?: string; reducedMotion?: boolean; storageThrows?: boolean; noCover?: boolean }) {
    const attrs: Record<string, string> = {};
    const cover = {
      hidden: true,
      setAttribute: (k: string, v: string) => void (attrs[k] = v),
      getAttribute: (k: string) => attrs[k] ?? null
    };
    const html = { style: { overflow: "" } };
    const timers: Array<() => void> = [];
    const storage = opts.storageThrows ? brokenStorage : memoryStorage(opts.seen ? { [INTRO_STORAGE_KEY]: "done" } : {});
    const run = new Function("window", "document", "location", "localStorage", "setTimeout", introBootScript("cover"));
    run(
      { matchMedia: () => ({ matches: Boolean(opts.reducedMotion) }) },
      { getElementById: () => (opts.noCover ? null : cover), documentElement: html },
      { hash: opts.hash ?? "" },
      storage,
      (fn: () => void) => void timers.push(fn)
    );
    return { cover, attrs, html, timers };
  }

  it("agrees with shouldShowIntro in every case", () => {
    for (const seen of [false, true]) {
      for (const hash of ["", "#", "#projects"]) {
        for (const reducedMotion of [false, true]) {
          const { cover } = boot({ seen, hash, reducedMotion });
          expect(!cover.hidden, JSON.stringify({ seen, hash, reducedMotion })).toBe(
            shouldShowIntro({ seen, hash, reducedMotion })
          );
        }
      }
    }
  });

  it("flags the cover when it shows, and leaves <html> alone", () => {
    const { attrs, html } = boot({});
    expect(attrs["data-boot"]).toBe("1");
    expect(html.style.overflow).toBe("");
  });

  it("treats blocked storage as a first visit and never throws", () => {
    expect(boot({ storageThrows: true }).cover.hidden).toBe(false);
    expect(() => boot({ noCover: true })).not.toThrow();
  });

  it("uncovers the page by itself if the app never takes over", () => {
    const stuck = boot({});
    stuck.timers.forEach((fn) => fn());
    expect(stuck.cover.hidden).toBe(true);

    const ready = boot({});
    ready.cover.setAttribute("data-ready", "1");
    ready.timers.forEach((fn) => fn());
    expect(ready.cover.hidden).toBe(false);
  });
});

describe("layout", () => {
  const viewports: Array<[string, number, number]> = [
    ["small phone", 320, 568],
    ["phone", 375, 812],
    ["big phone", 430, 932],
    ["phone landscape", 812, 375],
    ["tablet", 768, 1024],
    ["laptop", 1440, 900],
    ["wide", 2560, 1300]
  ];

  it.each(viewports)("fits the %s viewport", (_name, w, h) => {
    const layout = layoutIntro(w, h);
    expect(layout.blocks.map((b) => b.id)).toEqual(INTRO_BLOCKS.map((b) => b.id));
    // Big enough for a thumb.
    expect(layout.blockHeight).toBeGreaterThanOrEqual(48);
    for (const block of layout.blocks) {
      expect(block.width).toBeGreaterThanOrEqual(88);
      for (const point of [block.start, block.slot, block.locked]) {
        expect(point.x - block.width / 2, `${block.id} left`).toBeGreaterThanOrEqual(0);
        expect(point.x + block.width / 2, `${block.id} right`).toBeLessThanOrEqual(w);
        expect(point.y - layout.blockHeight / 2, `${block.id} top`).toBeGreaterThanOrEqual(0);
        expect(point.y + layout.blockHeight / 2, `${block.id} bottom`).toBeLessThanOrEqual(h);
      }
    }
  });

  it.each(viewports)("starts no block already in place on the %s viewport", (_name, w, h) => {
    const layout = layoutIntro(w, h);
    for (const block of layout.blocks) {
      expect(snaps(block.start, block.slot, layout.tolerance), block.id).toBe(false);
    }
  });

  it("stacks the slots top to bottom without overlap, and closes the gaps when locked", () => {
    const layout = layoutIntro(1440, 900);
    for (let i = 1; i < layout.blocks.length; i += 1) {
      const above = layout.blocks[i - 1];
      const below = layout.blocks[i];
      expect(below.slot.y - above.slot.y).toBeGreaterThan(layout.blockHeight);
      expect(below.locked.y - above.locked.y).toBeCloseTo(layout.blockHeight);
      expect(below.locked.x).toBe(below.slot.x);
    }
  });

  it("has a generous snap distance", () => {
    expect(layoutIntro(375, 812).tolerance).toBeGreaterThanOrEqual(72);
    expect(layoutIntro(1440, 900).tolerance).toBeGreaterThanOrEqual(72);
  });
});

describe("snapping", () => {
  it("snaps within the tolerance and not beyond it", () => {
    const slot = { x: 100, y: 100 };
    expect(snaps({ x: 100, y: 100 }, slot, 72)).toBe(true);
    expect(snaps({ x: 150, y: 150 }, slot, 72)).toBe(true); // ~70.7 away
    expect(snaps({ x: 152, y: 152 }, slot, 72)).toBe(false);
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("tells a tap from a drag", () => {
    expect(isTap({ x: 10, y: 10 }, { x: 13, y: 14 })).toBe(true);
    expect(isTap({ x: 10, y: 10 }, { x: 40, y: 10 })).toBe(false);
  });

  it("is complete only when every block is placed", () => {
    expect(isComplete([])).toBe(false);
    expect(isComplete(["build", "something"])).toBe(false);
    expect(isComplete(new Set(["interesting", "build", "something"]))).toBe(true);
    expect(isComplete(["build", "build", "build"])).toBe(false);
  });

  it("keeps a dragged block inside the viewport", () => {
    expect(keepInside({ x: -50, y: 9999 }, 100, 60, 375, 812)).toEqual({ x: 50, y: 782 });
    expect(keepInside({ x: 200, y: 300 }, 100, 60, 375, 812)).toEqual({ x: 200, y: 300 });
  });
});

describe("the blocks", () => {
  it("spell the tagline, in order", () => {
    expect(INTRO_BLOCKS.map((b) => b.label).join(" ")).toBe("Build Something Interesting");
  });
});
