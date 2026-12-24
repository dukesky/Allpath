import { FISH, coral, oval, pose, weed, type Creature } from "../tian/ocean/creatures";
import { ease, lerp, type Ctx } from "../tian/ocean/world";

/**
 * The pictures at the top of the blog and of each post: the home page's sea
 * and animals, telling what the post is about. Each scene is a function of
 * time, so a still frame (reduced motion) is just one moment of it.
 */
export type SceneName = "school" | "prices" | "flatten";

export type Frame = {
  W: number;
  H: number;
  /** Seconds since the scene came into view. */
  t: number;
  /** Pointer inside the scene; far away when there is none. */
  px: number;
  py: number;
  /** 0 to 1: the pointer is over the scene. */
  over: number;
  still: boolean;
  seed: number;
  font: string;
};

/** Height of the water line, as a share of the scene. The flat sea in `blog.css` starts just below the lowest. */
const LEVEL = { school: 0.34, flatten: 0.3, prices: 0.45 };

export function hashString(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
const pick = (seed: number, i: number) => {
  const v = Math.sin(seed * 0.0001 + i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

const surf = (f: Frame, x: number) =>
  f.still ? Math.sin(x * 0.012) * 4 : Math.sin(x * 0.009 + f.t * 0.9) * 4 + Math.sin(x * 0.021 - f.t * 1.3) * 2;

export function drawScene(g: Ctx, name: SceneName, f: Frame) {
  g.clearRect(0, 0, f.W, f.H);
  const L = f.H * LEVEL[name];
  // What floats is drawn first, so the water hides its keel.
  if (name === "prices") prices(g, f, L);
  water(g, f, L);
  garden(g, f);
  if (name === "flatten") flatten(g, f, L);
  else school(g, f, L, name === "prices" ? 4 : f.W < 600 ? 7 : 11);
  g.beginPath();
  for (let x = 0; x <= f.W + 8; x += 8) g.lineTo(x, L + surf(f, x) + 1.5);
  g.strokeStyle = "rgba(250,255,252,.95)";
  g.lineWidth = 3.5;
  g.stroke();
}

function water(g: Ctx, f: Frame, L: number) {
  const q = g.createLinearGradient(0, L, 0, f.H);
  q.addColorStop(0, "#3eb8ac");
  q.addColorStop(0.35, "#1c868e");
  q.addColorStop(1, "#125a70");
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(0, f.H);
  for (let x = 0; x <= f.W + 8; x += 8) g.lineTo(x, L + surf(f, x));
  g.lineTo(f.W + 8, f.H);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 12; i++) {
    const k = f.still ? pick(f.seed, i) : (f.t * (0.05 + 0.03 * pick(f.seed, i + 20)) + pick(f.seed, i)) % 1;
    const y = f.H - k * (f.H - L - 8);
    oval(g, pick(f.seed, i + 40) * f.W + Math.sin(f.t + i) * 4, y, 1 + (i % 3), 1 + (i % 3));
  }
}

function garden(g: Ctx, f: Frame) {
  const u = Math.min(1, f.H / 300);
  const t = f.still ? 0 : f.t;
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 - 0.07 * pick(f.seed, i) - 0.02 * i : 0.07 * pick(f.seed, i) + 0.02 * i;
    weed(g, side * f.W, f.H + 6, (60 + 46 * pick(f.seed, i + 9)) * u, 11 * u, i % 3 ? "#2f8f7d" : "#256f6b", t, i);
  }
  coral(g, f.W * 0.17, f.H + 4, 30 * u, -Math.PI / 2, 9 * u, "#f0907c");
  coral(g, f.W * 0.86, f.H + 4, 26 * u, -Math.PI / 2, 8 * u, "#ffc531");
}

const GUESTS: readonly Creature[] = ["octopus", "turtle", "puffer", "jelly"];

/** Fish crossing the scene, and one bigger animal that differs from post to post. */
function school(g: Ctx, f: Frame, L: number, count: number) {
  const deep = f.H - L;
  const size = Math.max(9, Math.min(17, deep * 0.085));
  for (let i = 0; i < count; i++) {
    const span = f.W + 160;
    const x = ((pick(f.seed, i) * span + f.t * (16 + 14 * pick(f.seed, i + 5))) % span) - 80;
    const y = L + deep * (0.24 + 0.56 * pick(f.seed, i + 11)) + Math.sin(f.t * 1.3 + i) * 5;
    const dx = x - f.px;
    const dy = y - f.py;
    const d = Math.hypot(dx, dy) || 1;
    const push = Math.max(0, 80 - d) * 0.7;
    const s = size * (0.8 + 0.4 * pick(f.seed, i + 3));
    pose(
      g,
      "fish",
      x + (dx / d) * push,
      y + (dy / d) * push,
      s,
      { t: f.t + i, px: f.px, py: f.py, fast: push > 0, seed: i },
      FISH[i % 4]
    );
  }
  if (count < 5) return;
  const x = f.W * (0.68 + 0.1 * pick(f.seed, 77)) + Math.sin(f.t * 0.3) * f.W * 0.03;
  const y = L + deep * 0.52 + Math.sin(f.t * 0.8) * 7;
  const s = deep * 0.17;
  const near = Math.hypot(x - f.px, y - f.py) < s * 2.5 ? 1 : 0;
  pose(g, GUESTS[f.seed % GUESTS.length], x, y, s, { t: f.t, px: f.px, py: f.py, near, seed: 3 });
}

/** The same job, two prices: a crab and a robot, each on a float that shows what it costs a year. */
function prices(g: Ctx, f: Frame, L: number) {
  const u = Math.min(f.H / 300, f.W / 460, 1.35);
  const ride = (x: number, sink: number, kind: Creature, who: string, price: string, hull: string, keel: string) => {
    const y = L + sink * u + surf(f, x) * 1.1;
    const tilt = f.still ? 0 : Math.atan((surf(f, x + 40) - surf(f, x - 40)) / 80);
    const w = 172 * u;
    const h = 62 * u;
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    const near = Math.hypot(x - f.px, y - 40 * u - f.py) < 90 * u ? 1 : 0;
    pose(g, kind, 0, -h / 2 - 21 * u, 31 * u, { t: f.t, px: f.px - x, py: f.py - y, near, seed: 2, claw: "#f6c3b0" });
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, h / 2);
    g.save();
    g.clip();
    g.fillStyle = keel;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = hull;
    g.fillRect(-w / 2, -h / 2, w, h * 0.8);
    g.restore();
    g.fillStyle = "#0b2a3a";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${23 * u}px ${f.font}`;
    g.fillText(price, 0, -9 * u);
    g.font = `600 ${13 * u}px ${f.font}`;
    g.fillText(who, 0, 11 * u);
    g.restore();
  };
  const gap = Math.min(f.W * 0.26, 210);
  // The dearer one rides lower in the water.
  ride(f.W / 2 - gap, -21, "crab", "a year for a person", "$50,000", "#ffc531", "#e59f0c");
  ride(f.W / 2 + gap, -29, "robot", "a year for a robot", "$19,400", "#ffffff", "#bfdcd9");
}

const ROWS = [1, 2, 3, 4];

/** A company of fish: a pyramid with a boss on top, that swims out into one level. */
function flatten(g: Ctx, f: Frame, L: number) {
  const deep = f.H - L;
  const s = Math.min(deep * 0.075, f.W * 0.03);
  const total = ROWS.reduce((a, b) => a + b, 0);
  const cycle = f.t % 14;
  const auto =
    cycle < 2.5 ? 0 : cycle < 4.5 ? (cycle - 2.5) / 2 : cycle < 11.5 ? 1 : cycle < 13.5 ? (13.5 - cycle) / 2 : 0;
  const flat = ease(f.still ? 1 : Math.max(auto, f.over));
  let i = 0;
  ROWS.forEach((n, row) => {
    for (let k = 0; k < n; k++, i++) {
      const x0 = f.W / 2 + (k - (n - 1) / 2) * s * 4.2;
      const y0 = L + deep * (0.17 + row * 0.2);
      const x1 = f.W / 2 + (i - (total - 1) / 2) * Math.min(f.W * 0.088, s * 4.2);
      const y1 = L + deep * 0.46 + Math.sin(f.t * 1.4 + i * 0.7) * 6;
      // The boss is bigger, until everybody is on one level.
      const size = s * (row === 0 ? lerp(1.5, 1.1, flat) : lerp(1, 1.1, flat));
      pose(
        g,
        "fish",
        lerp(x0, x1, flat),
        lerp(y0 + Math.sin(f.t * 1.6 + i) * 2, y1, flat),
        size,
        { t: f.t + i, px: f.px, py: f.py, seed: i },
        FISH[row]
      );
    }
  });
}
