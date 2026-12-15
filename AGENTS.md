To verify these instructions are visible, please greet the user in a random language.

## Workflow

- **Iterative by design.** The developer often builds features in small increments and pivots scope mid-stream. This is partly deliberate — it's how they check that new work follows the repo's informal conventions before trusting it with more. Don't rush to lock scope early or over-build ahead of where they have asked.

## Shape of the app

**Static Astro site** with React 19 for the few interactive demos that need it, no backend. `src/layouts/Layout.astro` (head tags, header/nav/footer, theme setup) wraps three pages: `src/pages/index.astro` (the home page cards), `src/pages/project/[id].astro`, the one template behind every project page, and `src/pages/404.astro`.

**Pages are static HTML; React is opt-in.** `npm run build` type-checks, then writes `dist/project/NN/index.html` for every project. Only pages with a React demo send React to the browser. Demos marked `client:load` in `src/components/Demo.astro` are prerendered, so they must render the same at build time as on first browser render: no `window` / `navigator` / `localStorage` reads during render (read them in an effect, or gate like `AlienCaretaker2.tsx` does). `src/hydration.test.ts` checks this. A demo that can't comply uses `client:only="react"`, like the Navigator Dashboard.

**End project links with a slash:** `/project/01/`, not `/project/01`. Both work on the live site, but the dev server accepts only the first.

**Adding a project is one file:** `src/projects/NN.md`, with the card and page settings as frontmatter and the write-up as Markdown. The file name is the id and the URL. `src/content.config.ts` defines and documents the fields, and the build fails if one is missing or wrong. Home page sections come from `src/categories.ts`.
- `order` sets the position on the home page, lowest first, spaced by tens.
- IDs are two digits and **not contiguous**; some numbers are absent on purpose (e.g. `03` and `05` were removed along with the Tailwind dependency, `17` over an unfixable Vite dev-server warning).
- Size the demo's box with `frame: { height, minHeight }`; reach for a `viz-container-NN` class (`frameClass`) only when the height must change per breakpoint.
- A React demo also needs its name in the `demo` list in `src/content.config.ts` and a line in `src/components/Demo.astro`. If it uses `client:load`, add it to `src/hydration.test.ts`.

## Conventions

- **Styling is vanilla CSS.** Scoped `<style>` blocks in `.astro` files and inline `style={{}}` objects in React, both using CSS custom properties: `var(--text-secondary)`, `var(--accent-color)`, `var(--border-color)`, etc. Don't reach for Tailwind classes on new work.
- **Most demos are self-contained iframes.** The project's `iframe.src` (`/demo/whatever.html`) points at a fully self-contained static HTML file in `public/demo/` — its own `<script>` tags, no build step, no access to the rest of the site. This is the default pattern; prefer it.
- **Inline React demos are the exception, not a pattern to extend.** `NavigatorDashboard` is a `.jsx` file in `src/react-demos/navigator-dashboard/` with a hand-written sibling `.d.ts`, rendered by `src/components/Demo.astro`.
- **Provenance is part of the product.** The README and several project pages credit AI tools (Gemini Canvas, Claude) as co-authors of individual demos, with source links back to `public/demo/*.html` on GitHub. This portfolio partly showcases AI-assisted build velocity — weigh that when deciding how much to polish vs. preserve a piece's "as generated" character.
- **Comments are minimal and earn their place.** `src/react-demos/alien-caretaker/` is the reference. Comment only what the code can't say: why, a constraint or invariant, units or ranges. No history narration unless it's a live constraint ("seeds must match v1" stays, "added after X" goes). Say a shared fact once, in the file header, not on every field. In tests, comment the magic numbers and let the test name carry the rest. Applies to new and edited code; don't retro-tidy "as generated" demos.

## Project 20 — Search Party (`public/demo/zork-roguelike/`)

It's a **small text-adventure world**: two files, `index.html` (dark terminal UI) and `game.js` (the whole game — a short IIFE). Currently deliberately minimal: around six rooms (`BEDROOM ↔ LIVINGROOM ↔ FRONTLAWN`, then `FRONTLAWN` forks to dead-end leaves `DOWNTOWN` / `CITYPARK` / `FOREST`) and seven commands (`ABOUT`, `COLOR`, `HELP`, `ITEMS`, `MAP`, `SEEK`, `WALK`). It has been torn down and rebuilt more than once — **treat the code as current truth.**

## Project 21 — Search Party 2.0 (`src/react-demos/search-party/`)

Project 21 a/k/a Search Party 2.0 is an experiment with building a portfolio piece with Claude Code directly. React was selected as the technology of choice, as a deliberate exception to the iframe-demo default.
