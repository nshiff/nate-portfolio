// The rules of looking after a pet. Every function is pure and takes the current time,
// so stats follow real elapsed time (including while the tab is closed) rather than a
// count of ticks.

export type Pet = {
  seed: number;
  /** 0–100; higher is better fed. */
  hunger: number;
  /** 0–100. */
  happiness: number;
  sleeping: boolean;
  /** While paused, time stands still and every action but unpausing is refused. */
  paused: boolean;
  /** When the stats were last brought up to date, in ms since the epoch. */
  updatedAt: number;
  /** When Feed or Play was last used; the two share a cooldown. */
  lastCareAt: number;
};

export type Mood = 'happy' | 'hungry' | 'sad' | 'critical' | 'sleeping';
export type Action = 'feed' | 'play' | 'sleep' | 'pause';

// Points per minute. Awake, a pet goes from content to struggling in about ten minutes.
export const HUNGER_DECAY = 3;
export const HAPPINESS_DECAY = 2.4;
// Asleep, both stats recover (happiness faster) until both reach WAKE_AT.
export const SLEEP_HUNGER_RESTORE = 2.25;
export const SLEEP_HAPPINESS_RESTORE = 4.5;
export const WAKE_AT = 95;

export const FEED_HUNGER = 25;
export const PLAY_HAPPINESS = 20;
/** Playing is tiring. */
export const PLAY_HUNGER = -5;
export const CARE_COOLDOWN_MS = 5000;

const MINUTE = 60_000;

const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function newPet(seed: number, now: number): Pet {
  return { seed, hunger: 80, happiness: 50, sleeping: false, paused: false, updatedAt: now, lastCareAt: 0 };
}

export function mood(pet: Pet): Mood {
  if (pet.sleeping) return 'sleeping';
  if (Math.min(pet.hunger, pet.happiness) < 20) return 'critical';
  if (pet.hunger < 35) return 'hungry';
  if (pet.happiness < 35) return 'sad';
  return 'happy';
}

function decay(pet: Pet, minutes: number): Pet {
  return {
    ...pet,
    hunger: clamp(pet.hunger - HUNGER_DECAY * minutes),
    happiness: clamp(pet.happiness - HAPPINESS_DECAY * minutes),
  };
}

function restore(pet: Pet, minutes: number): Pet {
  return {
    ...pet,
    hunger: clamp(pet.hunger + SLEEP_HUNGER_RESTORE * minutes),
    happiness: clamp(pet.happiness + SLEEP_HAPPINESS_RESTORE * minutes),
  };
}

/** The pet as it is at `now`: stats moved on by the time passed, waking it if it has slept enough. */
export function advance(pet: Pet, now: number): Pet {
  const minutes = Math.max(0, now - pet.updatedAt) / MINUTE;
  if (pet.paused || minutes === 0) return { ...pet, updatedAt: now };
  if (!pet.sleeping) return { ...decay(pet, minutes), updatedAt: now };

  // Asleep: it wakes once both stats reach WAKE_AT, then spends the rest of the time awake.
  const wakeIn = Math.max(
    (WAKE_AT - pet.hunger) / SLEEP_HUNGER_RESTORE,
    (WAKE_AT - pet.happiness) / SLEEP_HAPPINESS_RESTORE,
    0,
  );
  if (minutes < wakeIn) return { ...restore(pet, minutes), updatedAt: now };
  const woken = { ...restore(pet, wakeIn), sleeping: false };
  return { ...decay(woken, minutes - wakeIn), updatedAt: now };
}

/** Whether Feed and Play are available at `now`. */
export function canCare(pet: Pet, now: number): boolean {
  return !pet.sleeping && !pet.paused && now - pet.lastCareAt >= CARE_COOLDOWN_MS;
}

/** The pet after the player's action at `now`, or the same object if the action isn't allowed. */
export function act(pet: Pet, action: Action, now: number): Pet {
  if (action === 'pause') return { ...advance(pet, now), paused: !pet.paused };
  if (pet.paused) return pet;

  const current = advance(pet, now);
  switch (action) {
    case 'feed':
      if (!canCare(current, now)) return pet;
      return { ...current, hunger: clamp(current.hunger + FEED_HUNGER), lastCareAt: now };
    case 'play':
      if (!canCare(current, now)) return pet;
      return {
        ...current,
        happiness: clamp(current.happiness + PLAY_HAPPINESS),
        hunger: clamp(current.hunger + PLAY_HUNGER),
        lastCareAt: now,
      };
    case 'sleep':
      return { ...current, sleeping: !current.sleeping };
  }
}

/** A saved pet read back from storage, or null if it isn't one. */
export function parsePet(json: string | null): Pet | null {
  if (!json) return null;
  try {
    const p = JSON.parse(json);
    const numbers = ['seed', 'hunger', 'happiness', 'updatedAt', 'lastCareAt'];
    const ok = p && typeof p === 'object'
      && numbers.every((k) => Number.isFinite(p[k]))
      && typeof p.sleeping === 'boolean' && typeof p.paused === 'boolean';
    return ok ? {
      seed: p.seed, hunger: clamp(p.hunger), happiness: clamp(p.happiness), sleeping: p.sleeping,
      paused: p.paused, updatedAt: p.updatedAt, lastCareAt: p.lastCareAt,
    } : null;
  } catch {
    return null;
  }
}
