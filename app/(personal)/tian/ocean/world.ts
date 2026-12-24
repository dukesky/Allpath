/** What the parts of the scene share. The engine owns it and updates it every frame. */

/** One float: a real button, moved by a spring towards (tx, ty). */
export type Buoy = {
  el: HTMLButtonElement;
  i: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  /** Tilt. */
  a: number;
  w: number;
  h: number;
  wet: boolean;
  phase: number;
};

export type World = {
  scene: HTMLElement;
  W: number;
  H: number;
  small: boolean;
  /** The visitor asked for reduced motion. */
  still: boolean;
  /** 0 on the first screen, 1 once the name is up, in between while the water moves. */
  open: number;
  opening: boolean;
  held: Buoy | null;
  els: Buoy[];
  /** Pointer, in viewport coordinates. */
  mx: number;
  my: number;
  level(): number;
  /** Height of the water's surface at `x`, relative to its level. */
  surf(x: number, t: number): number;
  splash(x: number, power: number, wide?: number): void;
};

export type Ctx = CanvasRenderingContext2D;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const CELLS = 140;

/** The surface is a 1-D wave equation, so it answers to anything that touches it. */
export function createSurface(world: Pick<World, "W" | "still">) {
  const height = new Float32Array(CELLS);
  const speed = new Float32Array(CELLS);
  return {
    surf(x: number, t: number) {
      const f = Math.max(0, Math.min(CELLS - 1.001, (x / world.W) * (CELLS - 1)));
      const k = f | 0;
      const m = f - k;
      const swell = world.still ? 0 : Math.sin(x * 0.008 + t * 0.9) * 4 + Math.sin(x * 0.019 - t * 1.3) * 2;
      return height[k] * (1 - m) + height[k + 1] * m + swell;
    },
    splash(x: number, power: number, wide = 2) {
      const center = Math.round((x / world.W) * (CELLS - 1));
      for (let k = -6; k <= 6; k++) {
        const j = center + k;
        if (j >= 0 && j < CELLS) speed[j] += power * Math.exp((-k * k) / (2 * wide * wide));
      }
    },
    step() {
      for (let n = 0; n < 2; n++) {
        for (let k = 0; k < CELLS; k++) {
          const left = height[Math.max(0, k - 1)];
          const right = height[Math.min(CELLS - 1, k + 1)];
          speed[k] = (speed[k] + (left + right - 2 * height[k]) * 0.22 - height[k] * 0.012) * 0.982;
        }
        for (let k = 0; k < CELLS; k++) height[k] = Math.max(-46, Math.min(46, height[k] + speed[k]));
      }
    }
  };
}
