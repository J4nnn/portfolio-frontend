# Portfolio Frontend

Personal portfolio built with Angular 21, Angular Material, and GSAP.

## Features

- Standalone Angular architecture (no NgModules).
- Bilingual UI (English/Spanish) with signal-based i18n.
- Light/dark theme toggle with preference persistence.
- Animated sections and transitions using GSAP.
- Dynamic Labs section fed by GitHub and Codewars APIs.
- Markdown-first blog with lazy-loaded routes (`/blog`, `/blog/:slug`).

## Tech Stack

- Angular 21
- TypeScript
- Angular Material (M3)
- GSAP
- Vitest (via `ng test`)

## Project Structure

```text
src/app/
  core/       # i18n, theme, API services, animations, blog service
  features/   # home, hero, about, projects, contact, blog
  shared/     # navbar, footer, section navigation

public/blog/
  index.json  # post metadata
  posts/      # markdown files
```

## Getting Started

Install dependencies:

```bash
bun install
```

Start the dev server:

```bash
bun run start
```

Open `http://localhost:4200/`.

## Scripts

```bash
bun run start  # ng serve
bun run build  # production build to dist/
bun run watch  # development build in watch mode
bun run test   # run unit tests
```

## External Data Sources

- GitHub repositories: `src/app/core/github.service.ts`
- Codewars stats: `src/app/core/codewars.service.ts`
- Blog content index: `public/blog/index.json`

Update usernames there if you want to point the portfolio to another profile.

## Writing Blog Posts

1. Add metadata to `public/blog/index.json`.
2. Create a markdown file in `public/blog/posts/` named `<slug>.md`.
3. Keep `slug` in `index.json` aligned with the markdown filename.
