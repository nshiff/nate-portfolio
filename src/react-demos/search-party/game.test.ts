import { describe, expect, it } from 'vitest';
import { FORTUNES } from './commands';
import { INTRO, START, newGame, respond } from './game';
import type { GameState } from './game';
import { ITEMS } from './items';
import { PORTAL_EXITS, ROOMS } from './rooms';
import type { Room } from './rooms';

// START with nothing scattered, so exact room text doesn't depend on where this seed drops the coin.
const PLAIN: GameState = { ...START, scattered: {} };

/** Run a sequence of inputs from PLAIN (or a given state), returning the final state and the last output. */
function play(...inputs: string[]) {
  return playFrom(PLAIN, ...inputs);
}

function playFrom(start: GameState, ...inputs: string[]) {
  let state = start;
  let output: string | undefined;
  for (const input of inputs) {
    const result = respond(state, input);
    if (result) {
      state = result.state;
      output = result.output;
    }
  }
  return { state, output };
}

const rooms: [string, Room][] = Object.entries(ROOMS);

describe('the map', () => {
  it('keeps every Adjacent line short enough for a phone', () => {
    for (const [id, room] of rooms) {
      expect(room.adjacent.length + (room.portal ? PORTAL_EXITS : 0), id).toBeLessThanOrEqual(6);
    }
  });

  it('names every room and item with a single uppercase token', () => {
    for (const id of [...Object.keys(ROOMS), ...Object.keys(ITEMS)]) {
      expect(id).toMatch(/^[A-Z]+$/);
    }
  });

  it('links only to rooms that exist, never to itself, and on both sides', () => {
    for (const [id, room] of rooms) {
      for (const next of room.adjacent) {
        expect(next, `${id} -> ${next}`).not.toBe(id);
        expect(Object.keys(ROOMS), `${id} -> ${next}`).toContain(next);
        // A portal's side of the link is its pool, drawn from on each visit.
        const back = (ROOMS as Record<string, Room>)[next];
        expect([...back.adjacent, ...(back.portal ?? [])], `${next} -> ${id}`).toContain(id);
      }
    }
  });

  it('gives the BEDROOM exactly one neighbour', () => {
    expect(ROOMS.BEDROOM.adjacent).toHaveLength(1);
  });

  it('can reach every room from the start', () => {
    const seen = new Set<string>([START.room]);
    const queue: string[] = [START.room];
    while (queue.length) {
      const room: Room = (ROOMS as Record<string, Room>)[queue.shift()!];
      for (const next of [...room.adjacent, ...(room.portal ?? [])]) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(ROOMS).sort());
  });

  it('gives each room at most one item, and puts no item in two rooms', () => {
    const placed = rooms.map(([, room]) => room.item).filter(Boolean);
    expect(new Set(placed).size).toBe(placed.length);
  });

  it('links portal exits to real rooms, each with a fixed way back', () => {
    for (const [id, room] of rooms) {
      for (const next of room.portal ?? []) {
        expect(Object.keys(ROOMS), `${id} => ${next}`).toContain(next);
        expect((ROOMS as Record<string, Room>)[next].adjacent, `${next} -> ${id}`).toContain(id);
        expect(room.adjacent, `${id} => ${next}`).not.toContain(next);
      }
      expect((room.portal ?? []).length, id).toBeGreaterThanOrEqual(room.portal ? PORTAL_EXITS : 0);
    }
  });
});

describe('newGame', () => {
  const seeds = Array.from({ length: 50 }, (_, i) => i * 7919);

  it('places every item exactly once, whatever the seed', () => {
    for (const seed of seeds) {
      const { scattered } = newGame(seed);
      const placed = [...rooms.map(([, room]) => room.item), ...Object.values(scattered)].filter(Boolean).sort();
      expect(placed, `seed ${seed}`).toEqual(Object.keys(ITEMS).sort());
    }
  });

  it('never drops an item in the BEDROOM or a room that has its own', () => {
    for (const seed of seeds) {
      for (const id of Object.keys(newGame(seed).scattered)) {
        expect(id).not.toBe('BEDROOM');
        expect((ROOMS as Record<string, Room>)[id].item, id).toBeUndefined();
      }
    }
  });

  it('drops items in different rooms across seeds', () => {
    const spots = new Set(seeds.map((seed) => Object.keys(newGame(seed).scattered).join()));
    expect(spots.size).toBeGreaterThan(1);
  });

  it('picks up a scattered item on entering its room', () => {
    const state: GameState = { ...PLAIN, scattered: { LIVINGROOM: 'SHINYCOIN' } };
    const { state: after, output } = playFrom(state, 'walk LIVINGROOM');
    expect(output).toContain('You find a SHINYCOIN. Your lucky day!');
    expect(after.found).toEqual(['SHINYCOIN']);
  });
});

describe('INTRO', () => {
  it('welcomes the player, then describes the BEDROOM and its neighbour', () => {
    expect(INTRO).toBe(
      'Welcome! Run HELP to list available commands.\n\n' +
      'You find yourself in a tidy BEDROOM.\n\n' +
      'Adjacent:\nLIVINGROOM',
    );
  });
});

describe('respond', () => {
  it('lists the available commands for HELP, A-Z', () => {
    expect(play('HELP').output).toBe('ABOUT\tALIAS\tDEMO\tHELP\tITEMS\tWALK');
  });

  it('matches command names case-insensitively and ignores surrounding space', () => {
    expect(play('help').output).toBe('ABOUT\tALIAS\tDEMO\tHELP\tITEMS\tWALK');
    expect(play('  Help  ').output).toBe('ABOUT\tALIAS\tDEMO\tHELP\tITEMS\tWALK');
  });
  it('reports an unknown command in caps, with the HELP tip', () => {
    expect(play('teleport forest').output).toBe(
      'Unknown command: TELEPORT FOREST.\nRun HELP to list available commands.',
    );
  });

  it('returns null for blank input', () => {
    expect(respond(START, '')).toBeNull();
    expect(respond(START, '   ')).toBeNull();
  });

  it('never mutates the state it is given', () => {
    const before = structuredClone(START);
    respond(START, 'walk LIVINGROOM');
    expect(START).toEqual(before);
  });
});

describe('WALK', () => {
  it('asks for a room name when given none', () => {
    expect(play('walk').output).toBe('Try: WALK ROOMNAME');
  });

  it('moves to an adjacent room and describes it, neighbours A-Z', () => {
    const { state, output } = play('walk LIVINGROOM');
    expect(state.room).toBe('LIVINGROOM');
    expect(output).toBe(
      'A geometric rug adorns the LIVINGROOM.\n\n' +
      'Adjacent:\nBEDROOM, HALLWAY',
    );
  });

  it('matches the room name case-insensitively', () => {
    expect(play('walk livingroom').state.room).toBe('LIVINGROOM');
  });

  it('walks back the way it came', () => {
    expect(play('walk LIVINGROOM', 'walk BEDROOM').state.room).toBe('BEDROOM');
  });

  it('walks more than one step', () => {
    expect(play('walk LIVINGROOM', 'walk HALLWAY').state.room).toBe('HALLWAY');
  });

  it('refuses a room that is not adjacent, and stays put', () => {
    const { state, output } = play('walk HALLWAY');
    expect(output).toBe('Cannot walk to HALLWAY from here.');
    expect(state.room).toBe('BEDROOM');
  });

  it('refuses a room that does not exist', () => {
    expect(play('walk KITCHEN').output).toBe('Cannot walk to KITCHEN from here.');
  });

  it('refuses the room you are already in', () => {
    expect(play('walk BEDROOM').output).toBe('Cannot walk to BEDROOM from here.');
  });
});

describe('the WEIRDPORTAL', () => {
  const toPortal = ['walk LIVINGROOM', 'walk HALLWAY', 'walk HANGAR', 'walk WEIRDPORTAL'];
  const pool = ROOMS.WEIRDPORTAL.portal;

  it('always leads back to the HANGAR, plus two exits drawn from its pool', () => {
    for (let seed = 0; seed < 50; seed++) {
      const { state, output } = playFrom({ ...PLAIN, seed }, ...toPortal);
      expect(state.portal).toHaveLength(PORTAL_EXITS);
      expect(new Set(state.portal).size).toBe(PORTAL_EXITS);
      for (const exit of state.portal) {
        expect(pool).toContain(exit);
      }
      expect(output).toBe(
        'You just walked into a WEIRDPORTAL. Better not dilly dally, I suppose.\n\n' +
        `Adjacent:\n${['HANGAR', ...state.portal].sort().join(', ')}`,
      );
    }
  });

  it('draws new exits on each visit', () => {
    const draws = new Set<string>();
    let state = playFrom(PLAIN, ...toPortal).state;
    for (let i = 0; i < 20; i++) {
      draws.add([...state.portal].sort().join());
      state = playFrom(state, 'walk HANGAR', 'walk WEIRDPORTAL').state;
    }
    expect(draws.size).toBeGreaterThan(1);
  });

  it('walks through a drawn exit, and back again', () => {
    for (const exit of pool) {
      const at: GameState = { ...playFrom(PLAIN, ...toPortal).state, portal: [exit as never] };
      const { state, output } = playFrom(at, `walk ${exit}`);
      expect(state.room).toBe(exit);
      expect(state.portal).toEqual([]);
      expect(output).toContain('WEIRDPORTAL');
      expect(playFrom(state, 'walk WEIRDPORTAL').state.room).toBe('WEIRDPORTAL');
    }
  });

  it('refuses a pool room that was not drawn', () => {
    const at = playFrom(PLAIN, ...toPortal).state;
    const undrawn = pool.find((id) => !at.portal.includes(id as never))!;
    expect(playFrom(at, `walk ${undrawn}`).output).toBe(`Cannot walk to ${undrawn} from here.`);
  });

  it('is the only way from the HANGAR to the far side', () => {
    expect(play('walk LIVINGROOM', 'walk HALLWAY', 'walk HANGAR').output).toBe(
      'A busy HANGAR with several shuttles and ... something else.\n\n' +
      'Adjacent:\nHALLWAY, WEIRDPORTAL',
    );
  });
});

describe('ALIAS', () => {
  it('prints usage and the current aliases, A-Z, when run bare', () => {
    expect(play('alias').output).toBe('Usage: ALIAS short longversion\nW WALK');
    expect(play('alias L ITEMS', 'alias').output).toBe(
      'Usage: ALIAS short longversion\nL ITEMS\nW WALK',
    );
  });

  it('starts with W for WALK', () => {
    expect(play('w livingroom').state.room).toBe('LIVINGROOM');
    expect(play('W LIVINGROOM', 'W HALLWAY').state.room).toBe('HALLWAY');
  });

  it('adds an alias, case-insensitively, that runs its command', () => {
    const { state, output } = play('alias i items');
    expect(output).toBe('I now runs ITEMS.');
    expect(playFrom(state, 'I').output).toBe('No items found.');
  });

  it('can point an existing alias somewhere else', () => {
    const { state } = play('alias W ITEMS');
    expect(playFrom(state, 'w').output).toBe('No items found.');
  });

  it('refuses to shadow a command or alias an unknown one', () => {
    expect(play('alias HELP WALK').output).toBe('HELP is already a command.');
    expect(play('alias T TELEPORT').output).toBe('Unknown command: TELEPORT.');
    expect(play('alias T TELEPORT').state.aliases).toEqual({ W: 'WALK' });
  });

  it('prints usage for the wrong number of words', () => {
    expect(play('alias W').output).toBe('Usage: ALIAS short longversion\nW WALK');
    expect(play('alias A B C').output).toBe('Usage: ALIAS short longversion\nW WALK');
  });

  it('reports an unaliased short name as unknown', () => {
    expect(play('x').output).toBe('Unknown command: X.\nRun HELP to list available commands.');
  });
});

describe('DEMO', () => {
  it('asks for the glitch again, each time', () => {
    expect(START.glitches).toBe(0);
    const { state } = play('demo');
    expect(state.glitches).toBe(1);
    expect(playFrom(state, 'DEMO').state.glitches).toBe(2);
  });

  it('prints a fortune from the list, varying from run to run', () => {
    const seen = new Set<string>();
    let state = PLAIN;
    for (let i = 0; i < 30; i++) {
      const result = playFrom(state, 'demo');
      expect(FORTUNES).toContain(result.output);
      seen.add(result.output!);
      state = result.state;
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('picking up items', () => {
  it('starts empty', () => {
    expect(START.found).toEqual([]);
    expect(play('items').output).toBe('No items found.');
  });

  it('picks up a room\'s item on the first visit, between description and neighbours', () => {
    const { state, output } = play('walk LIVINGROOM', 'walk HALLWAY', 'walk GALLEY');
    expect(output).toBe(
      'A compact GALLEY. Something smells delicious.\n\n' +
      'You find a worn index card containing a SECRETRECIPE.\n\n' +
      'Adjacent:\nHALLWAY',
    );
    expect(state.found).toEqual(['SECRETRECIPE']);
  });

  it('finds nothing new on a return visit', () => {
    const { state, output } = play(
      'walk LIVINGROOM', 'walk HALLWAY', 'walk GALLEY', 'walk HALLWAY', 'walk GALLEY',
    );
    expect(output).not.toContain('You find');
    expect(state.found).toEqual(['SECRETRECIPE']);
  });

  it('says nothing about items in a room without one', () => {
    const { state, output } = play('walk LIVINGROOM', 'walk HALLWAY');
    expect(output).not.toContain('You find');
    expect(state.found).toEqual([]);
  });

  it('lists found items', () => {
    expect(play('walk LIVINGROOM', 'walk HALLWAY', 'walk GALLEY', 'items').output).toBe('SECRETRECIPE');
  });
});
