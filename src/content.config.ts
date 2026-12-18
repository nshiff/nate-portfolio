import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TECH, TOPICS } from './tags';

// One Markdown file per project: its home page card, its page, and its write-up.
// The file name is the project id, and so the URL: turing-machine.md is /project/turing-machine/.
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/projects' }),
  schema: z
    .object({
      title: z.string(),
      /** The page's own heading, when it differs from the card's title */
      heading: z.string().optional(),
      description: z.string(),
      /** Position on the home page, lowest first. Spaced by tens to leave room between. */
      order: z.number(),
      /** Marks the home page card with a star */
      featured: z.boolean().optional(),

      emoji: z.string(),
      emojiSize: z.string().optional(),
      emojiStyle: z.record(z.string(), z.string()).optional(),
      background: z.string(),

      topics: z.array(z.enum(TOPICS)).nonempty(),
      tech: z.array(z.enum(TECH)).nonempty(),
      /** Repo path of the demo's source, e.g. 'public/demo/fortune.html' or 'src/react-demos/search-party' */
      source: z.string().optional(),

      /** A self-contained page in public/demo/, the usual case */
      iframe: z.object({ src: z.string(), title: z.string(), background: z.string().optional() }).optional(),
      /** A React component, by its name in components/Demo.astro */
      demo: z
        .enum(['alien-caretaker-2', 'navigator-dashboard', 'search-party-2'])
        .optional(),

      /** Overrides for the box around the demo; an iframe's defaults to 60vh, at least 400px */
      frame: z
        .object({
          height: z.string(),
          minHeight: z.string(),
          background: z.string(),
        })
        .partial()
        .optional(),
      /** A class in src/index.css for heights that change per breakpoint */
      frameClass: z.string().optional(),
    })
    .refine((p) => Boolean(p.iframe) !== Boolean(p.demo), 'Set either iframe or demo'),
});

export const collections = { projects };
