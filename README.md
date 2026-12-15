# Portfolio Frontend

Personal site of Janer Vega ([j4nn.dev](https://www.j4nn.dev)): a bilingual (EN/ES)
single-page portfolio with light and dark themes.

## Stack

- Angular 22 (standalone, zoneless, signals), prerendered to static HTML
- Taiga UI 5 (components, theming, icons)
- Jaini Purva (headings) and IBM Plex Sans (body), self-hosted via Fontsource; Gruvbox Material (medium) color palette
- Vitest via `ng test`, ESLint, Prettier
- Bun as package manager, deployed on Vercel

## Getting started

```bash
bun install
bun run start   # http://localhost:4200 (Spanish at /es)
```

## Scripts

```bash
bun run build         # prerender to dist/portfolio/browser
bun run test          # unit tests (CI=1 to run once)
bun run lint
bun run format        # format:check is what CI runs
bun run generate:og   # regenerate public/og-default.png
```
