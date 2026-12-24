import { FISH, coral, oval, pose, weed } from "./creatures";
import { ease, lerp, type Ctx, type World } from "./world";

/** The first screen's picture: sky behind the name, water and its animals in front of it. */
type Rgb = readonly number[];
const mix = (a: Rgb, b: Rgb, t: number) => a.map((q, k) => Math.round(q + (b[k] - q) * t)),
  rgb = (c: Rgb, a = 1) => `rgba(${c.join(",")},${a})`;
const LAG = [62, 184, 172],
  MID = [28, 134, 142],
  SHELF = [23, 112, 122],
  DEEP = [13, 74, 98];
export type Sea = ReturnType<typeof createSea>;
export function createSea(world: World, kx: Ctx, cx: Ctx) {
  const bubbles: { x: number; y: number; r: number; p: number }[] = [],
    drops: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  function bubble(x: number, y: number, r?: number) {
    if (!world.still && bubbles.length < 90)
      bubbles.push({ x, y, r: r || 1.5 + Math.random() * 4, p: Math.random() * 6 });
  }
  function spray(x: number, y: number, n: number, pow: number) {
    if (world.still) return;
    for (let i = 0; i < n; i++)
      drops.push({
        x: x + (Math.random() - 0.5) * 70,
        y,
        vx: (Math.random() - 0.5) * 190,
        vy: -pow * (0.4 + Math.random() * 0.8),
        r: 1.5 + Math.random() * 3
      });
  }

  const CLOUDS = [
    [0.62, 0.34, 1.1, 0.006],
    [0.14, 0.6, 0.8, 0.009],
    [0.9, 0.72, 0.7, 0.012],
    [0.4, 0.8, 0.55, 0.008]
  ];
  function cloud(g: Ctx, x: number, y: number, s: number, a: number) {
    g.fillStyle = `rgba(255,246,238,${a})`;
    g.beginPath();
    g.moveTo(x - 74 * s, y);
    g.bezierCurveTo(x - 80 * s, y - 24 * s, x - 44 * s, y - 32 * s, x - 36 * s, y - 22 * s);
    g.bezierCurveTo(x - 28 * s, y - 56 * s, x + 16 * s, y - 56 * s, x + 22 * s, y - 28 * s);
    g.bezierCurveTo(x + 38 * s, y - 42 * s, x + 66 * s, y - 30 * s, x + 62 * s, y - 14 * s);
    g.bezierCurveTo(x + 86 * s, y - 16 * s, x + 86 * s, y, x + 78 * s, y);
    g.closePath();
    g.fill();
  }
  const boat: { x: number | null } = { x: null };
  let lastPX: number | null = null,
    sway = 0;
  function paintSky(t: number, L: number, e: number) {
    kx.clearRect(0, 0, world.W, world.H);
    /* low sun: just touching the water in the intro, higher once the world.level drops */
    const sx0 = world.W * (world.small ? 0.8 : 0.74),
      sr = Math.min(world.W, world.H) * (world.small ? 0.17 : 0.15),
      sy = L - sr * (0.12 + e * 0.9);
    const q = kx.createRadialGradient(sx0, sy, sr * 0.6, sx0, sy, sr * 4.4);
    q.addColorStop(0, "rgba(255,244,200,.75)");
    q.addColorStop(1, "rgba(255,230,190,0)");
    kx.fillStyle = q;
    kx.fillRect(0, 0, world.W, world.H);
    kx.fillStyle = "#fff3cf";
    kx.beginPath();
    kx.arc(sx0, sy, sr, 0, 7);
    kx.fill();
    for (const c of CLOUDS) {
      const span = world.W + 320,
        x = ((((c[0] * world.W + t * c[3] * world.W) % span) + span) % span) - 160;
      cloud(kx, x, L * (world.small ? 0.45 + c[1] * 0.45 : c[1]), c[2] * (world.small ? 0.62 : 1.1), 0.62);
    }
    /* a paper boat rides the far swell */
    const far = (x: number) =>
      L - 9 + (world.still ? 0 : Math.sin(x * 0.011 + t * 0.7) * 5 + Math.sin(x * 0.023 - t) * 2);
    if (boat.x == null) boat.x = world.W * 0.42;
    if (!world.still) boat.x += 0.16;
    if (boat.x > world.W + 60) boat.x = -60;
    const by = far(boat.x) + world.surf(boat.x, t) * 0.5,
      ba = world.still ? 0 : Math.sin(t * 1.2) * 0.09,
      k = world.small ? 0.7 : 1;
    kx.save();
    kx.translate(boat.x, by);
    kx.rotate(ba);
    kx.scale(k, k);
    kx.fillStyle = "#fff";
    kx.beginPath();
    kx.moveTo(-32, -15);
    kx.lineTo(32, -15);
    kx.lineTo(18, 10);
    kx.lineTo(-18, 10);
    kx.fill();
    kx.fillStyle = "#f6d9d3";
    kx.beginPath();
    kx.moveTo(-14, -15);
    kx.lineTo(0, -38);
    kx.lineTo(0, -15);
    kx.fill();
    kx.fillStyle = "#fff";
    kx.beginPath();
    kx.moveTo(14, -15);
    kx.lineTo(0, -38);
    kx.lineTo(0, -15);
    kx.fill();
    kx.fillStyle = "#ff6b4a";
    kx.fillRect(-29.5, -11, 59, 4);
    kx.restore();
    kx.fillStyle = "#86cfc3";
    kx.beginPath();
    kx.moveTo(0, world.H);
    for (let x = 0; x <= world.W + 10; x += 10) kx.lineTo(x, far(x));
    kx.lineTo(world.W + 10, world.H);
    kx.fill();
  }

  /* world.small fish that move as a school */
  const school = Array.from({ length: 9 }, (_, i) => ({
    x: -60 - i * 26,
    y: 0,
    vx: 40,
    vy: 0,
    s: [12, 15, 10, 13, 17, 11, 14, 10, 12][i],
    c: FISH[i % 4],
    ox: Math.cos(i * 2.4) * (34 + i * 9),
    oy: Math.sin(i * 2.4) * (20 + i * 6),
    f: 1,
    i,
    fast: false
  }));
  const puff = { x: null as number | null, y: 0, n: 0, f: -1 },
    octo = { x: null as number | null, y: 0, vx: 0, vy: 0, on: 8, n: 0, ink: 0, ix: 0, iy: 0 },
    shore = { x: null as number | null, v: 0, n: 0 };
  function swimSchool(dt: number, t: number, L: number, pt: { x: number; y: number }) {
    let ax = world.W * (0.5 + 0.4 * Math.sin(t * 0.13)),
      ay = lerp(L, world.H, world.small ? 0.5 : 0.52) + Math.sin(t * 0.21) * (world.H - L) * 0.24;
    if (world.held) {
      ax = world.held.x;
      ay = world.held.y + 70;
    }
    for (const f of school) {
      if (world.still) {
        f.x = world.W * 0.5 + f.ox * 2;
        f.y = lerp(L, world.H, 0.5) + f.oy * 2;
        f.f = 1;
        continue;
      }
      if (!f.y) f.y = ay + f.oy;
      let gx = ax + f.ox * (world.small ? 0.75 : 1.3),
        gy = ay + f.oy * (world.small ? 0.8 : 1.2),
        k = world.held ? 3.6 : 1.1;
      let fx = (gx - f.x) * k,
        fy = (gy - f.y) * k;
      const dx = f.x - pt.x,
        dy = f.y - pt.y,
        d = Math.hypot(dx, dy);
      f.fast = false;
      if (!world.held && d < 110) {
        const p = (110 - d) * 22;
        fx += (dx / (d || 1)) * p;
        fy += (dy / (d || 1)) * p;
        f.fast = true;
      }
      if (f.y < L + 34) fy += (L + 34 - f.y) * 30;
      f.vx += fx * dt;
      f.vy += fy * dt;
      const v = Math.hypot(f.vx, f.vy),
        max = world.held ? 430 : f.fast ? 340 : 85;
      if (v > max) {
        f.vx *= max / v;
        f.vy *= max / v;
      }
      f.vx *= 1 - 1.1 * dt;
      f.vy *= 1 - 1.6 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (v > 150) f.fast = true;
      if (Math.abs(f.vx) > 7) f.f += (Math.sign(f.vx) - f.f) * Math.min(1, dt * 8);
      if (Math.random() < dt * 0.12) bubble(f.x + f.f * f.s, f.y, 2);
    }
  }
  function paintSea(t: number, dt: number, L: number) {
    const e = ease(world.open),
      tt = world.still ? 0 : t,
      r = world.scene.getBoundingClientRect(),
      pt = { x: world.mx - r.left, y: world.my - r.top };
    cx.clearRect(0, 0, world.W, world.H);
    const g = cx.createLinearGradient(0, L, 0, world.H);
    g.addColorStop(0, rgb(LAG, 0.8));
    g.addColorStop(0.09, rgb(mix(LAG, MID, 0.35), 0.93));
    g.addColorStop(0.42, rgb(mix(MID, mix(LAG, SHELF, 0.65), e), 0.985));
    g.addColorStop(1, rgb(mix(DEEP, SHELF, e)));
    const line = () => {
      cx.beginPath();
      cx.moveTo(0, world.H);
      for (let x = 0; x <= world.W + 8; x += 8) cx.lineTo(x, L + world.surf(x, t));
      cx.lineTo(world.W + 8, world.H);
      cx.closePath();
    };
    line();
    cx.fillStyle = g;
    cx.fill();
    cx.save();
    line();
    cx.clip();
    /* light falling through the surface */
    for (let i = 0; i < 6; i++) {
      const x = world.W * ((i * 0.19 + 0.06 + Math.sin(tt * 0.07 + i) * 0.03) % 1.1),
        w = world.W * (0.035 + 0.02 * (i % 3)),
        len = (world.H - L) * (0.5 + 0.13 * (i % 3)),
        q = cx.createLinearGradient(0, L, 0, L + len),
        a = 0.13 + 0.05 * Math.sin(tt * 0.5 + i * 2);
      q.addColorStop(0, `rgba(255,250,214,${a})`);
      q.addColorStop(1, "rgba(255,250,214,0)");
      cx.fillStyle = q;
      cx.beginPath();
      cx.moveTo(x, L - 20);
      cx.lineTo(x + w, L - 20);
      cx.lineTo(x + w * 2.1 - len * 0.24, L + len);
      cx.lineTo(x - w * 0.5 - len * 0.24, L + len);
      cx.fill();
    }
    /* sun glitter just under the surface */
    cx.lineCap = "round";
    cx.strokeStyle = "rgba(255,250,224,.42)";
    cx.lineWidth = 2.4;
    const gx0 = world.W * (world.small ? 0.8 : 0.74);
    for (let i = 0; i < 13; i++) {
      const y = L + 13 + i * 7.5,
        w = (7 + 15 * Math.abs(Math.sin(tt * 0.9 + i * 1.7))) * (1 - i / 17),
        x = gx0 + Math.sin(tt * 0.6 + i * 2.3) * (10 + i * 4);
      cx.globalAlpha = 1 - i / 13;
      cx.beginPath();
      cx.moveTo(x - w, y + world.surf(x, t) * 0.6);
      cx.lineTo(x + w, y + world.surf(x, t) * 0.6);
      cx.stroke();
    }
    cx.globalAlpha = 1;

    /* sea floor: drops out of view as the world.level falls and the page opens */
    const fy = world.H - (world.small ? 30 : 46) + e * world.H * 0.5,
      push = Math.max(-1, Math.min(1, (pt.x - (lastPX ?? pt.x)) * 0.03));
    lastPX = pt.x;
    sway += (push - sway) * 0.06;
    if (fy < world.H + 260) {
      const u = world.small ? 0.62 : 1;
      [
        [0.02, 170, 0],
        [0.055, 120, 2],
        [0.085, 84, 4],
        [0.93, 130, 1],
        [0.965, 190, 3],
        [0.99, 110, 5],
        [0.3, 64, 2.5],
        [0.325, 46, 1.2],
        [0.67, 58, 3.3]
      ].forEach(([x, h, s], i) =>
        weed(cx, world.W * x, fy + 14, h * u, 17 * u, i % 2 ? "#1f8f7f" : "#15776f", tt, s, sway)
      );
      coral(cx, world.W * 0.135, fy + 12, 30 * u, -1.57, 13 * u, "#ff8f7a");
      coral(cx, world.W * 0.865, fy + 14, 36 * u, -1.5, 15 * u, "#ffb0b7");
      coral(cx, world.W * 0.17, fy + 12, 19 * u, -1.4, 9 * u, "#ffc531");
      cx.fillStyle = "#eab09a";
      cx.beginPath();
      cx.moveTo(0, world.H);
      for (let x = 0; x <= world.W + 20; x += 20)
        cx.lineTo(x, fy + Math.sin(x * 0.006 + 1) * 7 + Math.sin(x * 0.017) * 3);
      cx.lineTo(world.W + 20, world.H + 300);
      cx.lineTo(0, world.H + 300);
      cx.fill();
      cx.fillStyle = "rgba(190,110,92,.4)";
      for (let i = 0; i < 34; i++)
        oval(cx, ((i * 0.618) % 1) * world.W, fy + 17 + ((i * 7) % 24), 2 + (i % 3), 1.4 + (i % 2));
      /* a star and a shell */
      cx.fillStyle = "#ff7455";
      cx.save();
      cx.translate(world.W * 0.42, fy + (world.small ? 16 : 22));
      cx.rotate(0.3);
      cx.beginPath();
      for (let k = 0; k < 10; k++) {
        const q = (k % 2 ? 5.5 : 13) * u,
          a = k * 0.628;
        cx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      cx.lineJoin = "round";
      cx.lineWidth = 5 * u;
      cx.strokeStyle = "#ff7455";
      cx.closePath();
      cx.fill();
      cx.stroke();
      cx.restore();
      /* crab: scuttles away from the pointer */
      if (shore.x == null) shore.x = world.W * 0.6;
      const cs = world.small ? 13 : 20,
        dx = shore.x - pt.x,
        close = Math.abs(dx) < 120 && Math.abs(pt.y - fy) < 110 && !world.still;
      shore.v += ((close ? Math.sign(dx || 1) * 230 : Math.sin(t * 0.35) * 14) - shore.v) * Math.min(1, dt * 6);
      shore.x += shore.v * dt * (world.still ? 0 : 1);
      if (shore.x < world.W * 0.2) {
        shore.x = world.W * 0.2;
        if (close) shore.x = world.W * 0.8;
      }
      if (shore.x > world.W * 0.82) {
        shore.x = world.W * 0.82;
        if (close) shore.x = world.W * 0.22;
      }
      shore.n += ((close ? 1 : 0) - shore.n) * Math.min(1, dt * 7);
      pose(cx, "crab", shore.x, fy - cs * 0.42 + Math.sin(shore.x * 0.006 + 1) * 7, cs, {
        t: tt,
        px: pt.x,
        py: pt.y,
        near: shore.n,
        fast: Math.abs(shore.v) > 60,
        seed: 4,
        claw: "#1a7180"
      });
      if (Math.random() < dt * 1.1) bubble([0.05, 0.3, 0.88, 0.95][(Math.random() * 4) | 0] * world.W, fy);
    }

    /* tethers */
    cx.lineWidth = 1.4;
    cx.lineCap = "butt";
    for (const p of world.els) {
      if (p.y > world.H) continue;
      const bx = p.x + Math.sin(p.phase) * 60 + (p.x - world.W / 2) * 0.08,
        by = Math.max(world.H + 40, 0),
        sag = Math.max(-90, Math.min(90, p.vx * 0.12)) + Math.sin(tt * 0.6 + p.phase) * 10;
      cx.strokeStyle = "rgba(244,252,249,.4)";
      cx.beginPath();
      cx.moveTo(p.x, p.y + p.h / 2 + 3);
      cx.quadraticCurveTo((p.x + bx) / 2 - sag, (p.y + by) / 2, bx, by);
      cx.stroke();
      cx.strokeStyle = "rgba(244,252,249,.85)";
      cx.lineWidth = 2.4;
      cx.beginPath();
      cx.arc(p.x, p.y + p.h / 2 + 2, 4, 0, 7);
      cx.stroke();
      cx.lineWidth = 1.4;
    }

    /* puffer: keeps to itself, blows up when you come close */
    if (puff.x == null) {
      puff.x = world.W * 0.84;
      puff.y = lerp(L, world.H, 0.62);
    }
    const px = world.W * (0.5 + 0.4 * Math.cos(t * 0.09)),
      py = lerp(L, world.H, world.small ? 0.76 : 0.66) + Math.sin(t * 0.5) * 10,
      pn = Math.hypot(puff.x - pt.x, puff.y - pt.y) < 95 && !world.still;
    if (!world.still) {
      puff.f += (Math.sign(px - puff.x || 1) - puff.f) * Math.min(1, dt * 3);
      puff.x += (px - puff.x) * dt * (pn ? 0.1 : 0.8);
      puff.y += (py - puff.y) * dt;
    }
    if (pn && puff.n < 0.3 && Math.random() < 0.3) bubble(puff.x, puff.y - 10);
    puff.n += ((pn ? 1 : 0) - puff.n) * Math.min(1, dt * 6);
    pose(cx, "puffer", puff.x, puff.y, world.small ? 15 : 25, {
      t: tt,
      px: pt.x,
      py: pt.y,
      near: puff.n,
      face: puff.f,
      seed: 2
    });

    swimSchool(dt, t, L, pt);
    for (const f of school)
      pose(
        cx,
        "fish",
        f.x,
        f.y,
        f.s * (world.small ? 0.82 : 1.12),
        {
          t: tt + f.i,
          face: f.f,
          px: world.held ? world.held.x : pt.x,
          py: world.held ? world.held.y : pt.y,
          tilt: Math.max(-0.5, Math.min(0.5, f.vy * 0.004)) * Math.sign(f.f),
          fast: f.fast,
          seed: f.i
        },
        f.c
      );

    /* octopus: hangs on to the last float you pulled */
    const o = world.els[octo.on],
      os = world.small ? 15 : 25,
      ogx = o.x + (world.small ? 0 : o.w * 0.26),
      ogy = o.y + o.h / 2 + os * 1.36;
    if (octo.x == null || world.still) {
      octo.x = ogx;
      octo.y = ogy;
    }
    octo.vx += ((ogx - octo.x) * 46 - octo.vx * 8) * dt;
    octo.vy += ((ogy - octo.y) * 46 - octo.vy * 8) * dt;
    octo.x += octo.vx * dt;
    octo.y += octo.vy * dt;
    const on = world.held === o || Math.hypot(octo.x - pt.x, octo.y - pt.y) < 70;
    octo.n += ((on && !world.still ? 1 : 0) - octo.n) * Math.min(1, dt * 7);
    if (octo.ink > 0) {
      octo.ink -= dt * 0.6;
      cx.fillStyle = `rgba(20,26,58,${Math.max(0, octo.ink) * 0.7})`;
      for (let i = 0; i < 7; i++) {
        const q = 1 - octo.ink;
        oval(
          cx,
          octo.ix + Math.cos(i * 0.9) * q * 52,
          octo.iy + Math.sin(i * 0.9) * q * 34,
          (9 + i * 2) * (1 + q),
          (8 + i * 2) * (1 + q)
        );
      }
    }
    pose(cx, "octopus", octo.x, octo.y, os, {
      t: tt,
      px: world.held ? world.held.x : pt.x,
      py: world.held ? world.held.y : pt.y,
      near: octo.n,
      tilt: Math.max(-0.4, Math.min(0.4, -octo.vx * 0.0016)),
      seed: 1
    });

    if (world.held && Math.random() < dt * 22 && world.held.y > L)
      bubble(world.held.x + (Math.random() - 0.5) * world.held.w, world.held.y + 18);
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= (26 + b.r * 9) * dt;
      b.x += Math.sin(t * 3 + b.p) * 0.35;
      if (b.y < L + world.surf(b.x, t) + 3) {
        world.splash(b.x, -0.3, 1);
        bubbles.splice(i, 1);
        continue;
      }
      cx.strokeStyle = "rgba(255,255,255,.62)";
      cx.lineWidth = 1.1;
      cx.beginPath();
      cx.arc(b.x, b.y, b.r, 0, 7);
      cx.stroke();
      cx.fillStyle = "rgba(255,255,255,.75)";
      oval(cx, b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, b.r * 0.22);
    }
    cx.restore();
    /* foam line, then anything thrown into the air */
    cx.beginPath();
    for (let x = 0; x <= world.W + 8; x += 8) cx.lineTo(x, L + world.surf(x, t) + 1.5);
    cx.strokeStyle = "rgba(250,255,252,.95)";
    cx.lineWidth = 4;
    cx.stroke();
    cx.beginPath();
    for (let x = 0; x <= world.W + 8; x += 8) cx.lineTo(x, L + world.surf(x, t) + 9 + Math.sin(x * 0.02 + tt) * 2);
    cx.strokeStyle = "rgba(250,255,252,.28)";
    cx.lineWidth = 3;
    cx.stroke();
    cx.fillStyle = "#e9fbf6";
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.vy += 620 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > L + 6 && d.vy > 0) {
        drops.splice(i, 1);
        continue;
      }
      oval(cx, d.x, d.y, d.r, d.r * 1.15);
    }
  }

  /** The octopus lets go and leaves ink behind. True if it was there to be poked. */
  function pokeOctopus(x: number, y: number) {
    if (octo.x == null || Math.hypot(x - octo.x, y - octo.y) >= 48) return false;
    octo.ink = 1;
    octo.ix = octo.x;
    octo.iy = octo.y;
    octo.vy -= 520;
    octo.vx += (octo.x - x) * 14;
    return true;
  }
  return {
    paintSky,
    paintSea,
    bubble,
    spray,
    pokeOctopus,
    holdOnTo(item: number) {
      octo.on = item;
    }
  };
}
