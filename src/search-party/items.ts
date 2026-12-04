export type Item = {
  description: string;
};

// The key is the item's display name: uppercase, single token.
export const ITEMS = {
  BAKEDPOTATO: {
    description: 'a cold BAKEDPOTATO, with butter and salt.',
  },
  PRETTYROCK: {
    description: 'a dark and smooth PRETTYROCK',
  },
  SECRETRECIPE: {
    description: 'a worn index card containing a SECRETRECIPE.',
  },
  SHINYCOIN: {
    description: 'a SHINYCOIN. Your lucky day!',
  },
} satisfies Record<string, Item>;

export type ItemId = keyof typeof ITEMS;
