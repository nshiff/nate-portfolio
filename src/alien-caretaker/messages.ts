// Flavor text for the message strip, carried over from the original. {name} is the pet's name.

import type { Mood } from './game';

export type MessageKind = Mood | 'fed' | 'played' | 'woke';

export const MESSAGES: Record<MessageKind, readonly string[]> = {
  happy: [
    '{name} is feeling great today!',
    '{name} does a little spin of joy.',
    '{name} blinks slowly. Content.',
    '{name} hums in a frequency you can almost hear.',
  ],
  hungry: [
    "{name}'s stomach makes a strange sound.",
    '{name} stares at you meaningfully.',
    '{name} is getting peckish.',
    "Feed me, says {name}'s expression.",
  ],
  sad: [
    '{name} seems a little lonely.',
    '{name} droops slightly.',
    '{name} wants to play.',
    '{name} sighs in three dimensions.',
  ],
  critical: [
    '{name} is not doing well...',
    '{name} flickers faintly.',
    'Please... {name} needs you.',
  ],
  sleeping: [
    '{name} is recharging.',
    '{name} dreams of distant nebulae.',
    'Soft snoring from {name}.',
    '{name} sleeps deeply.',
  ],
  fed: [
    '{name} munches happily.',
    'Delicious, {name} implies.',
    "{name}'s glow brightens a bit.",
  ],
  played: [
    '{name} bounces with delight!',
    'That was fun, {name} signals.',
    '{name} is energized!',
  ],
  woke: [
    '{name} stirs and blinks awake.',
    '{name} is refreshed.',
    'Good morning, {name}!',
  ],
};

/** One line of the given kind, chosen by `roll` in [0, 1). */
export function message(kind: MessageKind, name: string, roll: number): string {
  const pool = MESSAGES[kind];
  return pool[Math.min(Math.floor(roll * pool.length), pool.length - 1)].replace(/\{name\}/g, name);
}
