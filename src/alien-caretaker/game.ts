// The rules of looking after a pet. Every function is pure and takes the current time,
// so stats follow real elapsed time (including while the tab is closed) rather than a
// count of ticks.

import { hash } from './hash';

export type Pet = {
  seed: number;
  /** 0–100; higher is better fed. */
  hunger: number;
  /** 0–100. */
  happiness: number;
  /** 0–100. Grows with care and is never lost. */
  bond: number;
  sleeping: boolean;
  /** While paused, time stands still and every action but unpausing is refused. */
  paused: boolean;
  /** When the pet was adopted, in ms since the epoch. */
  born: number;
  /** When the stats were last brought up to date. */
  updatedAt: number;
  /** When Feed or Play was last used; the two then wait one tick. */
  lastCareAt: number;
  /** When a button was last pressed (or it last woke up); it dozes off IDLE_SLEEP_MIN after. */
  activeAt: number;
  /** Foods the player has tried, so knows the pet's reaction to. */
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
/** Bond per minute spent awake and happy. */
export const CONTENT_BOND = 0.25;

/** What each kind of food does: hunger, happiness, and bond on top of the usual care bond (none for a hated food). */
export const FOOD_EFFECTS: Record<Reaction, { hunger: number; happiness: number; bond: number }> = {
  loves: { hunger: 30, happiness: 10, bond: 2 },
  neutral: { hunger: 25, happiness: 0, bond: 0 },
  hates: { hunger: 10, happiness: -10, bond: 0 },
};
export const PLAY_HAPPINESS = 20;
/** Playing is tiring. */
export const PLAY_HUNGER = -5;
/**
 * One tick: after Feed or Play, both wait this long. The bar under the message shows
 * it, and the message rotates once a tick when nothing else happens.
 */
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

/**
 * Bond for tending a stat that was at `before`: nothing for topping up a full one (no
 * grinding), one point normally, two when it was really needed.
 */
function careBond(before: number) {
  return before >= 90 ? 0 : before < 50 ? 2 : 1;
}

function awake(pet: Pet, minutes: number): Pet {
  // Bond accrues for the part of the time it spends content (both stats at 35 or more).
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
 * The pet as it is at `now`, with the time passed played out: awake it runs down, and
 * dozes off once it has gone IDLE_SLEEP_MIN without a button press; asleep it recovers,
 * and wakes once both stats reach WAKE_AT, staying up for one more idle stretch. Over a
 * long absence it naps on and off, so its stats stay high rather than running out.
 */
export function advance(pet: Pet, now: number): Pet {
  const elapsed = Math.max(0, now - pet.updatedAt);
  if (elapsed === 0) return { ...pet, updatedAt: now };
  // Paused, time stands still: the care cooldown and the idle clock are pushed back by the time passed.
  if (pet.paused) {
    return { ...pet, updatedAt: now, lastCareAt: pet.lastCareAt + elapsed, activeAt: pet.activeAt + elapsed };
  }

  let p = pet;
  let t = pet.updatedAt;
  // One awake or asleep stretch per pass. Each awake stretch after waking lasts IDLE_SLEEP_MIN, so this ends.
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

/** Whether Feed and Play are available at `now`. */
export function canCare(pet: Pet, now: number): boolean {
  return !pet.sleeping && !pet.paused && now - pet.lastCareAt >= TICK_MS;
}

/** The pet after the player's action at `now`, or the same object if the action isn't allowed. */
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

/**
 * A saved pet read back from storage, or null if it isn't one. Saves from before bond,
 * age and tastes existed are read with those starting fresh.
 */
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
