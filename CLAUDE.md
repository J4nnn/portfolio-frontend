# CLAUDE.md

Guidance for AI agents working in this repository. Read this before editing.
`README.md` is the human-facing intro; this file records the invariants that are
easy to break and expensive to notice.

## What this is

Personal portfolio for Janer Vega (`j4nn.dev`): a single page with a hero and the
sections About, Experience, Skills, Projects and Contact. Angular 22, standalone
components, **Taiga UI 5** as the UI layer, light and dark themes, bilingual EN/ES
via the URL. The whole site is prerendered to static HTML and deployed to Vercel.
There is no backend and no blog. Content comes from Janer's CV; the phone number
in the CV is deliberately **not** published.

## Commands

Package manager is **bun**. Tools are managed with **mise**, locally and in CI
(`jdx/mise-action`): `mise.toml` pins bun and the Node LTS that runs the Angular CLI,
ESLint and Prettier. `packageManager` in `package.json` repeats the bun version — keep
both in sync.

```bash
bun install            # required first; node_modules is not committed
bun run start          # ng serve -> http://localhost:4200 (Spanish at /es)
bun run build          # prerenders / and /es to dist/portfolio/browser, adds 404.html
bun run test           # vitest via @angular/build:unit-test
bun run lint           # eslint (type-aware) + angular-eslint template a11y rules
bun run format         # prettier write; format:check is what CI runs
```

- If `bun` is not on PATH, run `mise install` (never the curl installer) — and do
  **not** fall back to `npm install`.
- `bun run test` runs in watch mode outside CI. Use `CI=1 bun run test` from an agent.
- CI (`.github/workflows/ci.yml`) runs `format:check` → `lint` → `test` → `build`.
  A change is not done until all four pass.
- `.husky/pre-commit` runs `lint-staged` → prettier on staged `src/**`, `scripts/**` and
  root JS/JSON files.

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
  app.ts / app.html    <tui-root> + skip link + header + routed page + footer
  app.config(.server).ts  provideTaiga() + provideAppIcons(); server adds provideUniversal()
  app.routes.ts        '' and 'es' -> Home, '**' -> NotFound (all lazy)
  app.routes.server.ts '' and 'es' prerendered; '**' client-rendered (index.csr.html)
  core/
    config.ts          SITE_CONFIG — single source for name, URLs, email
    icons.ts           bundled LinkedIn + Simple Icons registry (provideAppIcons)
    translations.ts    shell strings (meta, header, footer, 404), LANG_PATH, SECTION_IDS
    i18n.service.ts    lang derived from the URL; t(); localize(dict); first-visit redirect
    seo.service.ts     title, description, canonical, OG, hreflang per language & 404
  shared/header/       sticky <header> + tui-app-bar: site mark, scrollspy anchors, lang + theme
  shared/footer/       copyright + back to top (section links live only in the sticky header)
  shared/reveal/       progressive-enhancement intersection/focus section reveal directive
  features/
    home/              composes hero + sections in SECTION_IDS order
    <section>/         <id>.ts/.html/.scss + <id>.i18n.ts (its own { en, es } dictionary)
    not-found/
```

## Invariants — break these and something silently regresses

**Prerendering.** Every route is rendered in Node at build time. Code touching
`window`, `localStorage`, `navigator`, `IntersectionObserver` or timers must be
guarded with `isPlatformBrowser(inject(PLATFORM_ID))` or run in `afterNextRender`.
Never make prerendering depend on a network API: render a
loading state on the server and fetch in the browser.

**i18n lives in the URL.** English is `/`, Spanish is `/es`; both are prerendered
with their own `<html lang>`, title, canonical and hreflang (SeoService). The
language is *derived* from the router (`langFromUrl`), never stored as app state.
`localStorage['lang-preference']` only records an explicit switch, so the
first-visit redirect (`/` → `/es` for Spanish browsers) never overrides it.
No user-visible string lives in a template. Shell strings go in the `Translations`
interface (`core/translations.ts`) and are read with `inject(I18nService).t`. Each
home section owns a typed dictionary in `features/<id>/<id>.i18n.ts`
(`Record<AppLang, SectionText>`), read with
`protected readonly text = inject(I18nService).localize(SECTION_I18N)`. The type
forces both `en` and `es`. In-page links use
`[routerLink]="home()" [fragment]="id"` (`home` is `I18nService.homePath`), never a bare `href="#id"`: with
`<base href="/">` that would jump from `/es` to the English page.

**Taiga UI first.** Every UI need goes through Taiga: query the MCP (or load the
`taiga-ui` skill) and use the real component, directive or `appearance` before
writing CSS. Never write `Tui*` APIs from memory. Follow the styling ladder in
`.agents/skills/taiga-ui/references/styling.md`: component → appearance → options
provider → `--tui-*` token → a few lines of `:host` layout CSS. No `::ng-deep`.
Icons are Taiga's (`@tui.<lucide-name>`, served from `assets/taiga-ui/icons`);
`angular.json` copies only the explicit globs of used Lucide icons and flags from
`node_modules/@taiga-ui/icons/src/`, so adding a new built-in icon means verifying it
exists there and adding it to `angular.json`. Brand icons Taiga lacks (LinkedIn) are
bundled in `core/icons.ts` via `tuiIconsProvider` (`@tui.linkedin`).
The Skills chips' technology logos live there too: filled Simple Icons paths (CC0,
pinned version noted in the file) registered as `@tui.si-<slug>`; add new ones the same
way, never as a runtime dependency.

**Sections.** Each section is `<section class="section" id="<id>"
aria-labelledby="<id>-title">` with an `<h2 class="section__title">`; those two
classes live in `styles.scss` and give every section the same rhythm. Only the
hero has the page's `<h1>`.

**Themes.** Light and dark. `TUI_DARK_MODE` (from `@taiga-ui/core`) is the single
source: it follows the system until the visitor toggles, then persists to
`localStorage['tuiDark']`; Taiga mirrors it to `<body tuiTheme="dark">`. The inline
script in `src/index.html` applies the same key before bootstrap so the
prerendered page doesn't flash. Never hardcode a color: use `--tui-*` tokens
(`--tui-text-primary`, `--tui-background-base`, …), which switch with the theme.

**Font.** **Jaini Purva** for headings (`--tui-typography-family-display`) and
**IBM Plex Sans** for body and UI text (`--tui-typography-family-text`, chosen for
legibility at 12–14px), self-hosted from `@fontsource/jaini-purva` (`latin.css`) and
`@fontsource-variable/ibm-plex-sans` (`wght.css`; `unicode-range` means browsers only
fetch the subsets a page uses), both listed in `angular.json` styles. Taiga's Google
Fonts import (`taiga-ui-fonts.css`) stays out of the build. Jaini Purva has a single
weight, so `body` sets `font-synthesis-weight: none`. Jaini Purva reads best large: the
hero name and `.section__title` start from Taiga's h1/h3 tokens and override
`font-size` with a `clamp()`.

**Palette.** Colors are Gruvbox Material, medium contrast, light and dark
(https://github.com/sainnhe/gruvbox-material). `styles.scss` declares the palette once per
theme under the same `--gruvbox-*` names (`:root, [tuiTheme='light']`, then
`[tuiTheme='dark']`, screen only), and a single mapping shared by both themes points every
`--tui-*` color token at it. Components still read only `--tui-*` tokens; change the theme
in that mapping. `--gruvbox-ink` is the other theme's `bg0`: colored text is mixed 35%
toward it to reach AA. Accent fills are light in the dark theme, so text on them is
`--gruvbox-bg0`, never white. Keep the light palette first: `generate-og.ts` reads the
first value of each name. `--gruvbox-accent` is the main accent, the palette's yellow
(darkened in the light theme so button text stays readable).
Each home section has one accent: `styles.scss` defines `--app-accent-<family>` (fills:
bars, dots, icons; ≥3:1) and `--app-accent-<family>-text` (≥4.5:1, also on tints)
for yellow, blue, green, orange, purple and red. A section picks one in its `:host` by
setting `--section-accent` and `--section-accent-text`; the global `.section__title::after`
bar and the `.accent-tint` utility (recolors secondary/neutral chips, badges and avatars
by overriding `--tui-background-neutral-1*` and `--tui-text-action`) read them. Current
mapping: hero and contact yellow, about blue, experience purple, skills green (its cards
blue/green/purple/orange via `data-category`), projects red. CTAs stay on the Taiga
accent (yellow). Re-check contrast when adding a family or changing a shade.

**SSR.** Taiga reads `matchMedia`, storage and other browser globals at startup;
`provideUniversal()` (`@ng-web-apis/universal`) in `app.config.server.ts` stubs
them for prerendering. Specs that render Taiga components need `provideTaiga()`.

**Motion.** Every animation respects `prefers-reduced-motion` (global override in
`styles.scss`; JS-driven effects must check it too). Animations only reveal text
that is already in the prerendered HTML.

**SEO & generated assets.** `src/index.html` hardcodes defaults (description, OG image,
`apple-touch-icon`, light/dark `theme-color`, JSON-LD) for the shell; SeoService overrides
the per-language tags including localized `og:image` (`/og-default.png` for EN,
`/og-es.png` for ES). Keep `SITE_CONFIG` and `index.html` in sync. `public/sitemap.xml`
lists `/` and `/es` with hreflang and is hand-maintained (two URLs). `public/og-default.png`,
`public/og-es.png` and `public/apple-touch-icon.png` are rendered from
`scripts/generate-og.ts` (`bun run generate:og`) using the light theme's Gruvbox colors
(parsed from `styles.scss`) and the site fonts (static TTFs of Jaini Purva and IBM Plex
Sans fetched from Fontsource's CDN at the versions in `package.json`). Downloadable EN/ES
résumé PDFs (`public/cv-en.pdf`, `public/cv-es.pdf`, no phone number) are generated from
the i18n dictionaries via `scripts/generate-cv.ts` (`bun run generate:cv`).

**Vercel.** `vercel.json` permanently redirects (308) the retired blog
(`blog.j4nn.dev/*`, `/blog`, `/blog/*`, `/feed.xml`) to the home page. Unknown URLs
get `/404.html` with a real 404 status: `bun run build` copies it from
`index.csr.html`, and the client renders NotFound. The rules are one explicit `routes` list
because Vercel's Angular preset otherwise appends a catch-all to `index.html`, which answers
200. `routes` can't be combined with `redirects`, `headers` or `rewrites`. Hashed files (`main-*`, `chunk-*`, `styles-*`,
`/media/*`) are cached as immutable; icons and unhashed images revalidate with
`stale-while-revalidate`; HTML revalidates. `<base href="/">` must stay:
`/es/index.html` references hashed assets relatively.

## Code conventions

- Standalone components, `inject()` over constructor parameters. OnPush is the
  default in Angular 22 — don't add `changeDetection` unless you need `Eager`.
- File and class naming has no `.component` suffix: `header.ts` exporting `class Header`.
- Built-in control flow (`@if`, `@for`), signals (`signal`, `computed`, `toSignal`)
  for state.
- Prettier: 100 columns, single quotes, Angular parser for HTML.
- Conventional commits (`feat(scope): …`, `fix`, `perf`, `docs`, `ci`, `chore`).

## Don't

- Don't add Angular Material or another UI kit next to Taiga, NgModules, `*ngIf`/`*ngFor`.
- Don't hardcode usernames, URLs, or the email address — use `SITE_CONFIG`.
- Don't add a translated string in only one language.
- Don't introduce runtime data fetching that the prerender step depends on.
- Don't use caret/tilde ranges in `package.json`; don't commit `package-lock.json`.
- Don't publish the phone number from the CV.
- Commits: small and focused (one feature or part each), conventional, English,
  subject line only — no body.
