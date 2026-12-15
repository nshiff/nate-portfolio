// What the device shows while playing. A pure reducer: each event brings the time and a random roll.

import { FOODS, TICK_MS, act, advance, mood, reaction } from './game';
import type { Action, Pet } from './game';
import { message } from './messages';
import type { MessageKind } from './messages';
import { generateTraits } from './traits';

/** A milestone message marks each time bond crosses a multiple of this. */
export const BOND_STEP = 25;

export type Session = {
  pet: Pet;
  message: string;
  /** Counts messages, so each new one can fade in. */
  messageId: number;
  /** Start of the current tick: the last Feed, Play or rotation. The bar fills from here as the cooldown runs out. */
  tickAt: number;
  now: number;
  /** The pet's last reaction to care, and a count so the same one can replay. */
  motion: { kind: 'bounce' | 'shake' | null; count: number };
  /** Counts accepted actions, so the page can save after each. */
  acts: number;
};

export type Event =
  | { type: 'tick'; now: number; roll: number }
  | { type: 'act'; action: Action; now: number; roll: number };

function say(pet: Pet, kind: MessageKind, roll: number, food?: string) {
  return message(kind, generateTraits(pet.seed).name, roll, food);
}

const bonded = (before: Pet, after: Pet) => Math.floor(after.bond / BOND_STEP) > Math.floor(before.bond / BOND_STEP);

/** Picks up mid-tick if the pet was cared for within the last tick. */
export function startSession(pet: Pet, now: number, roll: number): Session {
  const tickAt = now - pet.lastCareAt < TICK_MS ? pet.lastCareAt : now;
  return { pet, message: say(pet, mood(pet), roll), messageId: 0, tickAt, now, motion: { kind: null, count: 0 }, acts: 0 };
}

/** Only care and rotation start a new tick; other news leaves the bar alone. */
function reply(s: Session, pet: Pet, now: number, text: string, newTick = false): Session {
  return { ...s, pet, now, message: text, messageId: s.messageId + 1, tickAt: newTick ? now : s.tickAt };
}

export function update(s: Session, e: Event): Session {
  switch (e.type) {
    case 'tick': {
      // While paused, the tick stands still, as the care cooldown does.
      if (s.pet.paused) return { ...s, pet: advance(s.pet, e.now), now: e.now, tickAt: s.tickAt + (e.now - s.now) };
      const pet = advance(s.pet, e.now);
      if (s.pet.sleeping !== pet.sleeping) return reply(s, pet, e.now, say(pet, pet.sleeping ? 'dozed' : 'woke', e.roll));
      if (bonded(s.pet, pet)) return reply(s, pet, e.now, say(pet, 'bonded', e.roll));
      if (e.now - s.tickAt >= TICK_MS) return reply(s, pet, e.now, say(pet, mood(pet), e.roll), true);
      return { ...s, pet, now: e.now };
    }
    case 'act': {
      const { action } = e;
      const pet = act(s.pet, action, e.now);
      if (pet === s.pet) return s;
      const acted = { ...s, acts: s.acts + 1 };
      if (action.type === 'pause') {
        // Unpausing carries the tick on from where it stopped.
        return { ...acted, pet, now: e.now, tickAt: s.pet.paused ? s.tickAt + (e.now - s.now) : s.tickAt };
      }
      if (action.type === 'sleep') return reply(acted, pet, e.now, say(pet, pet.sleeping ? 'sleeping' : 'woke', e.roll));

      const taste = action.type === 'feed' ? reaction(pet.seed, action.food) : null;
      const motion = { kind: taste === 'hates' ? 'shake' : 'bounce', count: s.motion.count + 1 } as const;
      const food = action.type === 'feed' ? FOODS.find((f) => f.id === action.food)!.label : undefined;
      // A strong reaction to food says more than a milestone.
      const kind: MessageKind = taste === 'loves' ? 'loved'
        : taste === 'hates' ? 'hated'
          : bonded(s.pet, pet) ? 'bonded'
            : taste === 'neutral' ? 'fed'
              : 'played';
      return { ...reply(acted, pet, e.now, say(pet, kind, e.roll, food), true), motion };
    }
  }
}
