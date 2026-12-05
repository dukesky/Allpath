/**
 * Geometry for the "field of paths" motif on the personal site: a bundle of
 * lines that leaves one point and fans out, each on its own slow drift.
 *
 * Pure math in the unit square (x and y from 0 to 1), so the same paths can
 * be drawn by the animated hero canvas, by a static SVG (post headers) and by
 * the Open Graph image. Everything is derived from a seed: the same seed
 * always gives the same picture.
 */

export type FlowPath = {
  /** Where the path ends on the right edge (0 = top, 1 = bottom). */
  targetY: number;
  /** Sway amplitude as a fraction of the height. */
  amp: number;
  f1: number;
  f2: number;
  p1: number;
  p2: number;
  /** Drift speeds, radians per second. */
  s1: number;
  s2: number;
  /** Traveller: fraction of the path covered per second, and start offset. */
  speed: number;
  offset: number;
  /** One path is drawn in the accent colour: the one path among many. */
  accent: boolean;
};

/** Where every path starts on the left edge. */
export const FLOW_ORIGIN_Y = 0.86;

/** Small deterministic PRNG (mulberry32). Returns numbers in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a), for seeding from a slug. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function buildFlowPaths(count: number, seed: number): FlowPath[] {
  const rand = seededRandom(seed);
  const n = Math.max(1, Math.floor(count));
  const accentAt = Math.floor(n * 0.38);
  return Array.from({ length: n }, (_, i) => {
    const slot = n === 1 ? 0.5 : i / (n - 1);
    return {
      targetY: 0.05 + slot * 0.9 + (rand() - 0.5) * 0.04,
      amp: 0.018 + rand() * 0.03,
      f1: 0.7 + rand() * 0.9,
      f2: 1.6 + rand() * 1.6,
      p1: rand() * Math.PI * 2,
      p2: rand() * Math.PI * 2,
      s1: 0.12 + rand() * 0.2,
      s2: 0.08 + rand() * 0.16,
      speed: 0.028 + rand() * 0.03,
      offset: rand(),
      accent: i === accentAt
    };
  });
}

/** Height of a path at horizontal position `u` (0..1) and time `t` seconds. */
export function flowY(path: FlowPath, u: number, t: number): number {
  const spread = Math.pow(u, 1.5); // stay bundled near the origin, then fan out
  const sway =
    (Math.sin(Math.PI * 2 * path.f1 * u + path.p1 + t * path.s1) +
      0.5 * Math.sin(Math.PI * 2 * path.f2 * u + path.p2 - t * path.s2)) /
    1.5;
  return FLOW_ORIGIN_Y + (path.targetY - FLOW_ORIGIN_Y) * spread + path.amp * u * sway;
}

/** The path as `segments + 1` points in the unit square. */
export function flowPoints(path: FlowPath, t: number, segments = 48): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments;
    points.push([u, flowY(path, u, t)]);
  }
  return points;
}

/** Where the path's traveller is at time `t`, with a fade at both ends. */
export function travellerAt(path: FlowPath, t: number): { u: number; y: number; alpha: number } {
  const u = (((path.offset + t * path.speed) % 1) + 1) % 1;
  const alpha = Math.min(1, u / 0.12, (1 - u) / 0.12);
  return { u, y: flowY(path, u, t), alpha: Math.max(0, alpha) };
}

/** SVG path data for a static drawing in a `width` × `height` box. */
export function flowSvgPath(path: FlowPath, width: number, height: number, t = 0, segments = 40): string {
  return flowPoints(path, t, segments)
    .map(([u, y], i) => `${i === 0 ? "M" : "L"}${(u * width).toFixed(1)} ${(y * height).toFixed(1)}`)
    .join(" ");
}
