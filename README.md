# nate-portfolio

Live demo: https://nate-portfolio.onrender.com/

Software portfolio site (Astro with React islands) built with Claude Code. Demos implemented with AI assistance (Gemini, Mistral Vibe, Claude, etc.).

```
# running locally (requires Node 24)
npm install
npm run dev

# checks, also run by CI on pull requests and pushes to main
npm run lint
npm test
npm run build
```

As of this writing, there are over a dozen browser-based demos across topics in science, math, and technology. Featured mini-apps include an interactive text adventure, a 3D Platonic solids viewer, and a TI-83-themed fortune teller program.

## Data Flow and Architecture (AI-authored overview)

This is a static site built with Astro, with no backend, and its data flow is short. Each demo has one Markdown file holding its title, description, topics, technologies, and write-up; that collection of files is the source of truth for the whole site. At build time, the landing page renders each entry as a card in one list, which a small script filters by topic in the browser, and a single template turns each entry into its own detail page, which frames the demo above its write-up. The path, in other words, runs from Markdown file to landing card and detail page to the demo itself. Each demo is embedded in one of two ways: most are self-contained HTML pages loaded in a frame, while a few are React components built directly into the page. Only those few pages load React.
