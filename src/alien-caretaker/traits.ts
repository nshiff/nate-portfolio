// An alien's looks and name, all derived from one integer seed. The generator and the
// order of draws are kept from the original (public/demo/alien-caretaker.html), so a
// seed gives the same alien in both versions.

export const NAMES = [
  'Aelx', 'Brix', 'Cyvn', 'Dorx', 'Ezvl', 'Fynx', 'Glyx', 'Hroz',
  'Ixvn', 'Jyrb', 'Kluv', 'Lyrz', 'Myvx', 'Nolx', 'Oxvr', 'Pylx',
  'Qyrn', 'Rvox', 'Syxl', 'Tyvz', 'Ulvx', 'Vryn', 'Wylx', 'Xorv',
  'Yzvn', 'Zyx',
] as const;

export type Palette = { body: string; accent: string; spot: string };

// Body, antenna tips, and markings. Curated so every combination looks intentional.
export const PALETTES: readonly Palette[] = [
  { body: '#a78bfa', accent: '#f472b6', spot: '#fbbf24' },
  { body: '#34d399', accent: '#60a5fa', spot: '#f472b6' },
  { body: '#f87171', accent: '#fbbf24', spot: '#a78bfa' },
  { body: '#60a5fa', accent: '#34d399', spot: '#f472b6' },
  { body: '#fb923c', accent: '#a78bfa', spot: '#34d399' },
  { body: '#e879f9', accent: '#34d399', spot: '#fbbf24' },
];

export const BODY_SHAPES = ['hex', 'circle', 'square', 'diamond'] as const;
export const ANTENNA_STYLES = ['dual', 'single', 'droopy', 'none'] as const;
export const EYE_STYLES = ['round', 'dot', 'oval', 'slit'] as const;
export const LIMB_CONFIGS = ['full', 'arms', 'blob'] as const;
export const SPOT_PATTERNS = ['dots', 'stripe', 'none'] as const;

export type Traits = {
  name: (typeof NAMES)[number];
  palette: Palette;
  bodyShape: (typeof BODY_SHAPES)[number];
  antennaStyle: (typeof ANTENNA_STYLES)[number];
  eyeStyle: (typeof EYE_STYLES)[number];
  limbConfig: (typeof LIMB_CONFIGS)[number];
  spotPattern: (typeof SPOT_PATTERNS)[number];
};

/** The original's linear congruential generator: each call returns a number in [0, 1]. */
function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// The original's divisor lets a draw land on exactly 1, one past the end; clamp that case.
function pick<T>(list: readonly T[], rand: () => number): T {
  return list[Math.min(Math.floor(rand() * list.length), list.length - 1)];
}

/** The same seed always gives the same alien. */
export function generateTraits(seed: number): Traits {
  const rand = lcg(seed);
  return {
    name: pick(NAMES, rand),
    palette: pick(PALETTES, rand),
    bodyShape: pick(BODY_SHAPES, rand),
    antennaStyle: pick(ANTENNA_STYLES, rand),
    eyeStyle: pick(EYE_STYLES, rand),
    limbConfig: pick(LIMB_CONFIGS, rand),
    spotPattern: pick(SPOT_PATTERNS, rand),
  };
}
