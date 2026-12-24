import type { Ctx } from "./world";

/** Sea creatures. Each is drawn at the origin, facing right, about 2 × `s` wide. */
export type Mood = {
  /** Time in seconds. */
  t: number;
  /** Where the eyes look, -1 to 1. */
  lx: number;
  ly: number;
  blink: boolean;
  /** How close the pointer is, 0 to 1: puffs up, waves, raises claws. */
  near: number;
  fast?: boolean;
  /** Colour inside the crab's claws: whatever is behind it. */
  claw?: string;
};
export type FishColors = { body: string; belly: string; fin: string; band: string | null };

const INKY = "#0b2a3a";
export function oval(g: Ctx, x: number, y: number, a: number, b: number, r = 0) {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), r, 0, 7);
  g.fill();
}
function eye(g: Ctx, x: number, y: number, r: number, o: Mood) {
  if (o.blink) {
    g.strokeStyle = INKY;
    g.lineWidth = r * 0.26;
    g.lineCap = "round";
    g.beginPath();
    g.arc(x, y - r * 0.1, r * 0.62, 0.25, Math.PI - 0.25);
    g.stroke();
    return;
  }
  g.fillStyle = "#fff";
  oval(g, x, y, r, r * 1.06);
  const px = x + o.lx * r * 0.26,
    py = y + o.ly * r * 0.26;
  g.fillStyle = INKY;
  oval(g, px, py, r * 0.68, r * 0.72);
  g.fillStyle = "#fff";
  oval(g, px + r * 0.24, py - r * 0.28, r * 0.24, r * 0.24);
  oval(g, px - r * 0.22, py + r * 0.26, r * 0.11, r * 0.11);
}
function smile(g: Ctx, x: number, y: number, w: number, lw: number) {
  g.strokeStyle = INKY;
  g.lineWidth = lw;
  g.lineCap = "round";
  g.beginPath();
  g.arc(x, y, w, 0.35, Math.PI - 0.35);
  g.stroke();
}
function blush(g: Ctx, x: number, y: number, r: number) {
  g.fillStyle = "rgba(255,92,110,.38)";
  oval(g, x, y, r * 1.3, r * 0.8);
}

export const FISH: readonly FishColors[] = [
  { body: "#ffc531", belly: "#fff0b8", fin: "#ff9a2e", band: "#fff" },
  { body: "#ff7d5c", belly: "#ffd3bf", fin: "#e5472a", band: "#fff" },
  { body: "#ff9fb4", belly: "#ffe3e6", fin: "#ee6c8b", band: null },
  { body: "#8fe3dc", belly: "#eafff9", fin: "#4fbdb9", band: "#ffc531" }
];
function fish(g: Ctx, s: number, o: Mood, c: FishColors = FISH[0]) {
  const w = Math.sin(o.t * (o.fast ? 17 : 8));
  g.fillStyle = c.fin;
  g.beginPath();
  g.moveTo(-0.7 * s, 0);
  g.bezierCurveTo(-1.1 * s, -0.2 * s, -1.35 * s, -0.8 * s + w * 0.16 * s, -1.6 * s, -0.62 * s + w * 0.2 * s);
  g.quadraticCurveTo(-1.32 * s, w * 0.12 * s, -1.6 * s, 0.62 * s + w * 0.2 * s);
  g.bezierCurveTo(-1.35 * s, 0.8 * s + w * 0.16 * s, -1.1 * s, 0.2 * s, -0.7 * s, 0);
  g.fill();
  g.beginPath();
  g.moveTo(-0.5 * s, -0.5 * s);
  g.bezierCurveTo(-0.35 * s, -1.15 * s, 0.1 * s, -1.1 * s, 0.4 * s, -0.6 * s);
  g.fill();
  g.save();
  g.fillStyle = c.body;
  oval(g, 0, 0, s, 0.78 * s);
  g.beginPath();
  g.ellipse(0, 0, s, 0.78 * s, 0, 0, 7);
  g.clip();
  g.fillStyle = c.belly;
  oval(g, 0.1 * s, 0.78 * s, 1.05 * s, 0.56 * s);
  if (c.band) {
    g.fillStyle = c.band;
    g.beginPath();
    g.moveTo(-0.34 * s, -s);
    g.quadraticCurveTo(-0.08 * s, 0, -0.34 * s, s);
    g.lineTo(-0.6 * s, s);
    g.quadraticCurveTo(-0.36 * s, 0, -0.6 * s, -s);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.35)";
  oval(g, 0.05 * s, -0.56 * s, 0.5 * s, 0.09 * s, -0.05);
  g.restore();
  g.fillStyle = c.fin;
  g.save();
  g.translate(-0.12 * s, 0.26 * s);
  g.rotate(0.5 + w * 0.35);
  oval(g, -0.2 * s, 0, 0.3 * s, 0.16 * s);
  g.restore();
  blush(g, 0.34 * s, 0.36 * s, 0.13 * s);
  eye(g, 0.44 * s, -0.1 * s, 0.37 * s, o);
  smile(g, 0.82 * s, 0.2 * s, 0.1 * s, Math.max(1, 0.07 * s));
}
function puffer(g: Ctx, s: number, o: Mood) {
  const p = o.near,
    r = s * (0.8 + 0.5 * p),
    w = Math.sin(o.t * 10);
  g.fillStyle = "#f7a51c";
  g.save();
  g.translate(-r * 0.95, 0);
  g.rotate(w * 0.2);
  g.beginPath();
  g.moveTo(r * 0.15, 0);
  g.quadraticCurveTo(-r * 0.5, -r * 0.5, -r * 0.42, 0);
  g.quadraticCurveTo(-r * 0.5, r * 0.5, r * 0.15, 0);
  g.fill();
  g.restore();
  g.fillStyle = "#f7a51c";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2,
      q = r * (1.03 + 0.2 * p);
    g.beginPath();
    g.moveTo(Math.cos(a - 0.11) * r * 0.95, Math.sin(a - 0.11) * r * 0.93);
    g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.98);
    g.lineTo(Math.cos(a + 0.11) * r * 0.95, Math.sin(a + 0.11) * r * 0.93);
    g.fill();
  }
  g.save();
  g.fillStyle = "#ffd052";
  oval(g, 0, 0, r, r * 0.96);
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.96, 0, 0, 7);
  g.clip();
  g.fillStyle = "#fffaf0";
  oval(g, 0.05 * r, 0.82 * r, 1.05 * r, 0.72 * r);
  g.fillStyle = "rgba(214,130,20,.5)";
  for (const [x, y, q] of [
    [-0.45, -0.5, 0.1],
    [-0.15, -0.72, 0.08],
    [0.2, -0.62, 0.1],
    [-0.7, -0.15, 0.08]
  ])
    oval(g, x * r, y * r, q * r, q * r);
  g.restore();
  g.fillStyle = "#f7a51c";
  g.save();
  g.translate(-0.45 * r, 0.2 * r);
  g.rotate(0.4 + w * 0.5);
  oval(g, -0.12 * r, 0, 0.24 * r, 0.14 * r);
  g.restore();
  eye(g, 0.12 * r, -0.12 * r, 0.27 * r, o);
  eye(g, 0.7 * r, -0.12 * r, 0.24 * r, o);
  blush(g, 0.02 * r, 0.26 * r, 0.1 * r);
  blush(g, 0.8 * r, 0.24 * r, 0.08 * r);
  g.fillStyle = INKY;
  oval(g, 0.45 * r, 0.2 * r, 0.07 * r * (1 + 0.5 * p), 0.06 * r * (1 + 0.9 * p));
}
function octopus(g: Ctx, s: number, o: Mood) {
  const main = "#c9a4f5",
    dark = "#a67be0",
    lite = "#e6d2ff",
    t = o.t;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const pass of [0, 1])
    for (let i = 0; i < 6; i++) {
      if ((i % 2 === 0) === (pass === 1)) continue;
      const k = i - 2.5,
        x = k * 0.27 * s,
        a = t * 2 + i * 1.1,
        wave = o.near && (i === 0 || i === 5) ? o.near : 0,
        dir = Math.sign(k);
      const ex = x * 2.1 + Math.sin(a) * 0.16 * s + dir * wave * 0.35 * s,
        ey = (1.36 - Math.abs(k) * 0.1) * s - wave * (1.3 + 0.35 * Math.sin(t * 9)) * s;
      g.strokeStyle = pass ? main : dark;
      g.lineWidth = 0.27 * s;
      g.beginPath();
      g.moveTo(x, 0.42 * s);
      g.bezierCurveTo(x * 1.2, 0.95 * s, ex - Math.cos(a) * 0.3 * s, ey - 0.2 * s * (1 - wave), ex, ey);
      g.stroke();
      g.fillStyle = lite;
      oval(g, ex, ey, 0.055 * s, 0.055 * s);
    }
  g.fillStyle = main;
  g.beginPath();
  g.moveTo(-0.74 * s, 0.45 * s);
  g.bezierCurveTo(-1.25 * s, -0.4 * s, -0.85 * s, -1.3 * s, 0, -1.3 * s);
  g.bezierCurveTo(0.85 * s, -1.3 * s, 1.25 * s, -0.4 * s, 0.74 * s, 0.45 * s);
  g.quadraticCurveTo(0, 0.8 * s, -0.74 * s, 0.45 * s);
  g.fill();
  g.fillStyle = lite;
  oval(g, -0.42 * s, -0.9 * s, 0.2 * s, 0.12 * s, -0.6);
  g.fillStyle = dark;
  oval(g, 0.36 * s, -0.94 * s, 0.09 * s, 0.08 * s);
  oval(g, 0.58 * s, -0.74 * s, 0.06 * s, 0.06 * s);
  oval(g, 0.14 * s, -1.08 * s, 0.05 * s, 0.05 * s);
  eye(g, -0.36 * s, -0.1 * s, 0.33 * s, o);
  eye(g, 0.36 * s, -0.1 * s, 0.33 * s, o);
  blush(g, -0.64 * s, 0.26 * s, 0.12 * s);
  blush(g, 0.64 * s, 0.26 * s, 0.12 * s);
  if (o.near > 0.5) {
    g.fillStyle = INKY;
    oval(g, 0, 0.28 * s, 0.09 * s, 0.11 * s);
  } else smile(g, 0, 0.19 * s, 0.12 * s, Math.max(1, 0.055 * s));
}
function jelly(g: Ctx, s: number, o: Mood) {
  const rgb = "255,170,196",
    p = Math.sin(o.t * 2.1),
    w = s * (1 + 0.09 * p),
    h = s * (1.05 - 0.1 * p);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.3);
  q.addColorStop(0, `rgba(${rgb},.34)`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(-s * 2.4, -s * 2.4, s * 4.8, s * 4.8);
  g.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.3 * w;
    g.strokeStyle = `rgba(${rgb},${i % 2 ? 0.85 : 0.5})`;
    g.lineWidth = s * (i % 2 ? 0.13 : 0.07);
    g.beginPath();
    g.moveTo(x, 0.2 * s);
    for (let k = 1; k <= 7; k++)
      g.lineTo(
        x + Math.sin(o.t * 2.4 - k * 0.75 + i) * 0.13 * s * (k / 4),
        0.2 * s + k * 0.27 * s * (i % 2 ? 0.82 : 1)
      );
    g.stroke();
  }
  g.fillStyle = `rgba(${rgb},.93)`;
  g.beginPath();
  g.moveTo(-w, 0.22 * s);
  g.bezierCurveTo(-w * 1.02, -h * 1.35, w * 1.02, -h * 1.35, w, 0.22 * s);
  for (let i = 4; i >= 0; i--) {
    const x = -w + i * w * 0.4;
    g.quadraticCurveTo(x + w * 0.2, 0.48 * s, x, 0.22 * s);
  }
  g.fill();
  g.fillStyle = "rgba(255,255,255,.5)";
  oval(g, -0.42 * w, -0.52 * h, 0.2 * s, 0.1 * s, -0.7);
  eye(g, -0.32 * s, -0.08 * s, 0.25 * s, o);
  eye(g, 0.32 * s, -0.08 * s, 0.25 * s, o);
  smile(g, 0, 0.05 * s, 0.09 * s, Math.max(1, 0.05 * s));
  blush(g, -0.58 * s, 0.14 * s, 0.09 * s);
  blush(g, 0.58 * s, 0.14 * s, 0.09 * s);
}
function turtle(g: Ctx, s: number, o: Mood) {
  const f = Math.sin(o.t * 2.3),
    skin = "#a5dc8b",
    sh = "#2f9470";
  g.fillStyle = "#86c56f";
  g.save();
  g.translate(0.3 * s, 0.3 * s);
  g.rotate(0.5 + f * 0.5);
  oval(g, -0.12 * s, 0.38 * s, 0.2 * s, 0.5 * s);
  g.restore();
  g.save();
  g.translate(-0.66 * s, 0.26 * s);
  g.rotate(0.7 - f * 0.35);
  oval(g, -0.1 * s, 0.2 * s, 0.15 * s, 0.32 * s);
  g.restore();
  g.beginPath();
  g.moveTo(-0.95 * s, 0.1 * s);
  g.lineTo(-1.26 * s, 0.24 * s);
  g.lineTo(-0.9 * s, 0.32 * s);
  g.fill();
  g.fillStyle = skin;
  oval(g, 1.18 * s, -0.06 * s, 0.46 * s, 0.42 * s);
  g.fillRect(0.6 * s, -0.02 * s, 0.5 * s, 0.3 * s);
  g.fillStyle = "#fbeec2";
  g.beginPath();
  g.ellipse(0, 0.2 * s, 1.0 * s, 0.26 * s, 0, 0, 7);
  g.fill();
  g.save();
  g.fillStyle = sh;
  g.beginPath();
  g.moveTo(-1.02 * s, 0.24 * s);
  g.bezierCurveTo(-0.9 * s, -1.02 * s, 0.86 * s, -1.02 * s, 1.0 * s, 0.24 * s);
  g.closePath();
  g.fill();
  g.clip();
  g.fillStyle = "#57b98a";
  for (const [x, y, r] of [
    [-0.55, -0.1, 0.21],
    [0, -0.24, 0.27],
    [0.56, -0.1, 0.21],
    [-0.3, -0.62, 0.16],
    [0.32, -0.62, 0.16]
  ]) {
    g.beginPath();
    for (let k = 0; k < 6; k++) g.lineTo((x + Math.cos(k * 1.047) * r) * s, (y + Math.sin(k * 1.047) * r) * s);
    g.fill();
  }
  g.restore();
  eye(g, 1.24 * s, -0.14 * s, 0.24 * s, o);
  smile(g, 1.42 * s, 0.08 * s, 0.08 * s, Math.max(1, 0.05 * s));
  blush(g, 1.12 * s, 0.14 * s, 0.09 * s);
}
function angler(g: Ctx, s: number, o: Mood) {
  const w = Math.sin(o.t * 4),
    b = "#5a5596",
    d = "#3f3b75",
    gx = 1.05 * s,
    gy = -1.12 * s + Math.sin(o.t * 1.7) * 0.08 * s;
  const q = g.createRadialGradient(gx, gy, 0, gx, gy, s * 2.6);
  q.addColorStop(0, "rgba(255,236,150,.6)");
  q.addColorStop(0.2, "rgba(255,214,110,.24)");
  q.addColorStop(1, "rgba(255,200,90,0)");
  g.fillStyle = q;
  g.fillRect(gx - s * 2.6, gy - s * 2.6, s * 5.2, s * 5.2);
  g.fillStyle = d;
  g.beginPath();
  g.moveTo(-0.75 * s, 0);
  g.lineTo(-1.45 * s, -0.5 * s + w * 0.12 * s);
  g.quadraticCurveTo(-1.2 * s, w * 0.1 * s, -1.45 * s, 0.5 * s + w * 0.12 * s);
  g.fill();
  g.beginPath();
  g.moveTo(-0.5 * s, -0.6 * s);
  g.quadraticCurveTo(-0.3 * s, -1.2 * s, 0.1 * s, -0.8 * s);
  g.fill();
  g.strokeStyle = d;
  g.lineWidth = 0.08 * s;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0.2 * s, -0.8 * s);
  g.quadraticCurveTo(0.4 * s, -1.6 * s, gx, gy);
  g.stroke();
  g.fillStyle = "#fff3b0";
  oval(g, gx, gy, 0.15 * s, 0.15 * s);
  g.fillStyle = b;
  oval(g, 0, 0, s, 0.9 * s);
  g.fillStyle = "#7d78bb";
  oval(g, 0.05 * s, 0.62 * s, 0.7 * s, 0.22 * s);
  g.fillStyle = d;
  g.save();
  g.translate(-0.35 * s, 0.2 * s);
  g.rotate(0.4 + w * 0.3);
  oval(g, -0.16 * s, 0, 0.26 * s, 0.15 * s);
  g.restore();
  eye(g, 0.12 * s, -0.2 * s, 0.31 * s, o);
  eye(g, 0.68 * s, -0.2 * s, 0.27 * s, o);
  g.strokeStyle = INKY;
  g.lineWidth = 0.07 * s;
  g.beginPath();
  g.arc(0.42 * s, 0.12 * s, 0.36 * s, 0.35, Math.PI - 0.35);
  g.stroke();
  g.fillStyle = "#fff";
  for (const x of [0.27, 0.56]) {
    g.beginPath();
    g.moveTo((x - 0.07) * s, 0.44 * s);
    g.lineTo(x * s, 0.29 * s);
    g.lineTo((x + 0.07) * s, 0.44 * s);
    g.fill();
  }
  blush(g, -0.12 * s, 0.16 * s, 0.1 * s);
  blush(g, 0.86 * s, 0.12 * s, 0.07 * s);
}
function crab(g: Ctx, s: number, o: Mood) {
  const w = o.fast ? Math.sin(o.t * 22) : Math.sin(o.t * 2) * 0.2,
    c = "#ff7455",
    d = "#dd4a2c";
  g.strokeStyle = d;
  g.lineWidth = 0.15 * s;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const m of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const k = (i - 1) * 0.22;
      g.beginPath();
      g.moveTo(m * (0.55 + 0.05 * i) * s, (0.12 + k * 0.6) * s);
      g.lineTo(m * (1.05 + 0.04 * i) * s, (0.12 + k + w * 0.1 * (i % 2 ? 1 : -1)) * s);
      g.lineTo(m * (1.16 + 0.02 * i) * s, (0.62 + w * 0.08 * (i % 2 ? -1 : 1)) * s);
      g.stroke();
    }
  const up = o.near * 0.5;
  for (const m of [-1, 1]) {
    g.strokeStyle = c;
    g.lineWidth = 0.17 * s;
    g.beginPath();
    g.moveTo(m * 0.65 * s, -0.1 * s);
    g.lineTo(m * 1.05 * s, (-0.42 - up) * s);
    g.stroke();
    g.save();
    g.translate(m * 1.1 * s, (-0.66 - up) * s);
    g.rotate(m * (0.3 + Math.sin(o.t * 3) * 0.12));
    g.fillStyle = c;
    oval(g, 0, 0, 0.27 * s, 0.33 * s);
    g.fillStyle = o.claw || "#efae97";
    g.beginPath();
    g.moveTo(0, 0.02 * s);
    g.lineTo(-0.12 * s, -0.4 * s);
    g.lineTo(0.12 * s, -0.4 * s);
    g.fill();
    g.restore();
  }
  g.strokeStyle = c;
  g.lineWidth = 0.12 * s;
  for (const m of [-1, 1]) {
    g.beginPath();
    g.moveTo(m * 0.28 * s, -0.3 * s);
    g.lineTo(m * 0.32 * s, -0.72 * s);
    g.stroke();
  }
  g.fillStyle = c;
  oval(g, 0, 0.05 * s, 0.82 * s, 0.56 * s);
  g.fillStyle = "rgba(255,255,255,.32)";
  oval(g, -0.3 * s, -0.25 * s, 0.22 * s, 0.08 * s, -0.3);
  eye(g, -0.32 * s, -0.8 * s, 0.23 * s, o);
  eye(g, 0.32 * s, -0.8 * s, 0.23 * s, o);
  smile(g, 0, 0.04 * s, 0.13 * s, Math.max(1, 0.06 * s));
  blush(g, -0.46 * s, 0.14 * s, 0.1 * s);
  blush(g, 0.46 * s, 0.14 * s, 0.1 * s);
}
/** The crab's competitor: the same pose, built from boxes. */
function robot(g: Ctx, s: number, o: Mood) {
  const steel = "#dfeceb";
  const dark = "#5d7f8a";
  const box = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.roundRect(x * s, y * s, w * s, h * s, r * s);
    g.fill();
  };
  g.fillStyle = INKY;
  box(-0.82, 0.38, 1.64, 0.32, 0.16);
  g.fillStyle = "#8fb0b5";
  for (let i = 0; i < 4; i++) oval(g, (-0.6 + i * 0.4) * s, 0.54 * s, 0.09 * s, 0.09 * s);
  for (const m of [-1, 1]) {
    const lift = 0.16 * Math.sin(o.t * 2.4 + m) + o.near * 0.35;
    g.strokeStyle = dark;
    g.lineWidth = 0.13 * s;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(m * 0.7 * s, 0.02 * s);
    g.lineTo(m * 1.08 * s, 0.1 * s);
    g.lineTo(m * 1.16 * s, (-0.32 - lift) * s);
    g.stroke();
    g.save();
    g.translate(m * 1.16 * s, (-0.42 - lift) * s);
    g.fillStyle = "#ffc531";
    box(-0.2, -0.08, 0.4, 0.14, 0.05);
    box(-0.2, -0.34, 0.12, 0.3, 0.04);
    box(0.08, -0.34, 0.12, 0.3, 0.04);
    g.restore();
  }
  g.fillStyle = steel;
  box(-0.78, -0.44, 1.56, 0.88, 0.2);
  g.fillStyle = "rgba(255,255,255,.75)";
  box(-0.64, -0.36, 0.7, 0.09, 0.04);
  g.strokeStyle = dark;
  g.lineWidth = 0.07 * s;
  g.beginPath();
  g.moveTo(0, -0.44 * s);
  g.lineTo(0, -0.86 * s);
  g.stroke();
  g.fillStyle = Math.sin(o.t * 3) > 0 ? "#ff6b4a" : "#ffc531";
  oval(g, 0, -0.92 * s, 0.1 * s, 0.1 * s);
  g.fillStyle = INKY;
  box(-0.56, -0.22, 1.12, 0.42, 0.16);
  g.fillStyle = "#7ff0dd";
  for (const m of [-1, 1]) {
    const x = m * 0.26 + o.lx * 0.07;
    const y = -0.01 + o.ly * 0.05;
    if (o.blink) box(x - 0.1, y - 0.02, 0.2, 0.05, 0.02);
    else box(x - 0.08, y - 0.12, 0.16, 0.24, 0.06);
  }
}
const DRAW = { fish, puffer, octopus, jelly, turtle, angler, crab, robot };
export type Creature = keyof typeof DRAW;
export type Pose = {
  t: number;
  px?: number;
  py?: number;
  near?: number;
  face?: number;
  tilt?: number;
  seed?: number;
  fast?: boolean;
  claw?: string;
};
/** Place a creature: faces it left or right, points its eyes at (px, py), blinks now and then. */
export function pose(g: Ctx, kind: Creature, x: number, y: number, s: number, o: Pose, colors?: FishColors) {
  const f = o.face ?? 1,
    dx = (o.px ?? x + 99) - x,
    dy = (o.py ?? y) - y,
    d = Math.hypot(dx, dy) || 1,
    m = Math.min(1, d / 60);
  g.save();
  g.translate(x, y);
  g.rotate(o.tilt || 0);
  g.scale(Math.abs(f) < 0.15 ? 0.15 * Math.sign(f || 1) : f, 1);
  const mood: Mood = {
    t: o.t,
    fast: o.fast,
    claw: o.claw,
    near: o.near || 0,
    lx: (dx / d) * m * Math.sign(f || 1),
    ly: (dy / d) * m,
    blink: Math.sin(o.t * 0.9 + (o.seed || 0) * 5) > 0.985
  };
  if (kind === "fish") fish(g, s, mood, colors);
  else DRAW[kind](g, s, mood);
  g.restore();
}
/* plants */
export function weed(
  g: Ctx,
  x: number,
  y: number,
  h: number,
  w: number,
  col: string,
  t: number,
  seed: number,
  push = 0
) {
  const n = 9,
    L: [number, number][] = [],
    R: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      dx = (Math.sin(t * 1.1 + seed + k * 3.1) * 0.13 + push * 0.3) * h * k * k + Math.sin(k * 9 + seed) * w * 0.35,
      q = w * (1 - k * 0.86) * 0.5;
    L.push([x + dx - q, y - h * k]);
    R.unshift([x + dx + q, y - h * k]);
  }
  g.fillStyle = col;
  g.beginPath();
  L.concat(R).forEach((p) => g.lineTo(p[0], p[1]));
  g.closePath();
  g.fill();
}
export function coral(g: Ctx, x: number, y: number, len: number, a: number, w: number, col: string, depth = 0) {
  const ex = x + Math.cos(a) * len,
    ey = y + Math.sin(a) * len;
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(ex, ey);
  g.stroke();
  if (depth < 3) {
    coral(g, ex, ey, len * 0.72, a - 0.5 + depth * 0.05, w * 0.8, col, depth + 1);
    coral(g, ex, ey, len * 0.68, a + 0.46, w * 0.8, col, depth + 1);
  }
}
