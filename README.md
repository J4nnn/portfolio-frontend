# Portfolio Frontend

Personal site of Janer Vega ([j4nn.dev](https://www.j4nn.dev)): a bilingual (EN/ES)
single-page portfolio with light and dark themes.

## Stack

- Angular 22 (standalone, zoneless, signals), prerendered to static HTML
- Taiga UI 5 (components, theming, icons)
- Jaini Purva (headings) and IBM Plex Sans (body), self-hosted via Fontsource; Gruvbox Material (medium) color palette
- Vitest via `ng test`, ESLint, Prettier
- Bun and Node, pinned with [mise](https://mise.jdx.dev); deployed on Vercel

## Getting started

```bash
mise install    # bun and Node, at the versions in mise.toml
bun install
bun run start   # http://localhost:4200 (Spanish at /es)
```

## Scripts

```bash
bun run build         # prerender to dist/portfolio/browser
CI=1 bun run test     # unit tests, once (without CI=1 it watches)
bun run lint
bun run format        # format:check is what CI runs
bun run generate:og   # regenerate public/og-default.png
```
