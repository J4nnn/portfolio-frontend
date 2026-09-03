# Improvements

Identified issues and improvements for the portfolio-frontend project.
Ordered by severity within each category.

> **Status (2026-09-03):** rounds 1–4 complete. Round 1 items 1–25: 24 done, 1 deferred (#16).
> Round 2: 26–28. Round 3: 29–36. Round 4: 37–58 (the full `PROPOSED_IMPROVEMENTS.md` batch).
> Only **#16 (`environment.ts`)** remains open across the whole log.
>
> Some round 1–3 entries below have since been overtaken by later work. Where that
> happened the entry carries an **Update (round N)** line rather than being deleted,
> so the reasoning at the time stays readable.

---

## 🔴 Bugs

### 1. ✅ Double scroll in `SectionNavService.scrollToId`

**Done:** `src/app/core/section-nav.service.ts:39-41` — only `scrollIntoView`, router call removed.

**File:** `src/app/core/section-nav.service.ts`

`scrollToId` calls both `router.navigateByUrl(path#id)` and `element.scrollIntoView()`.
The router already handles anchor scrolling via `withInMemoryScrolling({ anchorScrolling: 'enabled' })` configured in `app.config.ts`.
Two competing scroll operations fire simultaneously, causing visual jank and unpredictable behaviour.

**Fix:** Pick one mechanism. Either:

- Remove `scrollIntoView` and let the router handle it, or
- Disable `anchorScrolling: 'enabled'` and rely solely on `scrollIntoView`.

The manual `scrollIntoView` path gives more control (smooth behavior is explicit) and avoids router URL pollution with fragment params.

```ts
// Recommended: remove router.navigateByUrl, keep only:
document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
```

---

### 2. ✅ `marked.parse` type unsafety — potential `[object Promise]` render

**Done:** `src/app/core/blog.service.ts:67` — `as string` cast applied.

**File:** `src/app/core/blog.service.ts` — `renderMarkdown()`

`marked.parse(markdown, { async: false })` returns `string | Promise<string>` in TypeScript's type system even though `async: false` forces synchronous execution at runtime.
`DOMPurify.sanitize(rendered)` accepts `string`; if the type ever widens (e.g., marked API change, `async` flag removed), the rendered HTML would become the string `"[object Promise]"`.

**Fix:** Explicit cast to narrow the type and document the intent:

```ts
private renderMarkdown(markdown: string): string {
  const rendered = marked.parse(markdown, { async: false }) as string;
  return DOMPurify.sanitize(rendered);
}
```

---

### 3. ✅ Hero typing animation ignores language change mid-sequence

**Done:** `src/app/features/hero/hero.ts:42-53` — `effect()` clears timers and restarts on lang change. `ngOnInit` typing start removed.

**File:** `src/app/features/hero/hero.ts`

`ngOnInit` captures `this.t().hero.greeting` once and starts the typing animation.
If the user toggles language before `namingStarted` becomes `true`, the `effect` in the constructor won't fire (guarded by `namingStarted()`).
After `namingStarted` becomes `true`, the `effect` immediately snaps `displayedGreeting` to the new language text — so the user sees the greeting typed in the old language, then it suddenly replaces with full text in the new language.

**Fix:** Cancel and restart the typing sequence on language change:

```ts
constructor() {
  effect(() => {
    const greeting = this.t().hero.greeting;
    // restart typing whenever language changes
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.displayedGreeting.set('');
    this.namingStarted.set(false);
    this.timeoutId = setTimeout(() => this.typeGreeting(greeting, 0), this.startDelay);
  });
}
```

Remove the `ngOnInit` typing start — the effect handles it.

---

### 4. ✅ All blog post cards share the same cover image

**Done:** `src/app/features/blog/blog-list.html` — placeholder `<img>` removed; no cover until per-post images exist.

**File:** `src/app/features/blog/blog-list.html`

Every post card renders `<img src="/hero.webp" alt="" loading="lazy" />` — the portfolio hero photo — as its cover. This is a placeholder that was never replaced. Every post looks identical and the image is semantically meaningless (empty `alt`).

**Fix options:**

- Add an optional `coverImage` field to `BlogPostMeta` in `blog.service.ts` and `index.json`, fallback to a generated gradient or no image.
- Or remove the cover `<div class="cover">` entirely until per-post images exist.

---

## 🟠 Performance

### 5. ✅ `BlogService.getPosts()` re-fetches on every call — no cache

**Done:** `src/app/core/blog.service.ts:28-35` — `posts$` field with `shareReplay(1)`.

**File:** `src/app/core/blog.service.ts`

`getPostsByLang(lang)` and `getPostBySlug(slug)` both call `getPosts()` independently.
Switching language on the blog list = 1 HTTP request.
Opening a blog post = 2 HTTP requests (one for the list to find the meta, one for the markdown).
Navigating back and forth = requests repeat every time.

**Fix:** Memoize `getPosts()` with `shareReplay(1)`:

```ts
private readonly posts$ = this.http
  .get<BlogPostMeta[]>(this.indexUrl)
  .pipe(
    map(posts =>
      [...posts].sort((a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
    ),
    shareReplay(1),
  );

getPosts(): Observable<BlogPostMeta[]> {
  return this.posts$;
}
```

The service is `providedIn: 'root'` so the cache lives for the session — appropriate for a static blog.

---

### 6. ✅ GitHub and CodeWars APIs fetched on every `Projects` render — no cache, no retry

**Done:** `github.service.ts:45-46`, `codewars.service.ts:56-57` — `retry(1)` + `shareReplay(1)` applied.

**Files:** `src/app/core/github.service.ts`, `src/app/core/codewars.service.ts`

Both services create a new HTTP request on every subscription.
Navigating away from home and back re-fetches both APIs.
GitHub anonymous API is rate-limited to **60 requests/hour**. No retry logic; a transient network failure shows the error state permanently.

**Fix:** Add `shareReplay(1)` to both observables, and optionally `retry(1)`:

```ts
// github.service.ts
private readonly repos$ = this.http.get<RawRepo[]>(url).pipe(
  map(repos => repos.filter(r => !r.fork).map(r => ({ ... }))),
  retry(1),
  shareReplay(1),
);

getRepos(): Observable<GithubRepo[]> {
  return this.repos$;
}
```

Same pattern for `CodewarsService.getStats()`.

---

### 7. ✅ `Projects` component subscribes to the same observable twice

**Done:** `src/app/features/projects/projects.ts:38-57` — `toSignal` only; `AsyncPipe` removed from imports.

**File:** `src/app/features/projects/projects.ts`

`reposState$` and `cwState$` are defined as class-level Observables and subscribed via `AsyncPipe` in the template. They are also converted to signals via `toSignal()` for use in `afterRenderEffect`.
This creates two independent subscriptions per observable — two HTTP requests per observable without `shareReplay`.
With the fix from #6 (`shareReplay`), this becomes two subscriptions to a cached observable (benign but wasteful).

**Fix:** Use only `toSignal` and reference the signals in the template, eliminating `AsyncPipe`:

```ts
readonly reposState = toSignal(this.reposState$, { initialValue: { status: 'loading', data: [] } as ReposState });
readonly cwState = toSignal(this.cwState$, { initialValue: { status: 'loading', data: null } as CodewarsState });
```

Template uses `reposState()` and `cwState()` instead of `reposState$ | async`. Remove `AsyncPipe` from `imports`.

---

### 8. ✅ Google Fonts loaded from external network at startup

**Done (hybrid):** Text fonts (Crimson Pro, Space Grotesk, JetBrains Mono) self-hosted via `@fontsource/*` packages with latin subsets, imported in `src/styles.scss`. Material Symbols still served from Google but subset via `icon_names=` query param (18 used icons) — full self-host woff2 is 3.8 MB, unacceptable bundle cost. Removed `fonts.googleapis.com` preconnect; kept `fonts.gstatic.com` preconnect for the symbols woff2.

> **Update (round 3):** the "hybrid" caveat above is **no longer true**. Item #35 replaced
> the Google-hosted Material Symbols with a 15 kB self-hosted woff2 subset in
> `public/fonts/`, and both `fonts.googleapis.com` and `fonts.gstatic.com` are gone from
> `src/index.html`. There is now **no Google Fonts request at all**. Round 4 #58 added a CI
> guard so a new icon can no longer silently escape that subset.

**File:** `src/index.html`

Three Google Fonts families (Crimson Pro, Space Grotesk, JetBrains Mono) plus Material Symbols are loaded via `<link>` from `fonts.googleapis.com` and `fonts.gstatic.com`.
This adds external DNS resolution + download latency to FCP.
If Google Fonts is slow or blocked (corporate proxies, some regions), the UI degrades noticeably.

**Fix:** Self-host fonts. Download the font files, serve from `/assets/fonts/`, and declare them in `styles.scss` with `@font-face`. Also add `font-display: swap` to each declaration to prevent invisible text during load.

---

## 🟡 Accessibility

### 9. ✅ No `prefers-reduced-motion` support — GSAP animations always run

**Done:** `hero.ts:66`, `about.ts:24`, `skills.ts:82`, `projects.ts:70,90,102`, `contact.ts:39`, `navbar.ts:25` all guard with `prefersReducedMotion()` helper from `animations.ts`.

**Files:** `src/app/features/hero/hero.ts`, `src/app/features/about/about.ts`, `src/app/features/skills/skills.ts`, `src/app/features/projects/projects.ts`, `src/app/features/contact/contact.ts`, `src/app/shared/navbar/navbar.ts`

All GSAP animations fire unconditionally. Users with vestibular disorders who have set `prefers-reduced-motion: reduce` in their OS get the full animated experience, which can cause nausea or disorientation.

**Fix:** Create a utility or check in `animations.ts`, skip animation logic when reduced motion is preferred:

```ts
// animations.ts — add helper:
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
```

```ts
// In each ngAfterViewInit / constructor:
if (!prefersReducedMotion()) {
  // run gsap animations
} else {
  // immediately set final visible state (no gsap.set hidden states)
}
```

For elements that start hidden via `gsap.set(el, { opacity: 0 })`, skip the `gsap.set` entirely when reduced motion is preferred so content is visible without animation.

---

### 10. ✅ Blog post `<mat-spinner>` missing `aria-label` in `blog-post.html`

**Done:** `blog-post.html:9-12` has `role="status"`, `aria-live="polite"`, `aria-label`, and `.sr-only` text.

> **Correction (round 4):** the note below claiming _"The blog-list equivalent does this
> correctly"_ was **wrong** — `blog-list.html` never had those semantics; the round-1 audit
> assumed it did and only fixed `blog-post.html`. Round 4 #41 actually aligned the two.

**File:** `src/app/features/blog/blog-post.html`

The loading spinner in `blog-post.html` renders:

```html
<mat-spinner diameter="38" />
```

No `aria-label`, no `role="status"`, no `aria-live` region, no `.sr-only` text.
The blog-list equivalent does this correctly. Blog post is inconsistent.

**Fix:**

```html
<div class="state-center" role="status" aria-live="polite">
  <mat-spinner diameter="38" [attr.aria-label]="t().blog.loading" />
  <span class="sr-only">{{ t().blog.loading }}</span>
</div>
```

Add `loading` key to `blog` translations in `translations.ts` (it already exists in `labs.loading` — add a blog-specific one or reuse).

---

### 11. ✅ Blog rendered `[innerHTML]` has no focus management on navigation

**Done:** `blog-post.ts:74` calls `article.focus()` via `setTimeout`; `blog-post.html:24` adds `tabindex="-1"`.

**File:** `src/app/features/blog/blog-post.html`

When navigating from `/blog` to `/blog/:slug`, the page content swaps but browser focus remains wherever it was (usually on the clicked link, which is now gone). Screen readers don't announce the new page.

**Fix:** In `BlogPost`, after the post loads (`vm.status === 'ready'`), move focus to the `<article>` or `<h1>`. Set `tabindex="-1"` on the article, call `.focus()` in a `tap` side-effect after `status === 'ready'`:

```ts
tap((vm) => {
  if (vm.status === 'ready') {
    this.applySeo(vm.post!);
    setTimeout(() => {
      this.el.nativeElement.querySelector('article')?.focus();
    }, 0);
  }
});
```

---

## 🔵 SEO

### 12. ✅ `og:url` and `og:type` never updated for blog post pages

**Done:** `blog-post.ts:80-91` `applySeo()` updates `og:url`, `og:type`, canonical link.

**File:** `src/app/features/blog/blog-post.ts` — `applySeo()`

`applySeo()` updates `og:title`, `og:description`, and `og:type` but does not update `og:url`.
The `og:url` in `index.html` is hardcoded as `https://www.j4nn.dev/` and never changes.
Social shares of blog posts show the homepage URL instead of the post URL.

**Fix:** Add `og:url` and canonical link update in `applySeo()`:

```ts
private applySeo(post: BlogPostModel): void {
  const slug = this.route.snapshot.paramMap.get('slug');
  const pageUrl = `https://www.j4nn.dev/blog/${slug}`;
  const pageTitle = `${post.title} | J4nn`;

  this.title.setTitle(pageTitle);
  this.meta.updateTag({ name: 'description', content: post.summary });
  this.meta.updateTag({ property: 'og:title', content: pageTitle });
  this.meta.updateTag({ property: 'og:description', content: post.summary });
  this.meta.updateTag({ property: 'og:type', content: 'article' });
  this.meta.updateTag({ property: 'og:url', content: pageUrl });
  // also update canonical:
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl);
}
```

---

### 13. ✅ `<html lang>` attribute mismatch on initial load for ES users

**Done:** `src/index.html:47-49` — inline script resolves `lang-preference` synchronously pre-bootstrap.

**File:** `src/index.html`, `src/app/core/i18n.service.ts`

`index.html` sets `<html lang="en">` statically.
`I18nService` resolves the initial language and sets `document.documentElement.lang` reactively — but only after Angular bootstraps (after JS executes).
For users with `lang-preference = 'es'` in localStorage, crawlers and screen readers see `lang="en"` on the initial HTML parse.

**Fix:** Apply the same inline script pattern used for the theme, but for language:

```html
<script>
  (function () {
    var saved = localStorage.getItem('lang-preference');
    var lang = saved || (navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en');
    document.documentElement.lang = lang;
  })();
</script>
```

---

### 14. ✅ `sitemap.xml` is static — requires manual update per blog post

**Done:** `scripts/generate-sitemap.ts` + `prebuild` script in `package.json:8,11` auto-generate from `public/blog/index.json`.

**File:** `public/sitemap.xml`

The sitemap hardcodes 4 URLs. Adding a new blog post requires manually editing the XML file, updating the `lastmod` date, and remembering to run a build. Easy to forget.

**Fix:** Add a Node/Bun build script that reads `public/blog/index.json` and generates `public/sitemap.xml` automatically. Add it as a `prebuild` script in `package.json`:

```json
"scripts": {
  "generate:sitemap": "bun scripts/generate-sitemap.ts",
  "prebuild": "bun run generate:sitemap",
  ...
}
```

The script reads `index.json`, builds one `<url>` per post using `publishedAt` as `lastmod`, and writes the file.

---

## ⚙️ Code Quality & Maintainability

### 15. ✅ Usernames hardcoded and duplicated across multiple files

**Done:** `src/app/core/config.ts` exposes `SITE_CONFIG` (github/codewars usernames, urls, email). Consumed by `github.service.ts`, `codewars.service.ts`, `contact.ts`, `blog-post.ts`. Note: `index.html` JSON-LD still hardcodes `https://github.com/J4nnn` — static HTML can't import TS; acceptable.

**Files:**

- `src/app/core/github.service.ts` — `'J4nnn'`
- `src/app/core/codewars.service.ts` — `'J4nn'`
- `src/app/features/contact/contact.ts` — `'https://github.com/J4nnn'` (hardcoded URL)
- `src/index.html` — `"https://github.com/J4nnn"` in JSON-LD

Four places contain the same identity data. A username change requires hunting down all occurrences. Note the subtle inconsistency: `'J4nnn'` (3 n's) in GitHub service vs `'J4nn'` (2 n's) in CodeWars.

**Fix:** Create `src/app/core/config.ts` (or `environment.ts`) with a single source of truth:

```ts
export const SITE_CONFIG = {
  githubUsername: 'J4nnn',
  codewarsUsername: 'J4nn',
  linkedinUrl: 'https://www.linkedin.com/in/j4nn/',
  siteUrl: 'https://www.j4nn.dev',
  email: 'j4nn.dev@gmail.com',
} as const;
```

Import in services and components.

---

### 16. ❌ No `environment.ts` — no dev/prod configuration separation

**Deferred:** no `src/environments/` directory. For a static portfolio with public APIs, dev/prod separation has limited benefit. `SITE_CONFIG` (#15) already centralizes constants. Revisit if a backend/proxy is introduced.

**Files:** All services

API base URLs, usernames, and site URLs are scattered as string literals in service files.
There is no mechanism to switch between a dev mock/proxy and production API, or to enable verbose logging only in development.

**Fix:** Create `src/environments/environment.ts` and `src/environments/environment.prod.ts`. Reference them in `angular.json` under `fileReplacements` for the production build. Move `SITE_CONFIG` and any API base URLs there.

---

### 17. ✅ Hero component uses `querySelector` instead of `@ViewChild`

**Done:** `hero.ts:24-28` declares `@ViewChild` refs for portrait/h1/username/subtitle/actions.

> **Update (round 4):** this fixed **only** `Hero`. `About`, `Skills`, `Projects` and
> `Contact` kept querying the DOM with string selectors until round 4 #46 migrated all four
> to Angular 21 signal queries (`viewChild` / `viewChildren`). Round 4 #57 then fixed a
> related type hole the new lint exposed: `inject(ElementRef<HTMLElement>)` is an
> _instantiation expression_, not a generic call, so `.nativeElement` was silently `any`
> across six components. The correct form is `inject<ElementRef<HTMLElement>>(ElementRef)`.

**File:** `src/app/features/hero/hero.ts`

`ngAfterViewInit` queries 5 DOM elements with `querySelector` using CSS class selectors:

```ts
const portrait = root.querySelector('.portrait') as HTMLElement;
const h1 = root.querySelector('h1') as HTMLElement;
// ...
```

These casts are unsafe — if the template changes a class name or element type, it silently returns `null` and GSAP receives `null` targets (no error, no animation).

**Fix:** Use `@ViewChild` with template reference variables:

```ts
@ViewChild('portrait') portraitRef!: ElementRef<HTMLElement>;
@ViewChild('heroH1')   h1Ref!: ElementRef<HTMLElement>;
```

```html
<div class="portrait" #portrait>
  <h1 #heroH1></h1>
</div>
```

Gives compile-time type safety and refactoring support.

---

### 18. ✅ `animateOnScroll` utility couples `main.ts` global registration

**Done:** `animations.ts:4` self-registers `ScrollTrigger`.

**File:** `src/app/core/animations.ts`

`animateOnScroll` uses `ScrollTrigger` but does not register the plugin itself. It relies on `gsap.registerPlugin(ScrollTrigger)` being called in `src/main.ts`. If `animations.ts` is ever moved to another project or the `main.ts` registration is removed, it silently produces no animations without any error.

**Fix:** Register inside the utility, or guard with a check:

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger); // idempotent — safe to call multiple times

export function animateOnScroll(...) { ... }
```

GSAP's `registerPlugin` is idempotent — calling it multiple times causes no issues.

---

### 19. ✅ Contact links duplicated from service data

**Done:** `contact.ts:28-30` sources URLs from `SITE_CONFIG`.

**File:** `src/app/features/contact/contact.ts`

```ts
readonly links: ReadonlyArray<ContactLink> = [
  { label: 'GitHub', icon: 'code', href: 'https://github.com/J4nnn' },
  ...
];
```

The GitHub URL `https://github.com/J4nnn` is also constructed in `github.service.ts` via `html_url` from the API, and appears in `index.html` JSON-LD. Three separate string literals for the same URL.

**Fix:** Source from `SITE_CONFIG` (see #15).

---

### 20. ✅ Test coverage is minimal — only 1 smoke test exists

> **Update (round 4):** the "17/17 tests" figure below is superseded — the suite is now
> **53 tests across 11 files**. Round 4 added specs for `GithubService`, `CodewarsService`,
> `RouteTransitionService`, `SectionNavService`, `BlogPost` (the language-siloed prev/next
> regression from #29), `Projects` and `toCanonicalUrl`. The paragraph below explaining why
> RouteTransitionService and SectionNavService were _intentionally not covered_ no longer
> applies — they are covered now.

**Done (focused):** Added unit specs for the highest-value pure logic:

- `blog.service.spec.ts` — `stripLeadingH1`, `estimateReadingTime`, `renderMarkdown` (HTML output + DOMPurify XSS strip).
- `i18n.service.spec.ts` — `resolveInitialLang` localStorage priority, navigator-language fallback, invalid-value rejection, `toggle`.
- `theme.service.spec.ts` — initial signal from `data-theme`, `toggle`, effect persists to localStorage + DOM attribute.

Also added `src/test-setup.ts` (jsdom polyfills for `window.matchMedia` and `IntersectionObserver` — required so `animations.ts` and `SectionNavService` don't crash at module load) and wired it via `architect.test.options.setupFiles` in `angular.json`. 17/17 tests pass. RouteTransitionService, SectionNavService, and component templates are intentionally not covered — they require heavier DOM/timer/router fixtures and offer lower value for a portfolio.

**File:** `src/app/app.spec.ts`

The entire test suite consists of one test: checking that `App` component instantiates. No service logic, no component behavior, no routing, no i18n, no animation cleanup is tested.

**Priority areas to add tests:**

- `BlogService` — `stripLeadingH1`, `estimateReadingTime`, `renderMarkdown`, `getPostsByLang` filter logic
- `I18nService` — `resolveInitialLang` (localStorage priority, browser language fallback), `toggle`
- `ThemeService` — signal updates, localStorage persistence
- `RouteTransitionService` — fragment-only navigation is ignored, minimum visible time logic
- `SectionNavService` — `scrollTo` / `scrollToId` boundary conditions

---

## 🟢 UX / Features

### 21. ✅ No 404 page — wildcard redirects silently to home

**Done:** `app.routes.ts:16-19` — `**` lazy-loads `NotFound` from `src/app/features/not-found/`.

**File:** `src/app/app.routes.ts`

```ts
{ path: '**', redirectTo: '' }
```

Any invalid URL silently redirects to `/` with no feedback. The user has no indication their URL was wrong. HTTP status is 200 (client-side routing), which also impacts SEO for broken links.

**Fix:** Create a dedicated `NotFound` component, use it as the wildcard route:

```ts
{ path: '**', loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFound) }
```

The component should render a clear message, a back-to-home link, and optionally set `<title>404 | J4nn`.

---

### 22. ✅ No prev/next post navigation in `BlogPost`

**Done:** `blog-post.ts:56-62` computes `prev`/`next` from sorted list; `blog-post.html:45-64` renders nav links.

**File:** `src/app/features/blog/blog-post.ts`

After reading a post, there is no way to navigate to the next or previous post without going back to the list. `BlogService.getPosts()` already returns a sorted array — prev/next indices are trivial to derive.

**Fix:** In `vm$` pipeline, after the post is found, also compute neighbours:

```ts
switchMap((slug) =>
  this.blog.getPosts().pipe(
    map((posts) => {
      const i = posts.findIndex((p) => p.slug === slug);
      return {
        post: posts[i],
        prev: posts[i + 1] ?? null,
        next: posts[i - 1] ?? null,
      };
    }),
  ),
);
```

Render prev/next links in the template below the article content.

---

### 23. ✅ Blog posts language-siloed — no fallback for empty language

**Done:** `blog-list.ts:31-32` — `getPostsByLang(lang)` falls back to `getPosts()` when empty.

**Files:** `src/app/core/blog.service.ts`, `public/blog/index.json`

Posts have a hard `lang` field. If a user switches to Spanish and there are no Spanish posts (or vice versa), they see the empty state. There is no fallback to show posts from the other language.

**Fix options (pick one):**

1. **Fallback:** If `getPostsByLang('es')` returns empty, fall back to `getPosts()` with a notice.
2. **Mark posts as multilingual:** Add `lang: 'both'` as a valid value.
3. **Separate `translations` per post:** Allow a post to have `[{ lang: 'en', slug: 'foo-en' }, { lang: 'es', slug: 'foo-es' }]` to cross-link translations.

---

### 24. ✅ Navbar has no active state for `/blog` route

**Done:** `navbar.html:11,13` use `routerLinkActive="active-link"` on both desktop and mobile blog links.

**File:** `src/app/shared/navbar/navbar.ts` / `navbar.html`

The navbar shows blog as a regular link with no active visual indicator when the user is on `/blog` or `/blog/:slug`. All other sections (About, Skills, etc.) are home-page anchors tracked by `SectionNavService`, but the blog route has no equivalent.

**Fix:** Use Angular's `routerLinkActive` directive on the blog nav link:

```html
<a mat-button routerLink="/blog" routerLinkActive="active-link">Blog</a>
```

Define `.active-link` style in `navbar.scss`.

---

### 25. ✅ No pre-commit formatting enforcement

**Done:** `husky` + `lint-staged` installed; `.husky/pre-commit` runs `bunx lint-staged`; `lint-staged` config in `package.json` runs `prettier --write` on staged `src/**/*.{ts,html,scss}` files. Repo baseline reformatted in separate commit so future commits stay clean.

**Files:** `.prettierrc`, `package.json`

Prettier is installed and configured (`.prettierrc` exists) but no pre-commit hook runs it. Developers can commit unformatted code. No `lint` or `format:check` script in `package.json`.

**Fix:**

```json
"scripts": {
  "format": "prettier --write \"src/**/*.{ts,html,scss}\"",
  "format:check": "prettier --check \"src/**/*.{ts,html,scss}\"",
  ...
}
```

Optionally add `lint-staged` + `husky` for a pre-commit hook, or rely on CI.

---

## Summary Table

| #   | Status | Area       | Item                                                                           |
| --- | ------ | ---------- | ------------------------------------------------------------------------------ |
| 1   | ✅     | 🔴 Bug     | Double scroll in `scrollToId`                                                  |
| 2   | ✅     | 🔴 Bug     | `marked.parse` type unsafe                                                     |
| 3   | ✅     | 🔴 Bug     | Hero typing ignores lang change                                                |
| 4   | ✅     | 🔴 Bug     | All blog cards use same cover image                                            |
| 5   | ✅     | 🟠 Perf    | `BlogService.getPosts()` no cache                                              |
| 6   | ✅     | 🟠 Perf    | GitHub / CodeWars no cache, no retry                                           |
| 7   | ✅     | 🟠 Perf    | `Projects` double subscription                                                 |
| 8   | ✅     | 🟠 Perf    | Google Fonts from external network (fully self-hosted since round 3 #35)       |
| 9   | ✅     | 🟡 A11y    | No `prefers-reduced-motion` support                                            |
| 10  | ✅     | 🟡 A11y    | Blog post spinner missing `aria-label`                                         |
| 11  | ✅     | 🟡 A11y    | No focus management on post navigation                                         |
| 12  | ✅     | 🔵 SEO     | `og:url` never updated on blog posts                                           |
| 13  | ✅     | 🔵 SEO     | `<html lang>` mismatch on initial load                                         |
| 14  | ✅     | 🔵 SEO     | Static `sitemap.xml` — manual per post                                         |
| 15  | ✅     | ⚙️ Quality | Usernames hardcoded + duplicated (JSON-LD still inline)                        |
| 16  | ❌     | ⚙️ Quality | No `environment.ts`                                                            |
| 17  | ✅     | ⚙️ Quality | `querySelector` instead of `@ViewChild`                                        |
| 18  | ✅     | ⚙️ Quality | `animateOnScroll` depends on global plugin registration                        |
| 19  | ✅     | ⚙️ Quality | Contact links duplicated from services                                         |
| 20  | ✅     | ⚙️ Quality | 1 smoke test — no real coverage (now **53 tests**, 11 files — see round 4 #56) |
| 21  | ✅     | 🟢 UX      | No 404 page                                                                    |
| 22  | ✅     | 🟢 UX      | No prev/next post navigation                                                   |
| 23  | ✅     | 🟢 UX      | Blog posts language-siloed, no fallback                                        |
| 24  | ✅     | 🟢 UX      | No active state on blog nav link                                               |
| 25  | ✅     | 🟢 DX      | No pre-commit formatting enforcement                                           |

---

## Round 2 (2026-06-09)

### 26. ✅ Broken/incomplete translations from in-progress rewording

**Done:** `src/app/core/translations.ts`

The working-tree edit rebranding the hero/about copy (dropping "Frontend Developer") was left half-finished:

- ES `about.p1` was truncated mid-sentence: `'Soy estudiante de Ingeniería de Sistemas en'`.
- EN `hero.contactMe` was `'Reach me out'` (ungrammatical) — now `'Get in touch'`.
- ES `hero.subtitle` still said `'… & Desarrollador Frontend'` while EN had dropped it — now mirrored.
- EN `about.p1`/`p2` repeated Angular and "this site" twice — deduplicated; ES mirrors EN.

### 27. ✅ Stale SEO meta after leaving a blog post

**Done:** `src/app/app.ts`, `src/app/app.routes.ts`, `src/app/features/not-found/not-found.ts`, `src/app/core/config.ts`

`BlogPost.applySeo()` rewrites `<title>`, `description`, `og:*`, and the canonical link — but nothing ever restored them. After reading a post, the homepage kept the post's title, description, and a canonical URL pointing at the post.

- Routes now declare `title` (`/`, `/blog`, 404) via Angular's built-in `TitleStrategy`; `NotFound`'s manual `Title` injection removed.
- `App` subscribes to `NavigationEnd` and restores default `description`/`og:*`/canonical on every non-post route. Blog posts keep owning their own tags.
- `SITE_CONFIG` gained `siteName` and `defaultDescription` as the single source for the defaults.

### 28. ✅ `index.html` branding out of sync + missing preconnect

**Done:** `src/index.html`

- Meta/OG/Twitter descriptions and JSON-LD `jobTitle` still said "Frontend Developer" after the copy rebrand — aligned with the new positioning.
- Material Symbols CSS loads from `fonts.googleapis.com` but only `fonts.gstatic.com` had a preconnect — added the missing one.

---

## Round 3 (2026-06-09) — feature batch on `dev`

### 29. ✅ Prev/next post navigation crossed languages

**Done:** `blog-post.ts` — neighbors filtered to `post.lang` before indexing.
Reported by Janer: the only English post linked to the Spanish one as "previous".

### 30. ✅ Prerendering (SSG) for all routes

**Done:** `outputMode: static` + `@angular/ssr`; `/`, `/blog`, and every post (slugs from `index.json` via `getPrerenderParams`) emit real HTML at build time, so social crawlers finally see post-specific og/canonical tags. No client hydration on purpose — the browser re-bootstraps with the visitor's language and animations, avoiding i18n hydration-mismatch noise. Server-safety guards added across services/components (localStorage, IntersectionObserver, GSAP, timers, DOMPurify, external API fetches). Unknown URLs fall back to `index.csr.html` via `vercel.json` rewrite.

### 31. ✅ CI workflow

**Done:** `.github/workflows/ci.yml` — bun install, `format:check`, `test`, `build` on push to main/dev and PRs.

### 32. ✅ 404 page translated

**Done:** `notFound` keys in `translations.ts`; `NotFound` uses `t()`.

### 33. ✅ Per-post OG image

**Done:** optional `coverImage` in `index.json` metadata → `og:image`/`twitter:image` per post, hero.webp fallback, default restored on non-post routes.

### 34. ✅ RSS feed

**Done:** `scripts/generate-seo-files.ts` (renamed from `generate-sitemap.ts`) emits `public/feed.xml` (RSS 2.0) alongside the sitemap at prebuild; advertised via `<link rel="alternate">`.

### 35. ✅ Material Symbols self-hosted

**Done:** 15 kB woff2 subset of the 18 used icons (variable axes kept) at `public/fonts/`, replacing the Google Fonts request entirely. The font uses `rlig`/`rclt` (not `liga`) and naive subsetting balloons via layout closure — `scripts/subset-icons.py` resolves each icon's ligature glyph and subsets with `--no-layout-closure`. Re-run it when adding icons.

### 36. ✅ Cross-linked post translations

**Done:** optional `translationSlug` in `index.json`; post header links to the same article in the other language, labelled in the target language.

> **Update (round 4):** the _code path_ works, but **no post in `index.json` actually sets
> `translationSlug`** — the two existing posts are unrelated articles, not translations of
> each other. So the cross-link never renders today, and the `hreflang` sitemap annotations
> added in round 4 #49 are correctly emitted but currently a no-op. Both light up for free
> the first time a genuine translation pair is published.

---

## Round 4 (2026-09-03) — `PROPOSED_IMPROVEMENTS.md` implemented

All 22 proposals from `PROPOSED_IMPROVEMENTS.md` landed, plus 4 follow-ups that fell out of
the work. Executed as 14 orchestrated agent tasks (Claude Sonnet + Antigravity/Gemini 3.8
Flash) on `dev`, one commit per task, partitioned by file ownership so parallel workers never
touched the same file.

**Verification at the end of the round:** `format:check` ✅ · `lint` ✅ (new) · `test` 53/53 ✅
· `check:icons` ✅ (new) · `build` ✅ with 4 prerendered routes. Initial bundle 632.09 kB raw /
156.80 kB transfer — essentially unchanged despite adding highlight.js, which is confined to
the lazy blog chunks.

### Bugs & user traps

### 37. ✅ `SectionNavService.activeIndex` was computed but never read

`IntersectionObserver` ran on every scroll and threw the result away; the `#about`/`#skills`/
`#projects`/`#contact` nav links never highlighted. Navbar now binds `.active-link` +
`aria-current="location"` from the service's new `activeId` computed (no magic indices), gated
on being on the home route. `scrollToId` also picked up a server guard and 5 unit tests.

### 38. ✅ Desktop scroll-jacking on tall sections

`html { scroll-snap-type: y mandatory }` trapped the viewport inside `#projects`, which
exceeds viewport height once the repo grid renders. Desktop now uses `y proximity`, matching
what mobile already did; the redundant `@media` override was removed.

### 39. ✅ Four `TODO(es)` Spanish placeholders shipped as English

`hero.subtitle`, `about.p1`, `about.p2` and `contact.lead` were English text sitting in the
`es` dictionary. Replaced with natural Latin-American Spanish mirroring the current English.

### 40. ✅ Hardcoded English strings in templates

The theme-toggle `aria-label` in `navbar.html` and `aria-label="Loading page"` in
`route-transition.html` violated the "no user-visible string in a template" invariant. Both
are now translated keys. A later task found and fixed a third (`aria-label="Post navigation"`
in `blog-post.html`).

### 41. ✅ `blog-list.html` loading spinner had no a11y semantics

Now matches `blog-post.html`: `role="status"`, `aria-live="polite"`, `aria-label` and
`.sr-only` text. See the correction on round-1 item #10 — the original audit wrongly assumed
this file was already correct.

### 42. ✅ Hero image preloaded with a relative path

`href="hero.webp"` resolved against the current directory, so a deep path served via
`index.csr.html` fetched a 404. Now `/hero.webp`; the favicon preload had the same bug.

### Performance & resilience

### 43. ✅ GitHub/Codewars had no cross-refresh cache and no fallback

`shareReplay(1)` only survived the SPA session, so every refresh hit the anonymous GitHub API
(60 req/hour **per IP** — trivially exhausted on shared campus/office WiFi, after which Labs
rendered a bare error box). Added `session-cache.ts` (SSR-safe, try/catch-wrapped, 30 min
TTL) storing the already-mapped shape, plus a curated `FALLBACK_REPOS` /
`FALLBACK_CODEWARS_STATS` in `config.ts` verified against the live APIs. A rate-limited
visitor now sees real repositories. The UI distinguishes the two: a new `'fallback'` status
renders the cards normally with a subtle translated "cached selection" note (#54).

### 44. ✅ Codewars rank badge invisible in light theme

Rank colors were hex literals in `codewars.service.ts` applied as inline `[style.color]`.
A "black" belt rendered `#e5e7eb` on a near-white surface — **1.1:1**, effectively invisible.
The service now emits a rank _name_; `projects.scss` owns the colors per theme. All six ranks
clear WCAG AA in both themes (lowest is red at 6.14:1).

### 45. ✅ Blog code blocks unhighlighted — and the markdown CSS was dead

Added `marked-highlight` + `highlight.js/lib/core` with 9 languages registered individually.
**While doing so, found that `blog-post.scss`'s entire `.content` block never applied**:
Angular's emulated encapsulation rewrites `.content pre` to `.content pre[_ngcontent-x]`, and
`[innerHTML]`-injected nodes never receive that attribute — so the markdown font, padding and
code-block background had silently never worked. Rescoped under `:host ::ng-deep`.
Highlight.js stays out of the initial bundle (verified by grepping the eager chunks).

### Architecture

### 46. ✅ `querySelector` replaced with Angular 21 signal queries

`About`, `Skills`, `Projects` and `Contact` migrated to `viewChild`/`viewChildren` with
template refs. `Projects` reads them inside the existing `afterRenderEffect` so async-rendered
cards still animate. See the update on round-1 item #17.

### 47. ✅ `SITE_CONFIG` unified with the prebuild SEO scripts

`scripts/generate-seo-files.ts` imports `SITE_CONFIG` (bun runs TS natively) instead of
duplicating `BASE_URL` and channel metadata.

### 48. ✅ Canonical URL drift

Added `toCanonicalUrl()` to `config.ts` (strips hash/query/trailing slash) and routed
`app.ts` and `BlogPost.applySeo` through it, so canonical and `og:url` are formatted
identically everywhere. Covered by `config.spec.ts`.

### SEO & syndication

### 49. ✅ `BlogPosting`/`TechArticle` JSON-LD on post pages

`applySeo` now injects a stable-id `TechArticle` node (headline, description, datePublished,
author, url, image, inLanguage) that `app.ts` removes when navigating off a `/blog/` route, so
the homepage never keeps a stale article node.

### 50. ✅ `hreflang` annotations in `sitemap.xml`

`<xhtml:link rel="alternate">` pairs (plus `x-default`) emitted for posts with a
`translationSlug`, skipping unresolvable slugs. Currently dormant — see the update on #36.

### 51. ✅ RSS feed enrichment

Per-item `<category>` from `tags`, `<dc:creator>`, and per-item `xml:lang` replacing a feed
that hardcoded `<language>en</language>` while carrying Spanish posts.

### 52. ✅ Branded social share image

A shared post previewed as a portrait photo of Janer with no cue about the topic.
`scripts/generate-og.ts` renders `public/og-default.png` (1200×630, ~97 kB) from
`SITE_CONFIG` via `@resvg/resvg-js`. `SITE_CONFIG.defaultOgImage` is now the single source for
the fallback in both `app.ts` and `blog-post.ts`. Also fixed `twitter:card`, which was
`summary` and would have cropped the new wide banner away entirely.
Scoped deliberately to one static banner, not per-post generation — the site is a static
prerender with no backend, and per-post rendering is more machinery than a 2-post blog needs.
Note: `Crimson Pro` does not render under resvg on this host, so the banner uses Space
Grotesk (also a genuine site font) rather than silently falling back to a default sans.

### Accessibility

### 53. ✅ Skip link, external-link announcements, prev/next context

Added the WCAG 2.4.1 skip link, `.sr-only` "opens in a new tab" announcements on every
`target="_blank"` link with `aria-hidden` on the decorative icons, and contextual
"Previous post: …" / "Next post: …" labels. All strings translated in both languages.

**Caveat worth recording:** `PROPOSED_IMPROVEMENTS.md` #17 claimed the site had _no_ skip-link
mechanism. That was **stale** — `app.scss` already had a working `.skip-link` rule from commit
`fef020e`, undocumented in this log. The fix initially added a second, conflicting mechanism
(a global `.sr-only:focus` override that would have made _every_ `.sr-only` element visible on
focus). Caught in review and reverted in #55.

### Tooling

### 56. ✅ Test coverage expanded — 17 → 53 tests

Specs added for `GithubService`, `CodewarsService`, `RouteTransitionService`,
`SectionNavService`, `BlogPost`, `Projects` and `toCanonicalUrl`. See the update on #20.

### 57. ✅ ESLint + `angular-eslint` in CI

Flat config with type-aware linting for `src/**/*.ts`, template + a11y rules for `*.html`, and
`eslint-config-prettier` last so the two never fight. CI order is now
`format:check → lint → test → check:icons → build`.

**It immediately paid for itself:** it found a real repo-wide type hole where
`inject(ElementRef<HTMLElement>)` — an _instantiation expression_, not a generic call —
silently resolved `.nativeElement` to `any`, defeating type checking on every DOM/GSAP call in
six components. Correct form: `inject<ElementRef<HTMLElement>>(ElementRef)`. Also fixed two
redundant type assertions and an untyped `viewChildren(..., { read: ElementRef })`.
Deliberately left off: the component/directive class-suffix rules, since every class here is a
bare name by design (matching Angular's own v20+ guidance).

### 58. ✅ Icon subset verified in CI

`scripts/check-icons.ts` (zero dependencies) parses `ICONS` out of `subset-icons.py` and
checks every `<mat-icon>` usage across `src/**/*.{html,ts}` — literal content, ternary
interpolations, and `.ts`-array-backed bindings — reporting anything genuinely dynamic as
_unverifiable_ rather than ignoring it. Currently 27 usages across 55 files, all present.
Previously, adding an icon without re-running the subset script rendered the literal ligature
text in production with nothing to catch it.

### Follow-ups closed within the round

- **#54** — surfaced the `'fallback'` state in the Labs UI (#43), including updating the GSAP
  status gates so fallback cards actually animate instead of sticking at `opacity: 0`.
  This task also caught that `viewChildren` on a `mat-card` needs `{ read: ElementRef }`,
  a latent runtime bug in the #46 migration.
- **#55** — de-duplicated the skip-link mechanism (see #53).

---

## Still open

**#16 — no `environment.ts`.** Unchanged and still deliberate: for a static portfolio with
public APIs, dev/prod separation has limited benefit, and `SITE_CONFIG` centralizes the
constants. Revisit if a backend or proxy is introduced.
