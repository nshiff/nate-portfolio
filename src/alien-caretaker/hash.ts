// A small integer hash (mulberry32's mixer) for the pet's newer seeded features: tastes
// and stars. The looks keep the original's generator (see traits.ts), and
// these draws stay separate from it so they don't change which alien a seed gives.

/** A number in [0, 1) that depends only on the inputs. */
export function hash(...inputs: number[]): number {
  let h = 0x9e3779b9;
  for (const input of inputs) {
    h = Math.imul(h ^ (input | 0), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
