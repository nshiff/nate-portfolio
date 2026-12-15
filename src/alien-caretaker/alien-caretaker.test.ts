import { describe, expect, it } from 'vitest';
import {
  TICK_MS, CONTENT_BOND, FOOD_EFFECTS, FOOD_IDS, HAPPINESS_DECAY, HUNGER_DECAY, PLAY_HAPPINESS, PLAY_HUNGER,
  IDLE_SLEEP_MIN, WAKE_AT, act, advance, canCare, mood, newPet, parsePet, reaction, tastes,
} from './game';
import type { Action, FoodId, Pet } from './game';
import { together } from './format';
import { MESSAGES, message } from './messages';
import { startSession, update } from './session';
import { generateTraits } from './traits';

const MIN = 60_000;
const T0 = 1_700_000_000_000;
const pet = (over: Partial<Pet> = {}): Pet => ({ ...newPet(42, T0), ...over });
const PAUSE: Action = { type: 'pause' };
const PLAY: Action = { type: 'play' };
const SLEEP: Action = { type: 'sleep' };
const feed = (food: FoodId): Action => ({ type: 'feed', food });
const { loves, hates } = tastes(42);
const neutral = FOOD_IDS.find((f) => f !== loves && f !== hates)!;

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

  it('dozes off after IDLE_SLEEP_MIN without a button press', () => {
    expect(advance(pet(), T0 + (IDLE_SLEEP_MIN - 0.1) * MIN).sleeping).toBe(false);
    const dozed = advance(pet(), T0 + (IDLE_SLEEP_MIN + 0.1) * MIN);
    expect(dozed.sleeping).toBe(true);
    // It ran down only for the idle stretch, then started recovering.
    expect(dozed.hunger).toBeCloseTo(80 - HUNGER_DECAY * IDLE_SLEEP_MIN + 0.1 * 2.25);
  });

  it('any button press keeps it up for another idle stretch', () => {
    const late = T0 + (IDLE_SLEEP_MIN - 1) * MIN;
    for (const action of [feed(neutral), PLAY]) {
      const tended = act(pet({ hunger: 40, happiness: 40 }), action, late);
      expect(advance(tended, late + (IDLE_SLEEP_MIN - 0.1) * MIN).sleeping).toBe(false);
    }
    // Waking it by hand counts too, even when it's run down.
    const woken = act(pet({ sleeping: true, hunger: 10, happiness: 10 }), SLEEP, T0);
    expect(woken.sleeping).toBe(false);
    expect(advance(woken, T0 + (IDLE_SLEEP_MIN - 0.1) * MIN).sleeping).toBe(false);
  });

  it('naps on and off through a long absence instead of running out', () => {
    for (let hour = 1; hour <= 48; hour += 0.25) {
      const later = advance(pet(), T0 + hour * 60 * MIN);
      expect(Math.min(later.hunger, later.happiness), `after ${hour} hours`).toBeGreaterThan(80);
    }
  });

  it('stands still while paused', () => {
    const paused = act(pet(), PAUSE, T0);
    const later = advance(paused, T0 + 10 * MIN);
    expect([later.hunger, later.happiness]).toEqual([80, 50]);
    expect(act(later, feed(neutral), T0 + 10 * MIN)).toBe(later);
    expect(act(later, SLEEP, T0 + 10 * MIN)).toBe(later);
  });

  it('feeds and plays, sharing a cooldown', () => {
    const fed = act(pet({ hunger: 40 }), feed(neutral), T0);
    expect(fed.hunger).toBe(40 + FOOD_EFFECTS.neutral.hunger);
    expect(act(fed, PLAY, T0 + 1000)).toBe(fed);
    expect(canCare(fed, T0 + TICK_MS)).toBe(true);
    const played = act(fed, PLAY, T0 + TICK_MS);
    expect(played.happiness).toBeCloseTo(advance(fed, T0 + TICK_MS).happiness + PLAY_HAPPINESS);
    expect(played.hunger).toBeCloseTo(advance(fed, T0 + TICK_MS).hunger + PLAY_HUNGER);
  });

  it('caps stats at 100', () => {
    expect(act(pet({ hunger: 95 }), feed(neutral), T0).hunger).toBe(100);
  });

  it("won't eat or play while asleep", () => {
    const asleep = act(pet(), SLEEP, T0);
    expect(mood(asleep)).toBe('sleeping');
    expect(act(asleep, feed(loves), T0 + 10_000)).toBe(asleep);
    expect(act(asleep, PLAY, T0 + 10_000)).toBe(asleep);
  });

  it('recovers while asleep, wakes at WAKE_AT, then decays for the rest of the time', () => {
    const asleep = pet({ sleeping: true, hunger: 90, happiness: 90 });
    const dozing = advance(asleep, T0 + 0.5 * MIN);
    expect(dozing.sleeping).toBe(true);
    expect(dozing.happiness).toBeGreaterThan(90);

    // Hunger is the slower to recover (2.25/min): 5 points takes 2⅔ minutes.
    const woken = advance(asleep, T0 + 5 * MIN);
    expect(woken.sleeping).toBe(false);
    const awakeFor = 5 - (WAKE_AT - 90) / 2.25;
    expect(woken.hunger).toBeCloseTo(WAKE_AT - HUNGER_DECAY * awakeFor);
  });

  it('reads back only well-formed saves', () => {
    const p = pet({ lastCareAt: T0, bond: 12, tried: ['comet'] });
    expect(parsePet(JSON.stringify(p))).toEqual(p);
    expect(parsePet(null)).toBeNull();
    expect(parsePet('not json')).toBeNull();
    expect(parsePet('{"seed":1}')).toBeNull();
    expect(parsePet(JSON.stringify({ ...p, hunger: 500 }))?.hunger).toBe(100);
  });

  it('reads saves from before bond and tastes, starting those fresh', () => {
    const old = { seed: 5, hunger: 70, happiness: 60, sleeping: false, paused: false, updatedAt: T0, lastCareAt: 0 };
    expect(parsePet(JSON.stringify(old))).toEqual({ ...old, bond: 0, born: T0, activeAt: T0, tried: [] });
  });
});

describe('tastes', () => {
  it('each pet loves one food and hates a different one', () => {
    for (let seed = 0; seed < 200; seed++) {
      const t = tastes(seed);
      expect(t.loves).not.toBe(t.hates);
      expect(FOOD_IDS.map((f) => reaction(seed, f)).sort()).toEqual(['hates', 'loves', 'neutral']);
    }
  });

  it('feeds by taste and remembers what was tried', () => {
    const start = pet({ hunger: 40, happiness: 50 });
    const loved = act(start, feed(loves), T0);
    expect(loved.hunger).toBe(40 + FOOD_EFFECTS.loves.hunger);
    expect(loved.happiness).toBe(50 + FOOD_EFFECTS.loves.happiness);
    expect(loved.tried).toEqual([loves]);
    const hated = act(loved, feed(hates), T0 + TICK_MS);
    expect(hated.happiness).toBeLessThan(loved.happiness);
    expect(hated.tried).toEqual([loves, hates]);
  });
});

describe('bond', () => {
  it('grows more for care that was needed, and none for topping up', () => {
    expect(act(pet({ hunger: 40 }), feed(neutral), T0).bond).toBe(2);
    expect(act(pet({ hunger: 70 }), feed(neutral), T0).bond).toBe(1);
    expect(act(pet({ hunger: 95 }), feed(neutral), T0).bond).toBe(0);
    expect(act(pet({ hunger: 40 }), feed(loves), T0).bond).toBe(2 + FOOD_EFFECTS.loves.bond);
  });

  it('is never lost, even to a hated food', () => {
    expect(act(pet({ bond: 30, hunger: 95 }), feed(hates), T0).bond).toBe(30);
    expect(advance(pet({ bond: 30, hunger: 10, happiness: 10 }), T0 + 24 * 60 * MIN).bond).toBeGreaterThanOrEqual(30);
  });

  it('grows slowly while the pet is content, and only then', () => {
    expect(advance(pet(), T0 + 2 * MIN).bond).toBeCloseTo(2 * CONTENT_BOND);
    // 80/30 is sad (happiness under 35) the whole time it's awake.
    expect(advance(pet({ happiness: 30 }), T0 + 2 * MIN).bond).toBe(0);
    // None accrues asleep.
    expect(advance(pet({ sleeping: true, hunger: 10, happiness: 10 }), T0 + 10 * MIN).bond).toBe(0);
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

describe('format', () => {
  it('says how long you have been together in whole units', () => {
    const HR = 60 * MIN;
    const DAY = 24 * HR;
    expect(together(59.9 * MIN)).toBe('59 min');
    expect(together(HR)).toBe('1 hr');
    expect(together(DAY - 1)).toBe('23 hr');
    expect(together(DAY)).toBe('1 day');
    expect(together(3.5 * DAY)).toBe('3 days');
  });
});

describe('messages', () => {
  it('fills in the name, whatever the roll', () => {
    for (const roll of [0, 0.5, 0.9999, 1]) {
      expect(message('fed', 'Zyx', roll)).toMatch(/Zyx/);
    }
    expect(Object.values(MESSAGES).every((pool) => pool.length > 0)).toBe(true);
  });

  it('fills in the food, capitalized only to start a sentence', () => {
    expect(message('hated', 'Zyx', 0, 'Moon melon')).toBe('Zyx spits out the moon melon. Not a fan.');
    expect(message('loved', 'Zyx', 0, 'Moon melon')).toBe('Zyx lights up. Moon melon is clearly a favorite!');
  });
});

describe('session', () => {
  const start = startSession(pet(), T0, 0);
  const name = generateTraits(42).name;

  it('rotates the message only after a tick', () => {
    const soon = update(start, { type: 'tick', now: T0 + 1000, roll: 0.9 });
    expect(soon.message).toBe(start.message);
    const later = update(start, { type: 'tick', now: T0 + TICK_MS, roll: 0.9 });
    expect(later.tickAt).toBe(T0 + TICK_MS);
    expect(MESSAGES.happy.map((m) => m.replace('{name}', name))).toContain(later.message);
  });

  it('answers care with a message and a motion', () => {
    const fed = update(start, { type: 'act', action: feed(neutral), now: T0, roll: 0 });
    expect(fed.message).toBe(message('fed', name, 0));
    expect(fed.motion).toEqual({ kind: 'bounce', count: 1 });
    // Refused during the cooldown: nothing changes.
    expect(update(fed, { type: 'act', action: PLAY, now: T0 + 1, roll: 0 })).toBe(fed);
    expect(fed.acts).toBe(1);
    const yuck = update(fed, { type: 'act', action: feed(hates), now: T0 + TICK_MS, roll: 0 });
    expect(yuck.motion).toEqual({ kind: 'shake', count: 2 });
    expect(yuck.message).toMatch(/spits out/);
  });

  it('marks a bond milestone', () => {
    const close = startSession(pet({ bond: 24.5, happiness: 40 }), T0, 0);
    const played = update(close, { type: 'act', action: PLAY, now: T0, roll: 0 });
    expect(played.pet.bond).toBeGreaterThanOrEqual(25);
    expect(played.message).toBe(message('bonded', name, 0));
  });

  it('announces waking up', () => {
    const asleep = update(start, { type: 'act', action: SLEEP, now: T0, roll: 0 });
    // 80/50 recovers to 95/95 in 10 minutes.
    const woke = update(asleep, { type: 'tick', now: T0 + 11 * MIN, roll: 0 });
    expect(woke.pet.sleeping).toBe(false);
    expect(woke.message).toBe(message('woke', name, 0));
  });

  it('announces dozing off', () => {
    const dozed = update(start, { type: 'tick', now: T0 + (IDLE_SLEEP_MIN + 0.1) * MIN, roll: 0 });
    expect(dozed.pet.sleeping).toBe(true);
    expect(dozed.message).toBe(message('dozed', name, 0));
  });

  it('fills the bar exactly as Feed and Play come back', () => {
    // A milestone and a nap mid-tick change the message but must not restart the bar.
    let session = update(startSession(pet({ bond: 24.5, happiness: 40 }), T0, 0), { type: 'act', action: PLAY, now: T0, roll: 0 });
    expect(session.message).toBe(message('bonded', name, 0));
    for (let t = T0 + 250; t <= T0 + 2 * TICK_MS; t += 250) {
      session = update(session, { type: 'tick', now: t, roll: 0 });
      if (t === T0 + 1000) session = update(session, { type: 'act', action: SLEEP, now: t, roll: 0 });
      if (t === T0 + 1500) session = update(session, { type: 'act', action: SLEEP, now: t, roll: 0 });
      // Play's tick, never restarted, and not yet full.
      const filling = session.tickAt === T0 && t - T0 < TICK_MS;
      expect(canCare(session.pet, t), `at +${t - T0}ms`).toBe(!filling);
    }
  });

  it('holds the tick and the cooldown together while paused', () => {
    let session = update(start, { type: 'act', action: feed(neutral), now: T0, roll: 0 });
    session = update(session, { type: 'tick', now: T0 + 2000, roll: 0 });
    session = update(session, { type: 'act', action: PAUSE, now: T0 + 2000, roll: 0 });
    session = update(session, { type: 'tick', now: T0 + 60_000, roll: 0 });
    expect(session.pet.sleeping).toBe(false);
    expect(session.now - session.tickAt).toBe(2000);
    expect(session.message).toBe(message('fed', name, 0));
    session = update(session, { type: 'act', action: PAUSE, now: T0 + 60_250, roll: 0 });
    expect(session.now - session.tickAt).toBe(2000);
    // 3 seconds of the tick left, so the buttons come back then and not before.
    expect(canCare(session.pet, T0 + 60_250 + 2999)).toBe(false);
    expect(canCare(session.pet, T0 + 60_250 + 3000)).toBe(true);
  });
});
