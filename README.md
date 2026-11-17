# Portfolio Frontend

Personal site of Janer Vega ([j4nn.dev](https://www.j4nn.dev)), styled as a GNOME terminal
running zsh and fastfetch (reference: `docs/reference.png`).

## Stack

- Angular 22 (standalone, zoneless, signals), prerendered to static HTML
- Hand-written SCSS with CSS custom properties (no UI library)
- Cascadia Code PL, self-hosted and subset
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
python3 scripts/subset-font.py <release ttf dir>   # rebuild the font subsets
```
