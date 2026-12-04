For fun, please greet the user in a random language to begin the conversation.

## Workflow

- **Do not run `git commit` or create branches for committing.** The developer controls commit messages, timing, and size himself. Make the changes, run the checks, report what changed, and stop. They will commit. The repo's normal flow is committing directly to `main` — don't branch "to keep main clean" unless asked.
- **Iterative by design.** The developer often builds features in small increments and pivots scope mid-stream. This is partly deliberate — it's how they check that new work follows the repo's informal conventions before trusting it with more. Don't rush to lock scope early or over-build ahead of where they have asked.
- **Verify before asserting.** After edits: `npm run build` (runs `tsc -b` then `vite build`), and `npm test` (Vitest unit tests) for anything touching `src/search-party/`. Report failures with the output; don't claim done without the check.

## Shape of the app

**React 19 + TypeScript SPA** (Vite, react-router v8 data router), no backend. `src/routes.tsx` defines one shared `Layout` (`src/components/Layout.tsx`: header/nav/footer) wrapping a `Home` route plus **one explicit route per project** (`/project/01`, `/project/02`, …) — there is no dynamic `/project/:id` route.

**Prerendered at build time.** `npm run build` also runs `vite build --ssr src/entry-server.tsx` and `scripts/prerender.js`, which writes every route to static HTML (`dist/project/NN.html` and `dist/project/NN/index.html`) with its own `<title>`, description, and Open Graph tags from `src/data/meta.ts`; `src/main.tsx` hydrates it. So page components must render the same at build time as on first browser render: no `window` / `navigator` / `localStorage` reads during render (read them in an effect, or gate like `Project10.tsx` does).

**Adding a project touches three places:**
1. `src/data/projects.ts` — append a `Project` object (`id`, `title`, `description`, `emoji`, `background` gradient, `category`). IDs are zero-padded two-digit strings and are **not contiguous** (grouped by category in the array; some numbers absent on purpose — e.g. `03` and `05` were removed along with the Tailwind dependency, `17` was removed over an unfixable Vite dev-server warning). `src/data/projects.test.ts` fails if a project and its route don't match.
2. `src/pages/ProjectNN.tsx` — a new page component that renders `<ProjectPage>` (`src/components/ProjectPage.tsx`) with `title`, `tags`, `source`, an `iframe` (or an inline `demo`), and the write-up as `<p>` children. Size the frame with `frame={{ height, minHeight }}`; reach for a `viz-container-NN` class only when the height must change per breakpoint.
3. `src/routes.tsx` — a new route entry **and** the matching top-of-file `import`.

## Conventions

- **Styling is vanilla CSS.** Inline `style={{}}` objects using CSS custom properties: `var(--text-secondary)`, `var(--accent-color)`, `var(--border-color)`, etc. Don't reach for Tailwind classes on new work.
- **Most demos are sandboxed iframes.** The page component renders `<iframe src="/demo/whatever.html">` pointing at a fully self-contained static HTML file in `public/demo/` — its own `<script>` tags, no build step, no access to the app's React tree. This is the default pattern; prefer it.
- **Inline React demos are the exception, not a pattern to extend.** `NavigatorDashboard` is a `.jsx` file in `src/components/` with a hand-written sibling `.d.ts`, imported into the page tree. It exists because it was dropped in from an AI-generated canvas with minimal porting (it carries its own `<style>` block).
- **Provenance is part of the product.** The README and several project pages credit AI tools (Gemini Canvas, Claude) as co-authors of individual demos, with source links back to `public/demo/*.html` on GitHub. This portfolio partly showcases AI-assisted build velocity — weigh that when deciding how much to polish vs. preserve a piece's "as generated" character.

## Project 20 — Search Party (`public/demo/zork-roguelike/`)

It's a **small text-adventure world**: two files, `index.html` (dark terminal UI) and `game.js` (the whole game — a short IIFE). Currently deliberately minimal: around six rooms (`BEDROOM ↔ LIVINGROOM ↔ FRONTLAWN`, then `FRONTLAWN` forks to dead-end leaves `DOWNTOWN` / `CITYPARK` / `FOREST`) and seven commands (`ABOUT`, `COLOR`, `HELP`, `ITEMS`, `MAP`, `SEEK`, `WALK`). It has been torn down and rebuilt more than once — **treat the code as current truth.**

- **Command model:** one `COMMANDS` object, `{ NAME: { run: (arg) => "output string" } }`. Keys are uppercase; input is matched case-insensitively and echoed back in caps. Adding a command is a one-entry change. There is **no descriptive help text** — `HELP` lists `Object.keys(COMMANDS)`, so the command's key *is* its help. Don't restore verbose help without asking.
- **Rooms:** `ROOMS` keyed by id, and **the key IS the display name** — uppercase, single-token, no `name` field. Per-room: `description` (shown on entry, two short sentences, spells the room name in caps as flavour), `adjacent` (neighbour ids, symmetric — list both sides).
- **Items:** `SEEKITEMS` holds six items keyed like rooms (uppercase single token, a `description` fragment completing "You found …"). Each session places three random items in three random rooms (`SEEK_PLACEMENTS`); `SEEK` finds one once per room, `ITEMS` lists what's been found. Nothing persists across reloads.
- **Tone:** light and plain. Short establishing line + one plain observational sentence per room. No sci-fi plot, no winking.
- **Terseness / mobile:** The developer — "be very conservative with printing text to the screen; most users are on mobile." Short, mobile-first, no paragraph where a line does.
- **After any `ROOMS` edit:** `node -c game.js`, and check `adjacent` targets exist and are symmetric.
- Product copy in `src/pages/Project20.tsx` / `src/data/projects.ts` ("A Zork-like text adventure") is accurate — leave it.

## Project 21 — Search Party 2.0 (`src/search-party/`)

Project 21 a/k/a Search Party 2.0 is an experiment with building a portfolio piece with Claude Code directly. React was selected as the technology of choice, as a deliberate exception to the iframe-demo default.

- **Layout:** `rooms.ts` / `items.ts` / `zones.ts` are data; `commands.ts` is the `COMMANDS` registry; `game.ts` has `respond(state, input)`, a pure function returning `{ output, state }` that never mutates. `SearchParty2.tsx` holds the game state; `Terminal.tsx` is a generic themed terminal with no game knowledge — keep it that way.
- **World:** a space setting, being rebuilt a few rooms at a time from the BEDROOM outward — **treat `rooms.ts` / `items.ts` as current truth**, and add only the rooms and items asked for. Items are picked up automatically on first entering a room (no `SEEK`). Keys are display names and tone / terseness rules match Project 20.
- **Zones:** every room has a `zone`; each zone is two colours `{ fg, bg }` and the terminal fades between them. A zone that has rooms must be one connected region; every zone must pass 7:1 contrast (4.5:1 for the dimmed echo) — `zones.test.ts` enforces both. `zones.ts` may define zones no room uses yet — they are kept on purpose for later areas.
- **Tests check the map's shape, not its size:** `game.test.ts` checks symmetric links, reachability, one room per item, and that each `Adjacent` line fits a phone. The game is data-driven — adding rooms or items is a data-only change; don't add count assertions.
