// Flavor text for the message strip. The first eight kinds are carried over from the
// original. {name} is the pet's name and {food} the food just eaten.

import type { Mood } from './game';

export type MessageKind = Mood | 'fed' | 'loved' | 'hated' | 'played' | 'dozed' | 'woke' | 'bonded';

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
  loved: [
    '{name} lights up. {food} is clearly a favorite!',
    '{name} trills and asks for more {food}.',
    '{name} glows all over. {food}, of course.',
  ],
  hated: [
    '{name} spits out the {food}. Not a fan.',
    '{name} shudders. No more {food}, please.',
    '{name} pushes the {food} away.',
  ],
  played: [
    '{name} bounces with delight!',
    'That was fun, {name} signals.',
    '{name} is energized!',
  ],
  dozed: [
    '{name} yawns, curls up, and drifts off.',
    'With nothing going on, {name} dozes off.',
    '{name} nods off mid-blink.',
  ],
  woke: [
    '{name} stirs and blinks awake.',
    '{name} is refreshed.',
    'Good morning, {name}!',
  ],
  bonded: [
    '{name} leans toward you. You understand each other better now.',
    '{name} hums your name, nearly.',
    'Something clicks between you and {name}.',
  ],
};

/** One line of the given kind, chosen by `roll` in [0, 1). */
export function message(kind: MessageKind, name: string, roll: number, food = ''): string {
  const pool = MESSAGES[kind];
  const line = pool[Math.min(Math.floor(roll * pool.length), pool.length - 1)].replace(/\{name\}/g, name);
  // Lowercase mid-sentence, capitalized at the start.
  return line.replace(/(^|[.!] )?\{food\}/g, (_, start) => start !== undefined ? start + food : food.toLowerCase());
}
