// What the device shows while playing: the pet, plus the message strip and its timer.
// A pure reducer; the component supplies the time and a random roll with each event.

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
  /**
   * When the current tick began: at the last Feed or Play, or the last rotation. The bar
   * runs from here for TICK_MS, so it fills exactly as Feed and Play come back.
   */
  tickAt: number;
  now: number;
  /** The pet's last reaction to care, and a count so the same one can replay. */
  motion: { kind: 'bounce' | 'shake' | null; count: number };
};

export type Event =
  | { type: 'tick'; now: number; roll: number }
  | { type: 'act'; action: Action; now: number; roll: number };

function say(pet: Pet, kind: MessageKind, roll: number, food?: string) {
  return message(kind, generateTraits(pet.seed).name, roll, food);
}

/** Whether bond crossed a milestone between `before` and `after`. */
const bonded = (before: Pet, after: Pet) => Math.floor(after.bond / BOND_STEP) > Math.floor(before.bond / BOND_STEP);

/** A session for `pet`, opening on a line that fits its mood, mid-tick if it was just cared for. */
export function startSession(pet: Pet, now: number, roll: number): Session {
  const tickAt = now - pet.lastCareAt < TICK_MS ? pet.lastCareAt : now;
  return { pet, message: say(pet, mood(pet), roll), messageId: 0, tickAt, now, motion: { kind: null, count: 0 } };
}

/** A new message. Only care and rotation start a new tick; other news leaves the bar alone. */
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
      if (action.type === 'pause') {
        // Unpausing carries the tick on from where it stopped.
        return { ...s, pet, now: e.now, tickAt: s.pet.paused ? s.tickAt + (e.now - s.now) : s.tickAt };
      }
      if (action.type === 'sleep') return reply(s, pet, e.now, say(pet, pet.sleeping ? 'sleeping' : 'woke', e.roll));

      const taste = action.type === 'feed' ? reaction(pet.seed, action.food) : null;
      const motion = { kind: taste === 'hates' ? 'shake' : 'bounce', count: s.motion.count + 1 } as const;
      const food = action.type === 'feed' ? FOODS.find((f) => f.id === action.food)!.label : undefined;
      // A strong reaction to food says more than a milestone.
      const kind: MessageKind = taste === 'loves' ? 'loved'
        : taste === 'hates' ? 'hated'
          : bonded(s.pet, pet) ? 'bonded'
            : taste === 'neutral' ? 'fed'
              : 'played';
      return { ...reply(s, pet, e.now, say(pet, kind, e.roll, food), true), motion };
    }
  }
}
