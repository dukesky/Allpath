import { describe, expect, it } from "vitest";
import { getPersonalBlogPost } from "./personalBlog";
import { FLOATS, sectionOrder } from "./ocean/floats";
import { placeFloats, rankAt, surfaceCount, waterLevel } from "./ocean/layout";
import { biggestClimber, judgments, rankItems } from "./ocean/ranking";
import { BOOT_SCRIPT, VISIT_KEY, parseSaved, startsOpen } from "./ocean/visit";

const N = FLOATS.length;
const at = (id: string) => FLOATS.findIndex((f) => f.id === id);
const start = rankItems(FLOATS, []);
const pull = (id: string, rank: number, before = start) => {
  const item = at(id);
  return rankItems(FLOATS, judgments(item, rank, before), { item, rank });
};

describe("floats", () => {
  it("are listed in the order a new visitor sees", () => {
    expect(start).toEqual(FLOATS.map((_, i) => i));
  });

  it("have unique ids, equal trait lists, and labels that fit a phone", () => {
    expect(new Set(FLOATS.map((f) => f.id)).size).toBe(N);
    expect(new Set(FLOATS.map((f) => f.traits.length)).size).toBe(1);
    for (const f of FLOATS) expect(f.label.length, f.label).toBeLessThanOrEqual(34);
  });

  it("only link to posts that exist, sections of the page, and https addresses", () => {
    for (const { link } of FLOATS) {
      if ("post" in link) expect(getPersonalBlogPost(link.post)).toBeDefined();
      else expect(link.href).toMatch(/^(https:\/\/|#(work|contact)$)/);
    }
  });

  it("order the page sections by their best float", () => {
    expect(sectionOrder(start)).toEqual(["work", "project", "paper", "essay"]);
    expect(sectionOrder([at("snake"), at("future"), ...start])[0]).toBe("essay");
  });
});

describe("ranking model", () => {
  it("keeps the pulled float where it was dropped and loses none", () => {
    for (let item = 0; item < N; item++)
      for (const rank of [0, 5, N - 1]) {
        const order = rankItems(FLOATS, judgments(item, rank, start), { item, rank });
        expect(order[rank]).toBe(item);
        expect([...order].sort((a, b) => a - b)).toEqual(start);
      }
  });

  it("brings related floats up with it", () => {
    const order = pull("snake", 0);
    expect(order.indexOf(at("tennis"))).toBeLessThan(start.indexOf(at("tennis")));
    expect(order.indexOf(at("bag"))).toBeLessThan(start.indexOf(at("bag")));
    const climber = biggestClimber(start, order, at("snake"));
    expect(climber).not.toBeNull();
    expect(climber).not.toBe(at("snake"));
  });

  it("reads a move down as losing to everything it passed", () => {
    expect(judgments(0, 2, [0, 1, 2, 3])).toEqual([[1, 0], [2, 0]]);
    expect(judgments(2, 0, [0, 1, 2, 3])).toEqual([[2, 0], [2, 1], [2, 3]]);
  });

  it("names nobody when nothing climbed", () => {
    expect(biggestClimber(start, start, 0)).toBeNull();
  });
});

describe("where floats rest", () => {
  const SIZES = [[320, 560], [375, 812], [768, 1024], [1000, 560], [1280, 800], [1920, 1080]];
  const views = SIZES.flatMap(([width, height]) =>
    [false, true].map((opened) => ({ width, height, opened, level: waterLevel(width, height, opened ? 1 : 0) }))
  );
  const widthsFor = (w: number) => FLOATS.map((f) => f.label.length * (w <= 760 ? 7.2 : 8) + 40);

  it("is inside the scene and in or on the water, at every size", () => {
    for (const view of views) {
      const widths = widthsFor(view.width);
      placeFloats(view, start, widths, start).forEach((p, i) => {
        const where = `${view.width}x${view.height} opened=${view.opened} ${FLOATS[i].id}`;
        expect(p.x - widths[i] / 2, where).toBeGreaterThanOrEqual(0);
        expect(p.x + widths[i] / 2, where).toBeLessThanOrEqual(view.width);
        expect(p.y, where).toBeGreaterThanOrEqual(view.level);
        expect(p.y, where).toBeLessThan(view.height - 20);
      });
    }
  });

  it("matches the rank a float gets when dropped there", () => {
    for (const view of views) {
      const spots = placeFloats(view, start, widthsFor(view.width), start);
      const ranks = start.map((i) => rankAt(view, spots[i].y, N));
      expect(ranks[0]).toBe(0);
      ranks.forEach((r, i) => expect(Math.abs(r - i), `${view.width} opened=${view.opened} rank ${i}`).toBeLessThanOrEqual(2));
    }
  });

  it("gives the top rank above the water and a real rank below the page", () => {
    for (const view of views) {
      expect(rankAt(view, -500, N)).toBe(0);
      const low = rankAt(view, 9999, N);
      expect(low).toBeGreaterThan(N - 4);
      expect(low).toBeLessThan(N);
    }
  });

  it("leaves more floats at the surface on a wide screen", () => {
    expect([surfaceCount(375), surfaceCount(1280)]).toEqual([1, 3]);
  });
});

describe("coming back", () => {
  const saved = { open: true, order: start, judged: [[1, 0]], picks: 1 };

  it("restores a saved visit", () => {
    expect(parseSaved(JSON.stringify(saved), N)).toEqual(saved);
  });

  it("ignores broken state and state from another version of the page", () => {
    const bad = [
      null,
      "",
      "{",
      "null",
      "3",
      JSON.stringify({ ...saved, order: start.slice(1) }),
      JSON.stringify({ ...saved, order: start.map(() => 0) }),
      JSON.stringify({ ...saved, order: [...start.slice(1), 99] }),
      JSON.stringify({ ...saved, judged: [[0, 99]] }),
      JSON.stringify({ ...saved, picks: "1" })
    ];
    for (const raw of bad) expect(parseSaved(raw, N), String(raw)).toBeNull();
  });

  it("skips the first screen for section links and return visits only", () => {
    expect(startsOpen("", null)).toBe(false);
    expect(startsOpen("#", null)).toBe(false);
    expect(startsOpen("#work", null)).toBe(true);
    expect(startsOpen("", { open: true })).toBe(true);
    expect(startsOpen("", { open: false })).toBe(false);
  });

  it("has a boot script that agrees, and survives blocked storage", () => {
    const run = (hash: string, getItem: () => string | null) => {
      const dataset: Record<string, string> = {};
      new Function("document", "location", "sessionStorage", "setTimeout", BOOT_SCRIPT)(
        { currentScript: { parentElement: { dataset } } },
        { hash },
        { getItem },
        () => 0
      );
      return dataset.mode;
    };
    expect(run("", () => null)).toBe("intro");
    expect(run("#work", () => null)).toBe("open");
    expect(run("", () => JSON.stringify(saved))).toBe("open");
    expect(run("", () => "{")).toBe("intro");
    expect(run("", () => { throw new Error("blocked"); })).toBe("intro");
    expect(BOOT_SCRIPT).toContain(VISIT_KEY);
  });
});
