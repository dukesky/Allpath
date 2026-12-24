/** Where the floats rest, and which rank a height in the water stands for. */
export type View = {
  width: number;
  height: number;
  /** Height of the water line, from the top. */
  level: number;
  /** False on the first screen, true once the name has come up. */
  opened: boolean;
};

export const SMALL_WIDTH = 760;
const SURFACE = 3;

export const isSmall = (width: number) => width <= SMALL_WIDTH;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The water sinks as the site opens, to make room for the name. `open` runs from 0 to 1. */
export function waterLevel(width: number, height: number, open: number): number {
  const [from, to] = isSmall(width) ? [0.335, 0.4] : [0.3, 0.5];
  return height * (from + (to - from) * ease(open));
}

/** How many of the top floats rest at the surface on the first screen. */
export const surfaceCount = (width: number) => (isSmall(width) ? 1 : SURFACE);

function openGrid({ width, height, level }: View, count: number) {
  if (isSmall(width)) {
    const top = level + 58;
    return { top, cols: 1, rows: count, step: (height - 34 - top) / (count - 1) };
  }
  const cols = width >= 1080 ? 3 : 2;
  const rows = Math.ceil(count / cols);
  const top = level + Math.min(92, height * 0.1);
  return { top, cols, rows, step: (height - 54 - top) / (rows - 0.76) };
}

const introBottom = ({ width, height }: View) => height - (isSmall(width) ? 52 : 88);
const INTRO_FIRST = 78;

/** Each float keeps its own column on the way up and down. */
function homeX(item: number, floatWidth: number, width: number): number {
  const margin = floatWidth / 2 + (isSmall(width) ? 10 : 36);
  return margin + ((item * 0.618 + 0.13) % 1) * Math.max(0, width - 2 * margin);
}

const SCATTER = [-0.9, 0.75, -0.2, 0.95, -0.6, 0.35];

/**
 * Resting place of every float, by item index. `widths` and `xs` are the
 * floats' current widths and positions: floats that share a row keep their
 * left-to-right order, so they do not cross.
 */
export function placeFloats(
  view: View,
  order: readonly number[],
  widths: readonly number[],
  xs: readonly number[]
): { x: number; y: number }[] {
  const { width, level, opened } = view;
  const small = isSmall(width);
  const spots = order.map(() => ({ x: 0, y: 0 }));
  const leftToRight = (items: readonly number[]) => [...items].sort((a, b) => xs[a] - xs[b]);

  if (opened) {
    const grid = openGrid(view, order.length);
    if (small) {
      order.forEach((i, rank) => (spots[i] = { x: homeX(i, widths[i], width), y: grid.top + rank * grid.step }));
      return spots;
    }
    const cell = (width - 40) / grid.cols;
    for (let row = 0; row < grid.rows; row++) {
      leftToRight(order.slice(row * grid.cols, (row + 1) * grid.cols)).forEach((i, k) => {
        const room = Math.max(0, (cell - widths[i]) / 2 - 8);
        spots[i] = {
          x: 20 + cell * (k + 0.5) + room * SCATTER[(row + k * 2) % SCATTER.length],
          y: grid.top + (row + [0, 0.3, -0.04][k]) * grid.step
        };
      });
    }
    return spots;
  }

  const bottom = introBottom(view);
  if (small) {
    const top = level + 2;
    const step = (bottom - top) / (order.length - 1);
    order.forEach((i, rank) => (spots[i] = { x: homeX(i, widths[i], width), y: top + rank * step }));
    return spots;
  }
  const first = level + INTRO_FIRST;
  const step = (bottom - first) / (order.length - SURFACE - 1);
  leftToRight(order.slice(0, SURFACE)).forEach((i, k) => (spots[i] = { x: width * [0.2, 0.5, 0.8][k], y: level }));
  order.slice(SURFACE).forEach((i, r) => (spots[i] = { x: homeX(i, widths[i], width), y: first + r * step }));
  return spots;
}

/** The rank a float gets when it is let go at height `y`. */
export function rankAt(view: View, y: number, count: number): number {
  const last = count - 1;
  if (view.opened) {
    const grid = openGrid(view, count);
    const row = clamp(Math.round((y - grid.top) / grid.step), 0, grid.rows - 1);
    return Math.min(last, grid.cols === 1 || row === 0 ? row : row * grid.cols + 1);
  }
  const bottom = introBottom(view);
  if (isSmall(view.width)) return clamp(Math.round((y - view.level) / ((bottom - view.level) / last)), 0, last);
  if (y < view.level + 40) return 0;
  const first = view.level + INTRO_FIRST;
  return clamp(SURFACE + Math.round((y - first) / ((bottom - first) / (last - SURFACE))), 1, last);
}
