import { FISH, oval, pose } from "./creatures";
import type { Sea } from "./sea";
import { ease, lerp, type Ctx, type World } from "./world";

/** The name: glass letters full of sea, each one afloat, and the crab that climbs the Z. */
type Letter = {
  c: string;
  k: number;
  x: number;
  w: number;
  cw: number;
  ch: number;
  pad: number;
  base: number;
  rim: HTMLCanvasElement;
  shine: HTMLCanvasElement;
  body: HTMLCanvasElement;
  b: Ctx;
  y: number;
  vy: number;
  a: number;
  va: number;
  slosh: number;
  wet: number;
  sy: number;
  out: boolean;
};

export function context(canvas: HTMLCanvasElement): Ctx {
  const c = canvas.getContext("2d");
  if (!c) throw new Error("canvas is not available");
  return c;
}
const NAME = [..."Tian Zhang"];
const guests = [0, 1, 2, 3].map((i) => ({
  c: FISH[[0, 2, 1, 3][i]],
  o: i * 0.27 + 0.05,
  y: [0.62, 0.4, 0.74, 0.52][i],
  s: [0.1, 0.075, 0.085, 0.07][i],
  i
}));
export type Letters = ReturnType<typeof createLetters>;
export function createLetters(world: World, sea: Sea, kx: Ctx, fontFamily: string) {
  let glass: Letter[] = [],
    GS = 0,
    gw = 0;
  function cast() {
    const d = Math.min(2, devicePixelRatio || 1),
      g = context(document.createElement("canvas")),
      F = (s: number) => `${s}px ${fontFamily}`;
    g.font = F(100);
    const adv = NAME.map((c) => (c === " " ? 26 : g.measureText(c).width + 7)),
      sum = adv.reduce((a, b) => a + b, 0);
    GS = Math.min(((world.W - (world.small ? 28 : 110)) / sum) * 100, world.H * 0.34);
    gw = (sum * GS) / 100;
    let x = (world.W - gw) / 2;
    const was = glass;
    glass = [];
    NAME.forEach((c, k) => {
      const w = (adv[k] * GS) / 100;
      if (c !== " ") {
        const pad = GS * 0.14,
          cw = w + pad * 2,
          ch = GS * 1.36,
          mk = (): [HTMLCanvasElement, Ctx] => {
            const m = document.createElement("canvas");
            m.width = cw * d;
            m.height = ch * d;
            const q = context(m);
            q.scale(d, d);
            q.font = F(GS);
            q.textBaseline = "alphabetic";
            q.lineJoin = "round";
            return [m, q];
          };
        const base = GS * 0.94,
          [rim, r] = mk(),
          [body, b] = mk(),
          [shine, s] = mk();
        r.strokeStyle = "#fff";
        r.lineWidth = GS * 0.085;
        r.strokeText(c, pad, base);
        /* light along the upper left edge: the glyph minus itself, shifted */
        s.fillStyle = "#fff";
        s.fillText(c, pad + GS * 0.025, base + GS * 0.03);
        s.globalCompositeOperation = "destination-out";
        s.fillText(c, pad + GS * 0.05, base + GS * 0.062);
        s.globalCompositeOperation = "destination-in";
        s.fillText(c, pad, base);
        glass.push({
          c,
          x: x + w / 2,
          w,
          cw,
          ch,
          pad,
          base,
          rim,
          shine,
          body,
          b,
          y: 0,
          vy: 0,
          a: 0,
          va: 0,
          k: glass.length,
          slosh: 0,
          wet: 0,
          sy: world.H * 2,
          out: !!was[glass.length]?.out
        });
      }
      x += w;
    });
  }
  function letterAt(x: number, y: number) {
    return glass.find((l) => Math.abs(x - l.x) < l.w / 2 && y > l.sy - GS * 0.8 && y < l.sy + GS * 0.1);
  }
  function paint(t: number, dt: number, L: number) {
    if (world.open <= 0.12) return;
    const r = world.scene.getBoundingClientRect(),
      px = world.mx - r.left,
      py = world.my - r.top,
      tt = world.still ? 0 : t;
    for (const l of glass) {
      /* letters surface one after another */
      const p = Math.max(0, Math.min(1, (world.open - 0.2 - l.k * 0.045) / 0.42)),
        rise = ease(p);
      if (!world.still) {
        const slope = Math.atan((world.surf(l.x + l.w * 0.4, t) - world.surf(l.x - l.w * 0.4, t)) / (l.w * 0.8)),
          hit = letterAt(px, py) === l && !world.still ? 1 : 0;
        const gy = world.surf(l.x, t) * 1.2 + (l === pushed ? GS * 0.62 : hit * GS * 0.05);
        l.vy += ((gy - l.y) * 42 - l.vy * 4.2) * dt;
        l.y += l.vy * dt;
        l.va += ((slope * 1.5 + Math.sin(t * 0.8 + l.k * 1.3) * 0.022 - l.a) * 34 - l.va * 3.4) * dt;
        l.a += l.va * dt;
        l.slosh += (-l.a * 1.5 - l.va * 0.18 - l.slosh) * Math.min(1, dt * 5);
        if (p > 0.5 && !l.out) {
          l.out = true;
          l.wet = 1;
          world.splash(l.x, -5, 3);
          sea.spray(l.x, L, 9, 260);
        }
        if (l.wet > 0) {
          l.wet -= dt / 4.5;
          if (Math.random() < dt * 13 * l.wet * l.wet) drip(l);
        }
      }
      if (p < 0.3) {
        l.out = false;
        l.wet = 0;
        if (l.c === "Z") crabGo = -1;
      }
      l.sy = L + GS * 0.045 + l.y + (1 - rise) * GS * 1.7;
      const b = l.b,
        top = l.base - GS * 0.47;
      b.globalCompositeOperation = "source-over";
      b.clearRect(0, 0, l.cw, l.ch);
      b.fillStyle = "#d9f6ee";
      b.fillText(l.c, l.pad, l.base);
      b.globalCompositeOperation = "source-atop";
      const wave = (x: number, q: number) =>
        top + q + (x - l.cw / 2) * Math.tan(l.slosh) + Math.sin((x * 0.05 * 200) / GS + tt * 2 + l.k) * GS * 0.014;
      const fill = (q: number, c: string | CanvasGradient) => {
        b.fillStyle = c;
        b.beginPath();
        b.moveTo(0, l.ch);
        for (let x = 0; x <= l.cw + 6; x += 6) b.lineTo(x, wave(x, q));
        b.lineTo(l.cw + 6, l.ch);
        b.fill();
      };
      fill(-GS * 0.035, "#8fe0d4");
      fill(-GS * 0.012, "#f6fffb");
      const g = b.createLinearGradient(0, top, 0, l.base + GS * 0.2);
      g.addColorStop(0, "#25a7ad");
      g.addColorStop(0.5, "#127489");
      g.addColorStop(1, "#0c4763");
      fill(0, g);
      b.save();
      b.translate(-(l.x - l.cw / 2), 0);
      for (const f of guests) {
        const x = (world.W - gw) / 2 + (((f.o + tt * 0.022 * (1 + f.i * 0.12)) % 1.1) - 0.05) * gw,
          s = f.s * GS;
        if (Math.abs(x - l.x) > l.w) continue;
        pose(
          b,
          "fish",
          x,
          l.base - GS * 0.47 + GS * 0.47 * f.y + Math.sin(tt * 1.3 + f.i * 2) * GS * 0.025,
          s,
          { t: tt + f.i, face: 1, px, py: py - l.sy + l.base, seed: f.i },
          f.c
        );
      }
      b.restore();
      b.fillStyle = "rgba(255,255,255,.6)";
      for (let i = 0; i < 4; i++) {
        const q = (tt * 0.16 + i * 0.27 + l.k * 0.37) % 1;
        oval(
          b,
          l.pad + l.w * (0.2 + 0.6 * ((i * 0.618 + l.k * 0.3) % 1)) + Math.sin(tt * 2 + i) * 2,
          l.base - q * GS * 0.44,
          GS * 0.011 * (1 + (i % 2)),
          GS * 0.011 * (1 + (i % 2))
        );
      }
      if (l.wet > 0)
        for (let i = 0; i < 6; i++) {
          const q = (tt * (0.35 + 0.12 * (i % 3)) + i * 0.37 + l.k * 0.21) % 1,
            x = l.pad + l.w * (0.14 + 0.72 * ((i * 0.618 + l.k * 0.27) % 1)),
            y = l.base - GS * 0.82 + q * GS * 0.85,
            h = GS * (0.07 + 0.05 * (i % 3)),
            z = GS * 0.013;
          b.globalAlpha = Math.min(1, l.wet * 1.6) * 0.85;
          b.fillStyle = "#fff";
          b.beginPath();
          b.moveTo(x, y - h);
          b.quadraticCurveTo(x + z * 0.6, y - z, x + z, y);
          b.arc(x, y, z, 0, Math.PI);
          b.quadraticCurveTo(x - z * 0.6, y - z, x, y - h);
          b.fill();
          b.globalAlpha = 1;
        }
      kx.save();
      kx.translate(l.x, l.sy);
      kx.rotate(l.a);
      kx.shadowColor = "rgba(120,50,60,.28)";
      kx.shadowBlur = GS * 0.07;
      kx.shadowOffsetY = GS * 0.025;
      kx.drawImage(l.rim, -l.cw / 2, -l.base, l.cw, l.ch);
      kx.shadowColor = "transparent";
      kx.drawImage(l.body, -l.cw / 2, -l.base, l.cw, l.ch);
      kx.globalAlpha = 0.75;
      kx.drawImage(l.shine, -l.cw / 2, -l.base, l.cw, l.ch);
      if (l.c === "Z") {
        kx.globalAlpha = 1;
        climb(l, p, dt, tt, px, py, L);
      }
      kx.restore();
    }
    falling(dt, t, L);
  }
  /* water running off the letters */
  const drips: { x: number; y: number; vy: number; r: number; hang: number }[] = [];
  function drip(l: Letter) {
    if (drips.length < 70)
      drips.push({
        x: l.x + (Math.random() - 0.5) * l.w * 0.86,
        y: l.sy - GS * (0.12 + Math.random() * 0.42),
        vy: 0,
        r: GS * (0.009 + Math.random() * 0.011) + 0.6,
        hang: 0.25 + Math.random() * 0.3
      });
  }
  function falling(dt: number, t: number, L: number) {
    for (let i = drips.length - 1; i >= 0; i--) {
      const d = drips[i];
      if (d.hang > 0) d.hang -= dt;
      else {
        d.vy += 720 * dt;
        d.y += d.vy * dt;
      }
      if (d.y > L + world.surf(d.x, t)) {
        world.splash(d.x, 0.5, 1);
        drips.splice(i, 1);
        continue;
      }
      const k = d.r * (d.hang > 0 ? 1.6 : 2.6 + d.vy * 0.004);
      kx.fillStyle = "#f4fffc";
      kx.strokeStyle = "rgba(37,150,160,.4)";
      kx.lineWidth = 1;
      kx.beginPath();
      kx.moveTo(d.x, d.y - k);
      kx.quadraticCurveTo(d.x + d.r * 0.5, d.y - d.r, d.x + d.r, d.y);
      kx.arc(d.x, d.y, d.r, 0, Math.PI);
      kx.quadraticCurveTo(d.x - d.r * 0.5, d.y - d.r, d.x, d.y - k);
      kx.fill();
      kx.stroke();
    }
  }
  /* the crab climbs the Z out of the water: up the slope, round the corner, along the top */
  let crabUp = 0,
    crabGo = -1,
    crabFall: { x: number; y: number; vx: number; vy: number; a: number; va: number } | null = null,
    crabAt: { x: number; y: number; s: number } | null = null;
  const ROUTE = [
    [-0.36, 0.12],
    [-0.3, -0.1],
    [0.2, -0.5],
    [0.5, -0.58],
    [0.47, -0.78],
    [0, -0.8]
  ];
  function climb(l: Letter, p: number, dt: number, tt: number, px: number, py: number, L: number) {
    const s = Math.max(GS * 0.085, 10),
      n = ROUTE.length - 1;
    if (crabFall) {
      const f = crabFall;
      f.vy += 900 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.a += f.va * dt;
      crabAt = null;
      kx.save();
      kx.rotate(-l.a);
      pose(kx, "crab", f.x - l.x, f.y - l.sy, s, {
        t: tt,
        px: 0,
        py: -999,
        near: 1,
        fast: true,
        tilt: f.a,
        seed: 3,
        claw: "#f6c3b0"
      });
      kx.restore();
      if (f.y > L + s && f.vy > 0) {
        world.splash(f.x, 7, 2);
        sea.spray(f.x, L, 12, 240);
        crabFall = null;
        crabGo = -1.4;
      }
      return;
    }
    if (p < 1) return;
    if (world.still) crabGo = n;
    else if (crabGo < n) {
      const q = crabGo < 0 ? 1 : 0.75 + 0.6 * Math.max(0, Math.sin(tt * 5));
      crabGo = Math.min(n, crabGo + dt * q * (crabGo > 4 ? 0.9 : 1.15));
    }
    if (crabGo < 0) return;
    const k = Math.min(n - 1, crabGo | 0),
      m = crabGo - k,
      A = ROUTE[k],
      B = ROUTE[k + 1],
      x = lerp(A[0], B[0], m) * l.w,
      top = crabGo >= 4 ? -s * 0.55 : 0,
      y =
        lerp(A[1], B[1], m) * GS +
        (crabGo >= 4 ? GS * 0.055 + top : 0) -
        (crabGo < n ? Math.abs(Math.sin(tt * 11)) * s * 0.12 : 0);
    const near =
      (crabGo >= n && Math.hypot(px - l.x - x, py - l.sy - y) < GS * 0.3) || (crabGo >= n && crabWave > 0) ? 1 : 0;
    if (crabGo < n) crabWave = 1.6;
    else crabWave -= dt;
    crabUp += (near - crabUp) * 0.12;
    crabAt = { x: l.x + x, y: l.sy + y, s };
    pose(kx, "crab", x, y, s, {
      t: tt,
      px: px - l.x,
      py: py - l.sy,
      near: crabUp,
      fast: crabGo < n,
      tilt: k === 1 || k === 2 ? -0.45 : k === 3 ? -0.9 : 0,
      seed: 3,
      claw: "#f6c3b0"
    });
  }
  let crabWave = 0,
    pushed: Letter | null = null;
  function tumble(vx: number) {
    if (crabAt && !crabFall) crabFall = { x: crabAt.x, y: crabAt.y, vx, vy: -430, a: 0, va: vx * 0.05 };
  }
  /* press a letter under and let go: it pops back up and sheds water */
  function poke(x: number, y: number) {
    if (!world.opening || world.still) return false;
    if (crabAt && Math.hypot(x - crabAt.x, y - crabAt.y) < crabAt.s * 1.9) {
      tumble(-150);
      return true;
    }
    const l = letterAt(x, y);
    if (!l) return false;
    pushed = l;
    world.splash(l.x, 5, 3);
    for (let i = 0; i < 8; i++) sea.bubble(l.x + (Math.random() - 0.5) * l.w, world.level() + 30 + Math.random() * 30);
    return true;
  }
  function letGo() {
    if (!pushed) return;
    const l = pushed;
    pushed = null;
    l.vy -= GS * 3.4;
    l.wet = 1;
    world.splash(l.x, -8, 3);
    sea.spray(l.x, world.level(), 16, 330);
    if (l.c === "Z") tumble(170);
  }

  /** A float surfacing under the name lifts the letters it hits. */
  function nudge(x: number, reach: number) {
    for (const l of glass) if (Math.abs(l.x - x) < reach) l.vy -= GS * 0.9;
  }
  return { cast, paint, poke, letGo, nudge };
}
