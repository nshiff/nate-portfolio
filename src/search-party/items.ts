export type Item = {
  description: string;
};

// The key is the item's display name: uppercase, single token.
export const ITEMS = {
  BAKEDPOTATO: {
    description: 'a BAKEDPOTATO. Just a BAKEDPOTATO.',
  },
  PLASMATORCH: {
    description: 'a standard-issue PLASMATORCH.',
  },
  SECRETRECIPE: {
    description: 'a worn index card containing a SECRETRECIPE.',
  },
  SHINYCOIN: {
    description: 'a SHINYCOIN. Your lucky day!',
  },
} satisfies Record<string, Item>;

export type ItemId = keyof typeof ITEMS;
