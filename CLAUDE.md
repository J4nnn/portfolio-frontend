# CLAUDE.md

Guidance for AI agents working in this repository. Read this before editing.
`README.md` is the human-facing intro; this file records the invariants that are
easy to break and expensive to notice.

## What this is

Personal portfolio for Janer Vega (`j4nn.dev`), designed as a **GNOME terminal
window running zsh + fastfetch**. The visual reference is `docs/reference.png`
(kept out of `public/` so it is not deployed). Angular 22, standalone components,
no UI library, **dark only**, bilingual EN/ES via the URL. The whole site is
prerendered to static HTML and deployed to Vercel. There is no backend and no blog.

## Commands

Package manager is **bun** (`packageManager` in `package.json`; CI uses
`oven-sh/setup-bun` with that version). Locally, tools are managed with **mise**:
`mise.toml` pins the same bun version — keep both in sync.

```bash
bun install            # required first; node_modules is not committed
bun run start          # ng serve -> http://localhost:4200 (Spanish at /es)
bun run build          # prerenders / and /es to dist/portfolio/browser
bun run test           # vitest via @angular/build:unit-test
bun run lint           # eslint (type-aware) + angular-eslint template a11y rules
bun run format         # prettier write; format:check is what CI runs
```

- If `bun` is not on PATH, run `mise install` (never the curl installer) — and do
  **not** fall back to `npm install`.
- `bun run test` runs in watch mode outside CI. Use `CI=1 bun run test` from an agent.
- CI (`.github/workflows/ci.yml`) runs `format:check` → `lint` → `test` → `build`.
  A change is not done until all four pass.
- `.husky/pre-commit` runs `lint-staged` → prettier on staged `src/**`.

## AI tooling

`AGENTS.md` is a symlink to this file, so Codex and Antigravity (`agy`) read the
same rules.

- **Taiga UI MCP** (`@taiga-ui/mcp@0.4.1`, docs from `https://taiga-ui.dev/llms-full.txt`):
  Claude Code loads it from `.mcp.json` (auto-approved in `.claude/settings.json`);
  Codex and agy have it in their user config (`codex mcp add`, `agy mcp add`).
  Tools: `get_overview`, `get_list_components`, `get_component_example`,
  `get_migration_guide`. Query it before writing any `Tui*` code; never write
  Taiga APIs from memory.
- **Taiga skills** (`taiga-ui`, `taiga-ui-setup`) live in `.agents/skills/`
  (read by Codex and agy; `.claude/skills/` symlinks to them), pinned by commit in
  `skills-lock.json`. Restore with `bunx skills@1.9.0 experimental_install`.

## Dependencies are pinned

Every version in `package.json` is exact (no `^`/`~`), and `bunfig.toml` sets
`exact = true` so `bun add` keeps it that way. Upgrade deliberately, all
`@angular/*` packages together, and check peer ranges (Angular 22 requires
TypeScript `>=6.0 <6.1`).

## Layout

```
src/app/
  app.ts / app.html    window shell: libadwaita headerbar (title, language switch) + terminal body
  app.routes.ts        '' and 'es' -> Home, '**' -> NotFound (all lazy)
  app.routes.server.ts '' and 'es' prerendered; '**' client-rendered (index.csr.html)
  core/
    config.ts          SITE_CONFIG — single source for handle, URLs, email
    translations.ts    Translations interface + { en, es } dictionaries, LANG_PATH
    i18n.service.ts    lang derived from the URL; t() computed; first-visit redirect to /es
    seo.service.ts     title, description, canonical, OG, hreflang per language
    clock.service.ts   HH:MM for prompt segments (browser only)
  features/            home, not-found
  shared/prompt/       powerline prompt bar + `❯ command` line
scripts/subset-font.py builds public/fonts/cascadia-code-pl*.woff2
```

## Invariants — break these and something silently regresses

**Prerendering.** Every route is rendered in Node at build time. Code touching
`window`, `localStorage`, `navigator`, `IntersectionObserver` or timers must be
guarded with `isPlatformBrowser(inject(PLATFORM_ID))` or run in `afterNextRender`.
Never make prerendering depend on a network API (GitHub, Codewars): render a
loading state on the server and fetch in the browser.

**i18n lives in the URL.** English is `/`, Spanish is `/es`; both are prerendered
with their own `<html lang>`, title, canonical and hreflang (SeoService). The
language is *derived* from the router (`langFromUrl`), never stored as app state.
`localStorage['lang-preference']` only records an explicit switch, so the
first-visit redirect (`/` → `/es` for Spanish browsers) never overrides it.
No user-visible string lives in a template: add the key to the `Translations`
interface first so TypeScript forces both `en` and `es`. Components expose
`readonly t = inject(I18nService).t`.

**Semantic content, decorative terminal.** The terminal look is decoration over
real HTML (headings, lists, links). Powerline bars, chevrons and ASCII art are
`aria-hidden`; the content must read correctly to a screen reader and a crawler
without the styling. The interactive prompt (planned) is an extra, never the only
way to reach content.

**Colors and tokens.** Dark only. All colors are custom properties on `:root` in
`src/styles.scss` (window chrome, `--fg*`, pastel palette `--red` … `--lavender`,
`--dot-*`). Never hardcode a hex color in a component style. Text on a pastel
background uses `--on-accent`.

**Font.** Cascadia Code PL (Powerline variant), variable `wght` 200–700, self-hosted
from Microsoft's GitHub release (v2407.24) and subset by `scripts/subset-font.py`.
Only the code points listed there exist in the woff2: Latin, punctuation, arrows,
box drawing, blocks, geometric shapes, braille spinners, `❯`, and Powerline
`U+E0A0–E0A3, U+E0B0–E0D4`. Using a glyph outside that list silently falls back
to another font — add the range and rerun the script. Do not add Nerd Font icons
(private-use glyphs read as garbage to screen readers); use inline SVG.

**Motion.** Every animation respects `prefers-reduced-motion` (global override in
`styles.scss`; JS-driven effects must check it too). Animations only reveal text
that is already in the prerendered HTML.

**SEO.** `src/index.html` hardcodes defaults (description, OG image, JSON-LD) for
the shell; SeoService overrides the per-language tags. Keep `SITE_CONFIG` and
`index.html` in sync. `public/sitemap.xml` lists `/` and `/es` with hreflang and is
hand-maintained (two URLs). `public/og-default.png` is still the old Material
banner and must be regenerated for the new look.

**Vercel.** `vercel.json` 301-redirects the retired blog (`blog.j4nn.dev/*`,
`/blog`, `/blog/*`, `/feed.xml`) to the home page, and rewrites everything else
that is not a static file to `/index.csr.html` (client-rendered 404). Prerendered
pages are served from the filesystem before rewrites apply. `<base href="/">` must
stay: `/es/index.html` references hashed assets relatively.

## Code conventions

- Standalone components, `inject()` over constructor parameters. OnPush is the
  default in Angular 22 — don't add `changeDetection` unless you need `Eager`.
- File and class naming has no `.component` suffix: `prompt.ts` exporting `class Prompt`.
- Built-in control flow (`@if`, `@for`), signals (`signal`, `computed`, `toSignal`)
  for state; HTTP services cache with `shareReplay(1)` and `retry(1)`.
- Prettier: 100 columns, single quotes, Angular parser for HTML.
- Conventional commits (`feat(scope): …`, `fix`, `perf`, `docs`, `ci`, `chore`).

## Don't

- Don't add Angular Material/CDK or another UI kit, NgModules, `*ngIf`/`*ngFor`.
- Don't hardcode usernames, URLs, or the email address — use `SITE_CONFIG`.
- Don't add a translated string in only one language.
- Don't introduce runtime data fetching that the prerender step depends on.
- Don't use caret/tilde ranges in `package.json`; don't commit `package-lock.json`.
- Don't hand-edit `public/fonts/*.woff2` — regenerate with `scripts/subset-font.py`.
