import { FISH, oval, pose, type Creature } from "./creatures";
import type { Ctx, World } from "./world";

/** The water behind the rest of the page: deeper sections, deeper animals. */
export function createDepths(world: World, dive: HTMLElement, swim: HTMLCanvasElement, wx: Ctx) {
  let DW = 0,
    DH = 0,
    lanes: { y: number; dir: number; i: number }[] = [],
    homes: { kind: Creature; s: number; x: number; y: number; n: number; i: number; f: number }[] = [];
  const RES: readonly [Creature, number][] = [
    ["turtle", 34],
    ["octopus", 34],
    ["jelly", 32],
    ["puffer", 32],
    ["angler", 36]
  ];
  function chart() {
    const d = Math.min(2, devicePixelRatio || 1);
    DW = swim.offsetWidth;
    DH = swim.offsetHeight;
    swim.width = DW * d;
    swim.height = DH * d;
    wx.setTransform(d, 0, 0, d, 0, 0);
    const top = dive.getBoundingClientRect().top,
      tiny = DW <= 760,
      list = [...dive.querySelectorAll("section")],
      secs = list.map((s) => s.getBoundingClientRect());
    homes = secs.map((b, i) => ({
      kind: RES[i % RES.length][0],
      s: RES[i % RES.length][1] * (tiny ? 0.6 : 1.25),
      x: DW * 0.82,
      y: b.top - top + (tiny ? 22 : list[i].id === "projects" ? -4 : 58),
      n: 0,
      f: 1,
      i
    }));
    lanes = secs.slice(0, -1).map((b, i) => ({ y: (b.bottom + secs[i + 1].top) / 2 - top, dir: i % 2 ? -1 : 1, i }));
  }
  const specks = Array.from({ length: 46 }, (_, i) => [(i * 0.618) % 1, (i * 0.377) % 1, 0.6 + (i % 4) * 0.5]);
  function draw(now: number) {
    const t = world.still ? 0 : now / 1000,
      r = swim.getBoundingClientRect(),
      off = dive.getBoundingClientRect().top - r.top,
      px = world.mx - r.left,
      py = world.my - r.top,
      tiny = DW <= 760;
    wx.clearRect(0, 0, DW, DH);
    wx.fillStyle = "rgba(214,245,238,.22)";
    for (const [a, b, q] of specks) {
      const y = (((b * DH - t * 9 * q + off * 0.35 * q) % DH) + DH) % DH;
      oval(wx, (a + Math.sin(t * 0.2 + b * 9) * 0.01) * DW, y, q * 1.5, q * 1.5);
    }
    for (const l of lanes) {
      const y0 = l.y + off;
      if (y0 < -90 || y0 > DH + 90) continue;
      for (let i = 0; i < 6; i++) {
        const span = DW + 420,
          k = ((t * (34 + l.i * 5) + i * 47 + l.i * 330) % span) - 210,
          x = l.dir > 0 ? k : DW - k;
        let y = y0 + Math.sin(i * 2.2) * 20 + Math.sin(t * 1.4 + i) * 5,
          dx = x - px,
          dy = y - py,
          d = Math.hypot(dx, dy) || 1,
          p = Math.max(0, 90 - d);
        pose(
          wx,
          "fish",
          x + (dx / d) * p * 0.8,
          y + (dy / d) * p * 0.8,
          (tiny ? 9 : 13) + (i % 3) * 2.5,
          { t: t + i, face: l.dir, px, py, fast: p > 0, seed: i },
          FISH[(i + l.i) % 4]
        );
      }
    }
    for (const h of homes) {
      const y = h.y + off + Math.sin(t * 0.7 + h.i) * 9;
      if (y < -160 || y > DH + 160) continue;
      const x = h.x + Math.sin(t * 0.23 + h.i * 2) * DW * (tiny ? 0.03 : 0.045),
        near = Math.hypot(x - px, y - py) < h.s * 2.4 && !world.still;
      h.n += ((near ? 1 : 0) - h.n) * 0.12;
      const v = Math.cos(t * 0.23 + h.i * 2);
      h.f += ((h.kind === "jelly" || h.kind === "octopus" ? 1 : Math.sign(v)) - h.f) * 0.06;
      pose(wx, h.kind, x, y, h.s, { t, px, py, near: h.n, face: h.f, seed: h.i });
    }
  }
  return { chart, draw };
}
