import { enterRoom, exits, isRoomId } from './rooms';
import type { GameState } from './game';
import { pick } from './random';

export type Command = {
  // Returns the text to print, plus the new state if the command changed it.
  run: (state: GameState, arg: string) => { output: string; state?: GameState };
};

// Short names a new game starts with: alias -> command.
export const DEFAULT_ALIASES: Record<string, string> = {
  W: 'WALK',
};

// DEMO prints one of these at random.
export const FORTUNES = [
  'A long trip is in your future.',
  'You will find what you are looking for.',
  'Someone is thinking of you.',
  'Good news is on its way.',
  'Today is a good day to explore.',
  'A small step leads somewhere new.',
  'Your lucky number is 7.',
  'Patience will pay off.',
  'A friend will ask for your help.',
  'Look closer. You missed something.',
];

// The key is the command's name as typed, and doubles as its HELP entry.
export const COMMANDS: Record<string, Command> = {
  ALIAS: {
    run: (state, arg) => {
      const [short, long, ...extra] = arg.trim().toUpperCase().split(/\s+/).filter(Boolean);
      if (!short || !long || extra.length) {
        const list = Object.entries(state.aliases).sort().map(([alias, command]) => `${alias} ${command}`);
        return { output: ['Usage: ALIAS short longversion', ...list].join('\n') };
      }
      if (Object.hasOwn(COMMANDS, short)) {
        return { output: `${short} is already a command.` };
      }
      if (!Object.hasOwn(COMMANDS, long)) {
        return { output: `Unknown command: ${long}.` };
      }
      return {
        output: `${short} now runs ${long}.`,
        state: { ...state, aliases: { ...state.aliases, [short]: long } },
      };
    },
  },
  ABOUT: {
    run: () => ({
      output:
        'Search Party 2.0\n' +
        'A Zork-like game in React and TypeScript.',
    }),
  },
  DEMO: {
    run: (state) => {
      const [[fortune], seed] = pick(state.seed, FORTUNES, 1);
      return { output: fortune ?? '', state: { ...state, seed, glitches: state.glitches + 1 } };
    },
  },
  HELP: {
    run: () => ({ output: Object.keys(COMMANDS).sort().join('\t') }),
  },
  WALK: {
    run: (state, arg) => {
      const target = arg.trim().toUpperCase();
      if (!target) {
        return { output: 'Try: WALK ROOMNAME' };
      }
      if (!isRoomId(target) || !exits(state).includes(target)) {
        return { output: `Cannot walk to ${target} from here.` };
      }
      return enterRoom(state, target);
    },
  },
  ITEMS: {
    run: (state) => ({
      output: state.found.length ? [...state.found].sort().join('\n') : 'No items found.',
    }),
  },
};
