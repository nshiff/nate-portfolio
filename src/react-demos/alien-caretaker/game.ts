// The rules. Every function is pure and takes the current time, so stats follow real
// elapsed time, including while the page is closed, rather than a count of ticks.
// Stats run 0–100; times are ms since the epoch.

import { hash } from './hash';

export type Pet = {
  seed: number;
  /** Higher is better fed. */
  hunger: number;
  happiness: number;
  /** Grows with care and is never lost. */
  bond: number;
  sleeping: boolean;
  /** Time stands still; only unpausing is allowed. */
  paused: boolean;
  born: number;
  updatedAt: number;
  /** Last Feed or Play; both then wait a tick. */
  lastCareAt: number;
  /** Last button press or waking; it dozes off IDLE_SLEEP_MIN after. */
  activeAt: number;
  /** Foods fed so far, whose reactions the buttons show. */
  tried: FoodId[];
};

export type Mood = 'happy' | 'hungry' | 'sad' | 'critical' | 'sleeping';

export const FOODS = [
  { id: 'stardust', icon: '✨', label: 'Stardust' },
  { id: 'moonmelon', icon: '🍈', label: 'Moon melon' },
  { id: 'comet', icon: '☄️', label: 'Comet' },
] as const;
export type FoodId = (typeof FOODS)[number]['id'];
export const FOOD_IDS: readonly FoodId[] = FOODS.map((f) => f.id);

export type Action =
  | { type: 'feed'; food: FoodId }
  | { type: 'play' }
  | { type: 'sleep' }
  | { type: 'pause' };

export type Reaction = 'loves' | 'hates' | 'neutral';

// Points per minute. Awake, a pet goes from content to struggling in about ten minutes.
export const HUNGER_DECAY = 3;
export const HAPPINESS_DECAY = 2.4;
// Asleep, both stats recover (happiness faster) until both reach WAKE_AT.
export const SLEEP_HUNGER_RESTORE = 2.25;
export const SLEEP_HAPPINESS_RESTORE = 4.5;
export const WAKE_AT = 95;
/** Minutes without a button press before it dozes off. */
export const IDLE_SLEEP_MIN = 3;
/** Bond per minute while content: awake, with both stats at 35 or more. */
export const CONTENT_BOND = 0.25;

/** `bond` is on top of the usual care bond. A hated food earns no bond at all. */
export const FOOD_EFFECTS: Record<Reaction, { hunger: number; happiness: number; bond: number }> = {
  loves: { hunger: 30, happiness: 10, bond: 2 },
  neutral: { hunger: 25, happiness: 0, bond: 0 },
  hates: { hunger: 10, happiness: -10, bond: 0 },
};
export const PLAY_HAPPINESS = 20;
/** Playing is tiring. */
export const PLAY_HUNGER = -5;
/** After Feed or Play, both wait one tick. The bar under the message shows it, and the message rotates once a tick. */
export const TICK_MS = 5000;

const MINUTE = 60_000;

const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function newPet(seed: number, now: number): Pet {
  return {
    seed, hunger: 80, happiness: 50, bond: 0, sleeping: false, paused: false,
    born: now, updatedAt: now, lastCareAt: 0, activeAt: now, tried: [],
  };
}

export function mood(pet: Pet): Mood {
  if (pet.sleeping) return 'sleeping';
  if (Math.min(pet.hunger, pet.happiness) < 20) return 'critical';
  if (pet.hunger < 35) return 'hungry';
  if (pet.happiness < 35) return 'sad';
  return 'happy';
}

/** The food this pet loves and the one it hates; the third it's indifferent to. */
export function tastes(seed: number): { loves: FoodId; hates: FoodId } {
  const loves = Math.floor(hash(seed, 1) * FOOD_IDS.length);
  const hates = (loves + 1 + Math.floor(hash(seed, 2) * (FOOD_IDS.length - 1))) % FOOD_IDS.length;
  return { loves: FOOD_IDS[loves], hates: FOOD_IDS[hates] };
}

export function reaction(seed: number, food: FoodId): Reaction {
  const { loves, hates } = tastes(seed);
  return food === loves ? 'loves' : food === hates ? 'hates' : 'neutral';
}

/** Bond for tending a stat that was at `before`: none for topping up a full one, so mashing doesn't pay. */
function careBond(before: number) {
  return before >= 90 ? 0 : before < 50 ? 2 : 1;
}

function awake(pet: Pet, minutes: number): Pet {
  // Only the part of `minutes` spent content counts.
  const contentFor = Math.max(0, Math.min(
    minutes,
    (pet.hunger - 35) / HUNGER_DECAY,
    (pet.happiness - 35) / HAPPINESS_DECAY,
  ));
  return {
    ...pet,
    hunger: clamp(pet.hunger - HUNGER_DECAY * minutes),
    happiness: clamp(pet.happiness - HAPPINESS_DECAY * minutes),
    bond: clamp(pet.bond + CONTENT_BOND * contentFor),
  };
}

function asleep(pet: Pet, minutes: number): Pet {
  return {
    ...pet,
    hunger: clamp(pet.hunger + SLEEP_HUNGER_RESTORE * minutes),
    happiness: clamp(pet.happiness + SLEEP_HAPPINESS_RESTORE * minutes),
  };
}

/**
 * The pet at `now`. Awake, it runs down and dozes off after IDLE_SLEEP_MIN idle; asleep, it
 * recovers and wakes at WAKE_AT. So a long absence passes as naps, not starvation.
 */
export function advance(pet: Pet, now: number): Pet {
  const elapsed = Math.max(0, now - pet.updatedAt);
  if (elapsed === 0) return { ...pet, updatedAt: now };
  // Push the cooldown and idle clock back, so no time has passed for them either.
  if (pet.paused) {
    return { ...pet, updatedAt: now, lastCareAt: pet.lastCareAt + elapsed, activeAt: pet.activeAt + elapsed };
  }

  let p = pet;
  let t = pet.updatedAt;
  // One awake or asleep stretch per pass. Every awake stretch after waking is IDLE_SLEEP_MIN long, so this ends.
  while (t < now) {
    const left = (now - t) / MINUTE;
    if (!p.sleeping) {
      const dozeIn = Math.max(0, (p.activeAt - t) / MINUTE + IDLE_SLEEP_MIN);
      if (left <= dozeIn) return { ...awake(p, left), updatedAt: now };
      p = { ...awake(p, dozeIn), sleeping: true };
      t += dozeIn * MINUTE;
    } else {
      const wakeIn = Math.max(
        (WAKE_AT - p.hunger) / SLEEP_HUNGER_RESTORE,
        (WAKE_AT - p.happiness) / SLEEP_HAPPINESS_RESTORE,
        0,
      );
      if (left < wakeIn) return { ...asleep(p, left), updatedAt: now };
      t += wakeIn * MINUTE;
      p = { ...asleep(p, wakeIn), sleeping: false, activeAt: t };
    }
  }
  return { ...p, updatedAt: now };
}

export function canCare(pet: Pet, now: number): boolean {
  return !pet.sleeping && !pet.paused && now - pet.lastCareAt >= TICK_MS;
}

/** Returns `pet` itself if the action isn't allowed. */
export function act(pet: Pet, action: Action, now: number): Pet {
  if (action.type === 'pause') return { ...advance(pet, now), paused: !pet.paused };
  if (pet.paused) return pet;

  const p = advance(pet, now);
  switch (action.type) {
    case 'feed': {
      if (!canCare(p, now)) return pet;
      const taste = reaction(p.seed, action.food);
      const effect = FOOD_EFFECTS[taste];
      return {
        ...p,
        hunger: clamp(p.hunger + effect.hunger),
        happiness: clamp(p.happiness + effect.happiness),
        bond: clamp(p.bond + (taste === 'hates' ? 0 : careBond(p.hunger) + effect.bond)),
        lastCareAt: now,
        activeAt: now,
        tried: p.tried.includes(action.food) ? p.tried : [...p.tried, action.food],
      };
    }
    case 'play':
      if (!canCare(p, now)) return pet;
      return {
        ...p,
        happiness: clamp(p.happiness + PLAY_HAPPINESS),
        hunger: clamp(p.hunger + PLAY_HUNGER),
        bond: clamp(p.bond + careBond(p.happiness)),
        lastCareAt: now,
        activeAt: now,
      };
    case 'sleep':
      return { ...p, sleeping: !p.sleeping, activeAt: now };
  }
}

/** Null if `json` isn't a save. Fields missing from older saves get defaults. */
export function parsePet(json: string | null): Pet | null {
  if (!json) return null;
  try {
    const p = JSON.parse(json);
    const numbers = ['seed', 'hunger', 'happiness', 'updatedAt', 'lastCareAt'];
    const ok = p && typeof p === 'object'
      && numbers.every((k) => Number.isFinite(p[k]))
      && typeof p.sleeping === 'boolean' && typeof p.paused === 'boolean';
    if (!ok) return null;
    return {
      seed: p.seed,
      hunger: clamp(p.hunger),
      happiness: clamp(p.happiness),
      bond: Number.isFinite(p.bond) ? clamp(p.bond) : 0,
      sleeping: p.sleeping,
      paused: p.paused,
      born: Number.isFinite(p.born) ? p.born : p.updatedAt,
      updatedAt: p.updatedAt,
      lastCareAt: p.lastCareAt,
      activeAt: Number.isFinite(p.activeAt) ? p.activeAt : p.updatedAt,
      tried: Array.isArray(p.tried) ? FOOD_IDS.filter((f) => p.tried.includes(f)) : [],
    };
  } catch {
    return null;
  }
}
