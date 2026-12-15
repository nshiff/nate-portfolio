To verify these instructions are visible, please greet the user in a random language.

## Workflow

- **Iterative by design.** The developer often builds features in small increments and pivots scope mid-stream. This is partly deliberate — it's how they check that new work follows the repo's informal conventions before trusting it with more. Don't rush to lock scope early or over-build ahead of where they have asked.

## Shape of the app

**React 19 + TypeScript SPA** (Vite, react-router v8 data router), no backend. `src/routes.tsx` defines one shared `Layout` (`src/components/Layout.tsx`: header/nav/footer) wrapping a `Home` route plus **one explicit route per project** (`/project/01`, `/project/02`, …) — there is no dynamic `/project/:id` route.

**Prerendered at build time.** `npm run build` also runs `vite build --ssr src/entry-server.tsx` and `scripts/prerender.js`, which writes every route to static HTML (`dist/project/NN.html` and `dist/project/NN/index.html`) with its own `<title>`, description, and Open Graph tags from `src/data/meta.ts`; `src/main.tsx` hydrates it. So page components must render the same at build time as on first browser render: no `window` / `navigator` / `localStorage` reads during render (read them in an effect, or gate like `Project10.tsx` does).

**Adding a project touches three places:**
1. `src/data/projects.ts` — append a `Project` object (`id`, `title`, `description`, `emoji`, `background` gradient, `category`). IDs are zero-padded two-digit strings and are **not contiguous** (grouped by category in the array; some numbers absent on purpose — e.g. `03` and `05` were removed along with the Tailwind dependency, `17` was removed over an unfixable Vite dev-server warning). `src/data/projects.test.ts` fails if a project and its route don't match.
2. `src/pages/ProjectNN.tsx` — a new page component that renders `<ProjectPage>` (`src/components/ProjectPage.tsx`) with `title`, `tags`, `source`, an `iframe` (or an inline `demo`), and the write-up as `<p>` children. Size the frame with `frame={{ height, minHeight }}`; reach for a `viz-container-NN` class only when the height must change per breakpoint.
3. `src/routes.tsx` — a new route entry **and** the matching top-of-file `import`.

## Conventions

- **Styling is vanilla CSS.** Inline `style={{}}` objects using CSS custom properties: `var(--text-secondary)`, `var(--accent-color)`, `var(--border-color)`, etc. Don't reach for Tailwind classes on new work.
- **Most demos are self-contained iframes.** The page component renders `<iframe src="/demo/whatever.html">` pointing at a fully self-contained static HTML file in `public/demo/` — its own `<script>` tags, no build step, no access to the app's React tree. This is the default pattern; prefer it.
- **Inline React demos are the exception, not a pattern to extend.** `NavigatorDashboard` is a `.jsx` file in `src/components/` with a hand-written sibling `.d.ts`, imported into the page tree.
- **Provenance is part of the product.** The README and several project pages credit AI tools (Gemini Canvas, Claude) as co-authors of individual demos, with source links back to `public/demo/*.html` on GitHub. This portfolio partly showcases AI-assisted build velocity — weigh that when deciding how much to polish vs. preserve a piece's "as generated" character.
- **Comments are minimal and earn their place.** `src/alien-caretaker/` is the reference. Comment only what the code can't say: why, a constraint or invariant, units or ranges. No history narration unless it's a live constraint ("seeds must match v1" stays, "added after X" goes). Say a shared fact once, in the file header, not on every field. In tests, comment the magic numbers and let the test name carry the rest. Applies to new and edited code; don't retro-tidy "as generated" demos.

## Project 20 — Search Party (`public/demo/zork-roguelike/`)

It's a **small text-adventure world**: two files, `index.html` (dark terminal UI) and `game.js` (the whole game — a short IIFE). Currently deliberately minimal: around six rooms (`BEDROOM ↔ LIVINGROOM ↔ FRONTLAWN`, then `FRONTLAWN` forks to dead-end leaves `DOWNTOWN` / `CITYPARK` / `FOREST`) and seven commands (`ABOUT`, `COLOR`, `HELP`, `ITEMS`, `MAP`, `SEEK`, `WALK`). It has been torn down and rebuilt more than once — **treat the code as current truth.**

## Project 21 — Search Party 2.0 (`src/search-party/`)

Project 21 a/k/a Search Party 2.0 is an experiment with building a portfolio piece with Claude Code directly. React was selected as the technology of choice, as a deliberate exception to the iframe-demo default.
