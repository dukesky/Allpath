import { pose } from "./creatures";
import type { Ctx, World } from "./world";

/** The modular snake on the sea floor. It follows the pointer. */
export function createSnake(world: World, sc: HTMLCanvasElement, sx: Ctx) {
  let SW = 0,
    SH = 0,
    crabN = 0,
    goal: { x: number; y: number; t: number } | null = null;
  const M = 13,
    seg = Array.from({ length: M }, (_, i) => ({ x: -i * 24, y: 150 }));
  function size() {
    const r = sc.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    SW = r.width;
    SH = r.height;
    sc.width = SW * d;
    sc.height = SH * d;
    sx.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw(now: number) {
    const t = now / 1000,
      h = seg[0];
    const seen = goal && now - goal.t < 4000 && goal.y > -160 ? goal : null;
    const gx = seen ? seen.x : SW * (0.5 + 0.38 * Math.sin(t * 0.25)),
      gy = seen ? Math.max(30, Math.min(SH - 46, seen.y)) : SH - 52;
    const dx = gx - h.x,
      dy = gy - h.y,
      dist = Math.hypot(dx, dy) || 1,
      sp = world.still ? 0 : Math.min(dist * 0.05, 3.4);
    const wob = Math.sin(t * 7) * sp * 0.55;
    h.x += (dx / dist) * sp - (dy / dist) * wob;
    h.y += (dy / dist) * sp + (dx / dist) * wob;
    for (let i = 1; i < M; i++) {
      const a = seg[i - 1],
        b = seg[i],
        q = Math.atan2(b.y - a.y, b.x - a.x);
      b.x = a.x + Math.cos(q) * 23;
      b.y = a.y + Math.sin(q) * 23;
      if (b.y < SH - 46) b.y += 0.9;
    }
    if (world.still)
      seg.forEach((s, i) => {
        s.x = SW * 0.6 - i * 23;
        s.y = SH - 52 + Math.sin(i * 0.8) * 8;
      });
    sx.clearRect(0, 0, SW, SH);
    {
      const r = sc.getBoundingClientRect(),
        px = world.mx - r.left,
        py = world.my - r.top,
        x0 = SW * 0.86 + (world.still ? 0 : Math.sin(t * 0.4) * SW * 0.05),
        n = Math.hypot(x0 - px, SH - 60 - py) < 110 ? 1 : 0;
      crabN += (n - crabN) * 0.12;
      pose(sx, "crab", x0, SH - (SW < 760 ? 48 : 52), SW < 760 ? 16 : 25, {
        t: world.still ? 0 : t,
        px,
        py,
        near: crabN,
        fast: n > 0,
        seed: 7,
        claw: "#062231"
      });
    }
    sx.strokeStyle = "#ff6b4a";
    sx.lineWidth = 5;
    sx.lineJoin = "round";
    sx.beginPath();
    seg.forEach((s) => sx.lineTo(s.x, s.y));
    sx.stroke();
    for (let i = M - 1; i >= 0; i--) {
      const s = seg[i],
        n = seg[Math.max(0, i - 1)],
        m = seg[Math.min(M - 1, i + 1)];
      sx.save();
      sx.translate(s.x, s.y);
      sx.rotate(Math.atan2(n.y - m.y, n.x - m.x));
      sx.fillStyle = i % 2 ? "#f4fcf9" : "#ffc531";
      sx.beginPath();
      sx.roundRect(-9, -10, 18, 20, i ? 4 : 9);
      sx.fill();
      if (!i) {
        sx.fillStyle = "#0b2a3a";
        sx.beginPath();
        sx.arc(3, -4, 2.4, 0, 7);
        sx.arc(3, 4, 2.4, 0, 7);
        sx.fill();
      }
      sx.restore();
    }
  }

  function follow(x: number, y: number) {
    const r = sc.getBoundingClientRect();
    goal = { x: x - r.left, y: y - r.top, t: performance.now() };
  }
  return { size, draw, follow };
}
