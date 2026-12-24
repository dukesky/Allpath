/**
 * The ranking model behind the floats on the personal home page: pairwise
 * logistic ranking (RankNet with a linear scorer), retrained from scratch on
 * every judgment the visitor has made. Small enough to run on each drag.
 */
export type Rankable = {
  /** Hand-labelled traits, the same length for every item. */
  traits: readonly number[];
  /** Score before anybody has pulled anything. */
  prior: number;
};

/** `[a, b]`: the visitor put item `a` above item `b`. */
export type Pair = readonly [winner: number, loser: number];

const STEPS = 70;
const RATE = 0.9;
const DECAY = 0.05;
/** Share of a judgment that sticks to the item itself, not to its traits. */
const OWN = 0.25;

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

function scores(items: readonly Rankable[], pairs: readonly Pair[]): number[] {
  const traits = items[0]?.traits.length ?? 0;
  const weight = new Float64Array(traits);
  const bias = new Float64Array(items.length);
  const score = (i: number) => items[i].traits.reduce((sum, x, k) => sum + weight[k] * x, items[i].prior + bias[i]);

  if (pairs.length > 0) {
    const scale = Math.sqrt(pairs.length);
    const rate = RATE / scale;
    for (let step = 0; step < STEPS; step++) {
      const gradWeight = new Float64Array(traits);
      const gradBias = new Float64Array(items.length);
      for (const [a, b] of pairs) {
        const g = sigmoid(score(b) - score(a));
        for (let k = 0; k < traits; k++) gradWeight[k] += g * (items[a].traits[k] - items[b].traits[k]);
        gradBias[a] += OWN * g;
        gradBias[b] -= OWN * g;
      }
      for (let k = 0; k < traits; k++) weight[k] += rate * (gradWeight[k] / scale - DECAY * weight[k]);
      for (let i = 0; i < items.length; i++) bias[i] += rate * (gradBias[i] / scale - DECAY * bias[i]);
    }
  }
  return items.map((_, i) => score(i));
}

/** Item indexes, best first. `pin` keeps the item in the visitor's hand at the rank they gave it. */
export function rankItems(
  items: readonly Rankable[],
  pairs: readonly Pair[],
  pin?: { item: number; rank: number }
): number[] {
  const s = scores(items, pairs);
  const order = items.map((_, i) => i).sort((a, b) => s[b] - s[a]);
  if (pin) {
    order.splice(order.indexOf(pin.item), 1);
    order.splice(pin.rank, 0, pin.item);
  }
  return order;
}

/** What moving `item` to `rank` says about the others, given the order before the move. */
export function judgments(item: number, rank: number, before: readonly number[]): Pair[] {
  const at = before.indexOf(item);
  if (rank <= at) return before.slice(rank).filter((i) => i !== item).map((i) => [item, i] as const);
  return before.slice(at + 1, rank + 1).map((i) => [i, item] as const);
}

/** The item, other than the one moved, that gained the most places. */
export function biggestClimber(before: readonly number[], after: readonly number[], moved: number): number | null {
  let best: number | null = null;
  let gain = 0;
  after.forEach((item, rank) => {
    const up = before.indexOf(item) - rank;
    if (item !== moved && up > gain) {
      gain = up;
      best = item;
    }
  });
  return best;
}
