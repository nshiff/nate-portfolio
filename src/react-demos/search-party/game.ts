import { COMMANDS, DEFAULT_ALIASES } from './commands';
import { ITEMS } from './items';
import type { ItemId } from './items';
import { pick } from './random';
import { ROOMS, enterRoom } from './rooms';
import type { Room, RoomId } from './rooms';
import { ZONES } from './zones';

export type GameState = {
  room: RoomId;
  found: ItemId[];
  // Drives every random draw; each draw moves it on, so `respond` stays pure.
  seed: number;
  // The exits drawn on entering a portal room; empty elsewhere.
  portal: RoomId[];
  // Where this game dropped the items that no room holds in its data.
  scattered: Partial<Record<RoomId, ItemId>>;
  // Player-defined short names: alias -> command name, both uppercase.
  aliases: Record<string, string>;
  // Bumped to ask the screen to replay its colour glitch.
  glitches: number;
};

const FIRST_ROOM: RoomId = 'BEDROOM';

const rooms: [RoomId, Room][] = Object.entries(ROOMS) as [RoomId, Room][];

// Items no room holds are dropped somewhere new each game, one to a room, but
// never in the first room (the intro is fixed) or a room with its own item.
const SCATTERED = (Object.keys(ITEMS) as ItemId[]).filter((item) => !rooms.some(([, room]) => room.item === item));
const DROP_ROOMS = rooms.filter(([id, room]) => id !== FIRST_ROOM && !room.item).map(([id]) => id);

/** A new game, its random choices all following from `seed`. Starting counts as entering the first room. */
export function newGame(seed: number): GameState {
  const [drops, next] = pick(seed, DROP_ROOMS, SCATTERED.length);
  const scattered = Object.fromEntries(drops.map((room, i) => [room, SCATTERED[i]]));
  return enterRoom({
    room: FIRST_ROOM, found: [], seed: next, portal: [], scattered, aliases: DEFAULT_ALIASES, glitches: 0,
  }, FIRST_ROOM).state;
}

export const START: GameState = newGame(0);

export const INTRO = `Welcome! Run HELP to list available commands.\n\n${enterRoom(START, FIRST_ROOM).output}`;

/** The terminal colours for the zone the player is in. */
export function currentTheme(state: GameState) {
  return ZONES[ROOMS[state.room].zone];
}

/**
 * Turn one line of player input into the text to print and the state that follows.
 * Returns null for blank input. Never mutates `state`.
 */
export function respond(state: GameState, raw: string): { output: string; state: GameState } | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const [name, ...rest] = trimmed.split(/\s+/);
  const typed = name.toUpperCase();
  const command = COMMANDS[Object.hasOwn(state.aliases, typed) ? state.aliases[typed] : typed];
  if (!command) {
    return {
      output: `Unknown command: ${trimmed.toUpperCase()}.\nRun HELP to list available commands.`,
      state,
    };
  }
  const result = command.run(state, rest.join(' '));
  return { output: result.output, state: result.state ?? state };
}
