// What the device shows: the pet, plus the message strip and its timer. A pure reducer;
// the component supplies the time and a random roll with each event.

import { act, advance, mood, newPet } from './game';
import type { Action, Pet } from './game';
import { message } from './messages';
import type { MessageKind } from './messages';
import { generateTraits } from './traits';

/** The message rotates to fit the pet's mood this often, unless something happens first. */
export const MESSAGE_MS = 10_000;

export type Session = {
  pet: Pet;
  message: string;
  /** When the message was last set; the strip's progress bar runs from here to the next rotation. */
  messageAt: number;
  now: number;
  /** Counts Feed and Play, so the pet can replay its bounce for each. */
  bounces: number;
};

export type Event =
  | { type: 'tick'; now: number; roll: number }
  | { type: 'act'; action: Action; now: number; roll: number }
  | { type: 'new'; seed: number; now: number; roll: number };

function say(pet: Pet, kind: MessageKind, roll: number) {
  return message(kind, generateTraits(pet.seed).name, roll);
}

/** A session for `pet`, opening on a line that fits its mood. */
export function startSession(pet: Pet, now: number, roll: number): Session {
  return { pet, message: say(pet, mood(pet), roll), messageAt: now, now, bounces: 0 };
}

export function update(s: Session, e: Event): Session {
  switch (e.type) {
    case 'tick': {
      // While paused, the message timer stands still too.
      if (s.pet.paused) return { ...s, now: e.now, messageAt: s.messageAt + (e.now - s.now) };
      const pet = advance(s.pet, e.now);
      if (s.pet.sleeping && !pet.sleeping) {
        return { ...s, pet, now: e.now, message: say(pet, 'woke', e.roll), messageAt: e.now };
      }
      if (e.now - s.messageAt >= MESSAGE_MS) {
        return { ...s, pet, now: e.now, message: say(pet, mood(pet), e.roll), messageAt: e.now };
      }
      return { ...s, pet, now: e.now };
    }
    case 'act': {
      const pet = act(s.pet, e.action, e.now);
      if (pet === s.pet) return s;
      if (e.action === 'pause') {
        // Unpausing starts the message timer afresh.
        return { ...s, pet, now: e.now, messageAt: pet.paused ? s.messageAt : e.now };
      }
      const kind: MessageKind = e.action === 'feed' ? 'fed'
        : e.action === 'play' ? 'played'
          : pet.sleeping ? 'sleeping' : 'woke';
      const bounces = e.action === 'sleep' ? s.bounces : s.bounces + 1;
      return { pet, now: e.now, message: say(pet, kind, e.roll), messageAt: e.now, bounces };
    }
    case 'new':
      return { ...startSession(newPet(e.seed, e.now), e.now, e.roll), bounces: s.bounces };
  }
}
