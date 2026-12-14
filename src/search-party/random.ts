// A small seeded random number generator (mulberry32), so the game stays a pure
// function: the seed lives in the game state, and each draw returns the next seed.

/** A number in [0, 1), and the seed for the next draw. */
export function nextRandom(seed: number): [number, number] {
  const next = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(next ^ (next >>> 15), next | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** `count` different entries of `list`, in random order, and the seed for the next draw. */
export function pick<T>(seed: number, list: readonly T[], count: number): [T[], number] {
  const pool = [...list];
  const chosen: T[] = [];
  while (chosen.length < count && pool.length) {
    const [r, next] = nextRandom(seed);
    seed = next;
    chosen.push(pool.splice(Math.floor(r * pool.length), 1)[0]);
  }
  return [chosen, seed];
}
