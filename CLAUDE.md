# CLAUDE.md

Guidance for AI agents working in this repository. Read this before editing.
`README.md` is the human-facing intro; this file records the invariants that are
easy to break and expensive to notice.

## What this is

Personal portfolio + blog for Janer Vega (`j4nn.dev`). Angular 21, standalone
components only (no NgModules), Angular Material M3, GSAP animations, bilingual
(EN/ES) via signals. **The whole site is prerendered to static HTML** (SSG) and
deployed to Vercel. There is no backend: content is markdown in `public/blog/`,
and the only live data comes from the GitHub and Codewars public APIs, fetched
in the browser.

## Commands

Package manager is **bun** (`packageManager: bun@1.3.11`, `bun.lock`, CI uses
`oven-sh/setup-bun`).

```bash
bun install            # required first; node_modules is not committed
bun run start          # ng serve -> http://localhost:4200 (blog at http://blog.localhost:4200/)
bun run build          # prebuild regenerates sitemaps+feed, then prerenders to dist/
bun run test           # vitest via @angular/build:unit-test
bun run format         # prettier write; format:check is what CI runs
bun run generate:og    # regenerate public/og-default.png (branded OG fallback)
python3 scripts/subset-icons.py   # regenerate the Material Symbols subset
```

- If `bun` is not on PATH, install it — do **not** fall back to `npm install`;
  that writes a `package-lock.json` and drifts from `bun.lock`.
- `bun run test` runs in watch mode outside CI. Set `CI=1` (`CI=1 bun run test`)
  when running it from an agent session so it exits.
- CI (`.github/workflows/ci.yml`, on push to `main`/`dev` and on every PR) runs
  `format:check` → `test` → `build`. A change is not done until those three pass.
- `.husky/pre-commit` runs `lint-staged` → prettier on staged `src/**`.

## Layout

```
src/app/
  app.ts              root shell: navbar + router-outlet + footer + transition overlay
                      also restores default SEO meta on every non-/blog/ navigation
  app.routes.ts       '' (home), 'blog', 'blog/:slug', '**' (404) — all lazy
  app.routes.server.ts prerender config; blog slugs read from public/blog/index.json
  core/
    config.ts         SITE_CONFIG — single source for usernames, URLs, email
    translations.ts   Translations interface + { en, es } dictionaries
    i18n.service.ts   lang signal + computed t(); persists to localStorage
    theme.service.ts  isDark signal <-> <html data-theme>; persists to localStorage
    blog.service.ts   index.json + markdown fetch, marked + DOMPurify, reading time
    github.service.ts / codewars.service.ts   cached (shareReplay) public API calls
    animations.ts     GSAP/ScrollTrigger helpers + prefersReducedMotion()
    section-nav.service.ts  IntersectionObserver over the home page section ids
    route-transition.service.ts  overlay state between route changes
  features/           home (hero, about, skills, projects, contact), blog, not-found
  shared/             navbar, footer, route-transition
scripts/
  generate-seo-files.ts  writes public/sitemap.xml + public/blog/{sitemap,feed,robots}.xml/.txt
  generate-og.ts          rebuilds public/og-default.png, the branded OG/social fallback
  subset-icons.py        rebuilds public/fonts/material-symbols-outlined.woff2
public/blog/          index.json (metadata) + posts/<slug>.md + sitemap.xml + feed.xml + robots.txt
```

`Improvements.md` is the running audit log (rounds 1–3, numbered items with ✅/❌).
When you complete a batch of fixes worth remembering, append a new round there.

## Invariants — break these and something silently regresses

**Prerendering.** Every route is rendered in Node at build time. Any code that
touches `window`, `document` sizing, `localStorage`, `IntersectionObserver`, or
timers must be guarded with `isPlatformBrowser(inject(PLATFORM_ID))` or run in a
lifecycle hook that early-returns on the server. Never make prerendering depend
on the GitHub/Codewars APIs — `Projects` deliberately returns a `loading` state
on the server so a build never fails on a rate limit.

**Reduced motion.** Every GSAP entry point starts with
`if (prefersReducedMotion()) return;`. That helper also returns `true` when
`window` is undefined, which is how animations stay off during prerendering.
Animations are built inside `gsap.context(...)` and reverted in `ngOnDestroy`.

**i18n.** No user-visible string lives in a template. Add the key to the
`Translations` interface first — that makes TypeScript force you to fill in both
`en` and `es`. Components expose `readonly t = inject(I18nService).t` and read
`t().section.key`. Prerendered HTML is English; the browser applies the visitor's
preference at bootstrap (and the inline script in `index.html` sets
`<html lang>` before Angular starts, so there is no flash of the wrong `lang`).

**Theme.** `data-theme` on `<html>` is set by the inline script in
`src/index.html` before bootstrap; `ThemeService` reads it as its initial value.
Colors come from Material M3 tokens (`--mat-sys-*`) declared for both
`[data-theme='light']` and `[data-theme='dark']` in `src/styles.scss`. Never
hardcode a hex color in a component style — use the tokens, or both themes break.

**Icons.** `mat-icon` is wired to the `material-symbols-outlined` font set, and
that font is a **hand-built subset** containing only the icons listed in
`scripts/subset-icons.py`. Using an icon that is not in that list renders the
literal ligature text. Adding an icon means: add it to `ICONS`, run
`python3 scripts/subset-icons.py` (needs `pip install fonttools brotli`), and
commit the regenerated `.woff2`. Technology/brand logos are inline SVG paths in
`src/app/features/skills/icons.ts`, not font icons.

**SEO.** `SITE_CONFIG` is the source of truth in TypeScript (`siteUrl` for the main
site, `blogUrl` for `https://blog.j4nn.dev`), but `src/index.html` also hardcodes
the description, OG/Twitter tags and JSON-LD for the prerendered shell — change both
together. Blog canonical URLs are `blogUrl`-based (via `toBlogUrl()`).
`public/sitemap.xml` contains the main site URLs only; `public/blog/sitemap.xml`,
`public/blog/feed.xml`, and `public/blog/robots.txt` belong to the blog host.
All four files are generated by `prebuild` (`scripts/generate-seo-files.ts`) —
never edit them by hand. `public/robots.txt` points to the main sitemap.

**Social share image.** `public/og-default.png` (1200x630) is the branded
fallback `og:image`/`twitter:image` used by `SITE_CONFIG.defaultOgImage` — the
site default in `App`, and a blog post's image when it has no `coverImage` of
its own. It is a **generated static asset**, hand-edited only through its
generator: change `scripts/generate-og.ts` (colors pulled from the
`[data-theme='dark']` `--mat-sys-*` tokens, copy from `SITE_CONFIG`), then run

```bash
bun run generate:og
```

and commit the regenerated PNG. Not part of `prebuild` — it only changes when
the branding does, not on every build. `/hero.webp` stays the real hero
portrait on the home page; only the social-card fallback uses the banner.

**Fonts.** Text fonts (Crimson Pro, Space Grotesk, JetBrains Mono) are
self-hosted via `@fontsource` latin subsets. Do not reintroduce a Google Fonts
CDN link — removing it was a deliberate performance fix.

**Routing on Vercel.** Deployed as a single Vercel project serving two hosts:
the main site (`j4nn.dev`, `www.j4nn.dev`) and the blog (`blog.j4nn.dev`).
`vercel.json` configures redirects and rewrites in strict order:
1. **Redirects (evaluated before rewrites):** Gated with a `missing` host
   condition for `blog.j4nn.dev` so requests to `www.j4nn.dev/blog`,
   `/blog/:slug*`, and `/feed.xml` 301-redirect permanently to
   `https://blog.j4nn.dev/`, `https://blog.j4nn.dev/:slug*`, and
   `https://blog.j4nn.dev/feed.xml`.
2. **Blog host rewrites:** Gated with `has: [{ "type": "host", "value": "blog.j4nn.dev" }]`:
   - `/robots.txt` -> `/blog/robots.txt`
   - `/sitemap.xml` -> `/blog/sitemap.xml`
   - `/feed.xml` -> `/blog/feed.xml`
   - `/` -> `/blog` (maps to the prerendered `/blog/index.html`)
   - Extensionless paths only (`/((?!.*\\.).*)` -> `/blog/$1`): Deliberately
     matches only paths without a dot (e.g. `/building-this-portfolio` ->
     `/blog/building-this-portfolio`).
3. **Catch-all fallback:** Unconditional `/:path*` -> `/index.csr.html` last,
   routing unmatched paths to the client-rendered shell for 404 handling.

**The extensionless-only rewrite rule (CRITICAL):**
The prerendered `/blog/**/index.html` files emit relative references for the
build's hashed assets (`<link rel="stylesheet" href="styles-HASH.css">`,
`<script src="main-HASH.js" type="module">`), which resolve to the root `/`
solely because `src/index.html` specifies `<base href="/">`. The correctness
of the extensionless-only rewrite rule (`/((?!.*\\.).*)` -> `/blog/$1`) depends
strictly on `<base href="/">` staying as it is — changing or removing that base
href breaks asset loading on the subdomain. A naive `blog.j4nn.dev/:path*` ->
`/blog/:path*` rewrite would rewrite requests for `styles-HASH.css` to
`/blog/styles-HASH.css`, causing a 404 for every script and stylesheet. The regex
`/((?!.*\\.).*)` deliberately lets any path containing a dot fall through to the
root static asset, which is what the prerendered HTML expects. Never "simplify"
this rule to capture all paths.

**Known limitation: Blog-host 404 handling.**
On `blog.j4nn.dev`, unknown extensionless paths (e.g. `blog.j4nn.dev/does-not-exist`)
match the rewrite `/((?!.*\\.).*)` -> `/blog/$1` and are rewritten to
`/blog/does-not-exist`. Because Vercel does not find a prerendered static file
at that destination and does not chain or backtrack rewrites to subsequent rules
(such as `/:path* -> /index.csr.html`), Vercel serves a bare 404 instead of the
Angular client-rendered `NotFound` shell. This is a known architectural constraint
of single-deployment static prerendering on Vercel without edge functions or
middleware.

**Local development for blog subdomain.** The blog UI is developed locally at
`http://blog.localhost:4200/` (`isBlogHost` in `src/app/core/config.ts` accepts
`blog.localhost`), while `http://localhost:4200/blog` still serves it under the
legacy path shape during development.

## Adding a blog post

1. Prepend an entry to `public/blog/index.json`: `slug`, `title`, `summary`,
   `publishedAt` (`YYYY-MM-DD`), `tags`, `lang` (`en` | `es`), optional
   `coverImage` (site-relative, falls back to `/hero.webp`) and
   `translationSlug`.
2. Create `public/blog/posts/<slug>.md` — the filename must equal the slug.
3. The first `# Heading` is stripped when rendering (the title comes from
   `index.json`), so keeping one at the top of the file is fine.
4. If the post is a translation, set `translationSlug` on **both** entries;
   prev/next navigation stays within a single language.
5. `public/sitemap.xml`, `public/blog/sitemap.xml`, `public/blog/feed.xml`,
   and the prerendered `/blog/<slug>` pages all come from `index.json` at
   build time — a new post requires a rebuild, and a slug mismatch produces
   a 404 that only shows up in production.

## Code conventions

- Standalone components, `changeDetection: ChangeDetectionStrategy.OnPush`,
  `inject()` over constructor parameters.
- File and class naming has no `.component` suffix: `hero.ts` / `hero.html` /
  `hero.scss` exporting `class Hero`.
- Templates use the built-in control flow (`@if`, `@for`, `@else`), not
  `*ngIf` / `*ngFor`.
- Prefer signals (`signal`, `computed`, `toSignal`) for component state. Where
  RxJS is a better fit (route params, HTTP streams), expose a single `vm$` with
  an explicit `status: 'loading' | 'ready' | 'error' | ...` union and render it
  with one `async` pipe — do not subscribe to the same observable twice.
- HTTP services cache with `shareReplay(1)` and add `retry(1)` for external APIs.
- Prettier config: 100 columns, single quotes, Angular parser for HTML.
- Conventional commit messages (`feat(scope): …`, `fix(scope): …`,
  `perf`, `docs`, `ci`, `chore`). Work happens on `dev` and merges into `main`.

## Don't

- Don't add NgModules, `*ngIf`/`*ngFor`, or constructor-injection style.
- Don't hardcode usernames, URLs, or the email address — use `SITE_CONFIG`.
- Don't add a translated string in only one language.
- Don't introduce runtime data fetching that the prerender step depends on.
- Don't commit `package-lock.json` or `yarn.lock`.
- Don't hand-edit `public/sitemap.xml`, `public/blog/sitemap.xml`,
  `public/blog/feed.xml`, `public/blog/robots.txt`,
  `public/fonts/material-symbols-outlined.woff2`, or `public/og-default.png` —
  regenerate them.
- Don't make the blog-host rewrite in `vercel.json` capture paths containing a
  dot (hashed JS/CSS, images, fonts must fall through to root static assets).
