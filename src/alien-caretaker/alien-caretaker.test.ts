import { describe, expect, it } from 'vitest';
import {
  CARE_COOLDOWN_MS, FEED_HUNGER, HAPPINESS_DECAY, HUNGER_DECAY, PLAY_HAPPINESS, PLAY_HUNGER, WAKE_AT,
  act, advance, canCare, mood, newPet, parsePet,
} from './game';
import type { Pet } from './game';
import { MESSAGES, message } from './messages';
import { MESSAGE_MS, startSession, update } from './session';
import { generateTraits } from './traits';

const MIN = 60_000;
const T0 = 1_700_000_000_000;
const pet = (over: Partial<Pet> = {}): Pet => ({ ...newPet(42, T0), ...over });

describe('traits', () => {
  // Expected values come from running the original public/demo/alien-caretaker.html.
  it.each([
    [0, { name: 'Glyx', body: '#34d399', bodyShape: 'diamond', antennaStyle: 'droopy', eyeStyle: 'dot', limbConfig: 'arms', spotPattern: 'stripe' }],
    [42, { name: 'Glyx', body: '#a78bfa', bodyShape: 'square', antennaStyle: 'dual', eyeStyle: 'dot', limbConfig: 'full', spotPattern: 'stripe' }],
    [123456789, { name: 'Fynx', body: '#e879f9', bodyShape: 'square', antennaStyle: 'single', eyeStyle: 'oval', limbConfig: 'arms', spotPattern: 'dots' }],
    [4294967295, { name: 'Glyx', body: '#34d399', bodyShape: 'hex', antennaStyle: 'droopy', eyeStyle: 'oval', limbConfig: 'blob', spotPattern: 'none' }],
  ])('seed %i gives the same alien as the original', (seed, expected) => {
    const { palette, ...rest } = generateTraits(seed);
    expect({ ...rest, body: palette.body }).toEqual(expected);
  });

  it('is deterministic and always picks real options', () => {
    for (let seed = 0; seed < 2 ** 32; seed += 9_999_991) {
      const t = generateTraits(seed);
      expect(generateTraits(seed)).toEqual(t);
      expect(Object.values(t).every((v) => v !== undefined)).toBe(true);
    }
  });
});

describe('game', () => {
  it('decays with real time while awake', () => {
    const later = advance(pet(), T0 + 2 * MIN);
    expect(later.hunger).toBeCloseTo(80 - 2 * HUNGER_DECAY);
    expect(later.happiness).toBeCloseTo(50 - 2 * HAPPINESS_DECAY);
    expect(later.updatedAt).toBe(T0 + 2 * MIN);
  });

  it('clamps at zero after a long absence', () => {
    const later = advance(pet(), T0 + 24 * 60 * MIN);
    expect([later.hunger, later.happiness]).toEqual([0, 0]);
    expect(mood(later)).toBe('critical');
  });

  it('stands still while paused', () => {
    const paused = act(pet(), 'pause', T0);
    const later = advance(paused, T0 + 10 * MIN);
    expect([later.hunger, later.happiness]).toEqual([80, 50]);
    expect(act(later, 'feed', T0 + 10 * MIN)).toBe(later);
    expect(act(later, 'sleep', T0 + 10 * MIN)).toBe(later);
  });

  it('feeds and plays, sharing a cooldown', () => {
    const fed = act(pet({ hunger: 40 }), 'feed', T0);
    expect(fed.hunger).toBe(40 + FEED_HUNGER);
    expect(act(fed, 'play', T0 + 1000)).toBe(fed);
    expect(canCare(fed, T0 + CARE_COOLDOWN_MS)).toBe(true);
    const played = act(fed, 'play', T0 + CARE_COOLDOWN_MS);
    expect(played.happiness).toBeCloseTo(advance(fed, T0 + CARE_COOLDOWN_MS).happiness + PLAY_HAPPINESS);
    expect(played.hunger).toBeCloseTo(advance(fed, T0 + CARE_COOLDOWN_MS).hunger + PLAY_HUNGER);
  });

  it('caps stats at 100', () => {
    expect(act(pet({ hunger: 95 }), 'feed', T0).hunger).toBe(100);
  });

  it("won't eat or play while asleep", () => {
    const asleep = act(pet(), 'sleep', T0);
    expect(mood(asleep)).toBe('sleeping');
    expect(act(asleep, 'feed', T0 + 10_000)).toBe(asleep);
    expect(act(asleep, 'play', T0 + 10_000)).toBe(asleep);
  });

  it('recovers while asleep, wakes at WAKE_AT, then decays for the rest of the time', () => {
    const asleep = pet({ sleeping: true, hunger: 90, happiness: 90 });
    const dozing = advance(asleep, T0 + 0.5 * MIN);
    expect(dozing.sleeping).toBe(true);
    expect(dozing.happiness).toBeGreaterThan(90);

    // Hunger is the slower to recover (2.25/min): 5 points takes 2⅔ minutes.
    const woken = advance(asleep, T0 + 10 * MIN);
    expect(woken.sleeping).toBe(false);
    const awakeFor = 10 - (WAKE_AT - 90) / 2.25;
    expect(woken.hunger).toBeCloseTo(WAKE_AT - HUNGER_DECAY * awakeFor);
  });

  it('reads back only well-formed saves', () => {
    const p = pet({ lastCareAt: T0 });
    expect(parsePet(JSON.stringify(p))).toEqual(p);
    expect(parsePet(null)).toBeNull();
    expect(parsePet('not json')).toBeNull();
    expect(parsePet('{"seed":1}')).toBeNull();
    expect(parsePet(JSON.stringify({ ...p, hunger: 500 }))?.hunger).toBe(100);
  });
});

describe('moods', () => {
  it.each([
    [{ hunger: 80, happiness: 80 }, 'happy'],
    [{ hunger: 30, happiness: 80 }, 'hungry'],
    [{ hunger: 80, happiness: 30 }, 'sad'],
    [{ hunger: 80, happiness: 10 }, 'critical'],
    [{ hunger: 10, happiness: 80, sleeping: true }, 'sleeping'],
  ] as const)('%o is %s', (stats, expected) => {
    expect(mood(pet(stats))).toBe(expected);
  });
});

describe('messages', () => {
  it('fills in the name, whatever the roll', () => {
    for (const roll of [0, 0.5, 0.9999, 1]) {
      expect(message('fed', 'Zyx', roll)).toMatch(/Zyx/);
    }
    expect(Object.values(MESSAGES).every((pool) => pool.length > 0)).toBe(true);
  });
});

describe('session', () => {
  const start = startSession(pet(), T0, 0);
  const name = generateTraits(42).name;

  it('rotates the message only after MESSAGE_MS', () => {
    const soon = update(start, { type: 'tick', now: T0 + 1000, roll: 0.9 });
    expect(soon.message).toBe(start.message);
    const later = update(start, { type: 'tick', now: T0 + MESSAGE_MS, roll: 0.9 });
    expect(later.messageAt).toBe(T0 + MESSAGE_MS);
    expect(MESSAGES.happy.map((m) => m.replace('{name}', name))).toContain(later.message);
  });

  it('answers an action, bouncing for care', () => {
    const fed = update(start, { type: 'act', action: 'feed', now: T0, roll: 0 });
    expect(fed.message).toBe(message('fed', name, 0));
    expect(fed.bounces).toBe(1);
    // Refused during the cooldown: nothing changes.
    expect(update(fed, { type: 'act', action: 'play', now: T0 + 1, roll: 0 })).toBe(fed);
  });

  it('announces waking up', () => {
    const asleep = update(start, { type: 'act', action: 'sleep', now: T0, roll: 0 });
    const woke = update(asleep, { type: 'tick', now: T0 + 60 * MIN, roll: 0 });
    expect(woke.pet.sleeping).toBe(false);
    expect(woke.message).toBe(message('woke', name, 0));
  });

  it('holds the message timer while paused', () => {
    const paused = update(start, { type: 'act', action: 'pause', now: T0 + 2000, roll: 0 });
    const later = update(paused, { type: 'tick', now: T0 + 60_000, roll: 0 });
    expect(later.now - later.messageAt).toBe(2000);
    expect(later.message).toBe(start.message);
  });

  it('starts over with a new pet', () => {
    const fresh = update(start, { type: 'new', seed: 7, now: T0 + 1, roll: 0 });
    expect(fresh.pet).toEqual(newPet(7, T0 + 1));
  });
});
