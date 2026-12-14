import { ITEMS } from './items';
import { pick } from './random';
import type { ItemId } from './items';
import type { GameState } from './game';
import type { ZoneId } from './zones';

export type Room = {
  description: string;
  // Sets the terminal's colours while the player is here.
  zone: ZoneId;
  // Neighbouring room ids. Symmetric: list the link on both sides.
  adjacent: string[];
  // Picked up automatically the first time the player enters.
  item?: ItemId;
  // Each visit, PORTAL_EXITS of these are drawn at random and added to the exits.
  // The way back is fixed: each of these rooms lists the portal in its adjacent.
  portal?: string[];
};

export const PORTAL_EXITS = 2;

// The key is the room's display name: uppercase, single token.
export const ROOMS = {
  BEDROOM: {
    description: 'You find yourself in a tidy BEDROOM.',
    zone: 'QUARTERS',
    adjacent: ['LIVINGROOM'],
  },
  LIVINGROOM: {
    description: 'A geometric rug adorns the LIVINGROOM.',
    zone: 'QUARTERS',
    adjacent: ['BEDROOM', 'HALLWAY'],
  },

  // --- The homebase ---
  HALLWAY: {
    description: 'A HALLWAY lit by fluorescent lights.',
    zone: 'HOMEBASE',
    adjacent: ['LIVINGROOM', 'GALLEY', 'HANGAR'],
  },
  GALLEY: {
    description: 'A compact GALLEY. Something smells delicious.',
    zone: 'HOMEBASE',
    adjacent: ['HALLWAY'],
    item: 'SECRETRECIPE',
  },
  HANGAR: {
    description: 'A busy HANGAR with several shuttles and ... something else.',
    zone: 'HOMEBASE',
    adjacent: ['HALLWAY', 'WEIRDPORTAL'],
  },
  WEIRDPORTAL: {
    description: 'You just walked into a WEIRDPORTAL. Better not dilly dally, I suppose.',
    zone: 'WEIRDPORTAL',
    adjacent: ['HANGAR'],
    portal: ['SPACEDECK', 'MARSBASE', 'DOCKINGRING', 'LANDER', 'SHORELINE'],
  },

  // --- Europa ---
  SPACEDECK: {
    description: 'A chilly SPACEDECK. Jupiter fills half the sky.',
    zone: 'EUROPA',
    adjacent: ['WEIRDPORTAL', 'ICETUNNEL'],
  },
  ICETUNNEL: {
    description: 'A narrow ICETUNNEL. The walls glow a faint blue.',
    zone: 'EUROPA',
    adjacent: ['SPACEDECK', 'DRILLSITE'],
  },
  DRILLSITE: {
    description: 'A noisy DRILLSITE. The ocean lies somewhere below.',
    zone: 'EUROPA',
    adjacent: ['ICETUNNEL', 'DOCKINGRING'],
    item: 'PLASMATORCH',
  },

  // --- Mars ---
  MARSBASE: {
    description: 'A dusty MARSBASE. Red sand piles against every window.',
    zone: 'MARS',
    adjacent: ['WEIRDPORTAL', 'GREENHOUSE', 'ROVERBAY'],
  },
  GREENHOUSE: {
    description: 'A warm GREENHOUSE. Potato plants fill every bench.',
    zone: 'MARS',
    adjacent: ['MARSBASE'],
    item: 'BAKEDPOTATO',
  },
  ROVERBAY: {
    description: 'A cluttered ROVERBAY. One rover is missing a wheel.',
    zone: 'MARS',
    adjacent: ['MARSBASE', 'DOCKINGRING'],
  },

  // --- The station ---
  DOCKINGRING: {
    description: 'A humming DOCKINGRING. Airlocks line both walls.',
    zone: 'STATION',
    adjacent: ['WEIRDPORTAL', 'DRILLSITE', 'ROVERBAY', 'FOODCOURT'],
  },
  FOODCOURT: {
    description: 'A bright FOODCOURT. Every stall is open and none are staffed.',
    zone: 'STATION',
    adjacent: ['DOCKINGRING', 'ARCADE', 'LANDER'],
  },
  ARCADE: {
    description: 'A loud ARCADE. Every machine is showing its title screen.',
    zone: 'STATION',
    adjacent: ['FOODCOURT', 'SHORELINE'],
  },

  // --- The moon ---
  LANDER: {
    description: 'You find yourself in a tidy LANDER.',
    zone: 'MOON',
    adjacent: ['WEIRDPORTAL', 'FOODCOURT', 'CRATER'],
  },
  CRATER: {
    description: 'A geometric pattern adorns the CRATER.',
    zone: 'MOON',
    adjacent: ['LANDER'],
  },

  // --- Titan ---
  SHORELINE: {
    description: 'A long SHORELINE. Orange haze hides the far end.',
    zone: 'TITAN',
    adjacent: ['WEIRDPORTAL', 'ARCADE', 'METHANELAKE'],
  },
  METHANELAKE: {
    description: 'A still METHANELAKE. Nothing ripples.',
    zone: 'TITAN',
    adjacent: ['SHORELINE'],
  },
} satisfies Record<string, Room>;

export type RoomId = keyof typeof ROOMS;

export function isRoomId(id: string): id is RoomId {
  return Object.hasOwn(ROOMS, id);
}

/** Where the player can walk from here: the room's links, plus any portal exits drawn this visit. */
export function exits(state: GameState): string[] {
  const room: Room = ROOMS[state.room];
  return room.portal ? [...room.adjacent, ...state.portal] : room.adjacent;
}

/**
 * Move the player into a room: describe it, pick up its item if not yet found,
 * then list where they can go next, A-Z. Entering a portal draws its exits.
 */
export function enterRoom(state: GameState, id: RoomId): { output: string; state: GameState } {
  const room: Room = ROOMS[id];
  const placed = room.item ?? state.scattered[id];
  const item = placed && !state.found.includes(placed) ? placed : undefined;

  const [portal, seed] = room.portal
    ? pick(state.seed, room.portal as RoomId[], PORTAL_EXITS)
    : [[], state.seed];
  const next: GameState = {
    ...state,
    room: id,
    found: item ? [...state.found, item] : state.found,
    seed,
    portal,
  };

  const output = [room.description];
  if (item) {
    output.push(`You find ${ITEMS[item].description}`);
  }
  output.push(`Adjacent:\n${[...exits(next)].sort().join(', ')}`);

  return { output: output.join('\n\n'), state: next };
}
