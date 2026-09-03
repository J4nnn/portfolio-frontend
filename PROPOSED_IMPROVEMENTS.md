# Proposed Improvements for Portfolio Frontend (`j4nn.dev`)

This document provides a comprehensive technical audit and improvement proposal for the portfolio and blog of Janer Vega ([`j4nn.dev`](https://www.j4nn.dev)). It builds upon the previous 36 completed improvements documented in [Improvements.md](file:///home/janer/Projects/portfolio-frontend/Improvements.md).

Each proposal details the **current problem**, the **concrete solution**, and **why that would be better** (performance, user experience, accessibility, SEO, or maintainability).

---

## Quick Summary & Prioritization Matrix

| # | Priority | Area | Proposal | Effort | Impact |
|---|----------|------|----------|--------|--------|
| **1** | 🔴 High | 🐞 Bug / UX | Connect `SectionNavService.activeIndex` to Navbar Section Links | Low | High |
| **2** | 🔴 High | 🐞 Bug / UX | Fix Desktop Scroll-Jacking on Tall Content (`scroll-snap-type: y mandatory`) | Low | High |
| **3** | 🔴 High | 🌐 i18n | Complete Missing Spanish Translations (`TODO(es)` Placeholders) | Low | High |
| **4** | 🔴 High | ♿ a11y / i18n | Eliminate Hardcoded English Strings in Templates (`navbar`, `route-transition`) | Low | Medium |
| **5** | 🔴 High | ♿ a11y | Add Missing Accessibility Attributes to Blog List Loading Spinner | Low | Medium |
| **6** | 🔴 High | ⚡ Perf / Bug | Fix Relative Path in Preload Hero Image in `index.html` | Low | Low |
| **7** | 🟠 Medium-High | 🛡️ Resilience | Cache GitHub/Codewars in `sessionStorage` & Add Offline Curated Fallback | Medium | High |
| **8** | 🟠 Medium-High | ♿ a11y / UI | Fix Codewars Rank Badge Contrast Failure in Light Theme | Low | Medium |
| **9** | 🟠 Medium-High | 🎨 Feature | Add Syntax Highlighting to Markdown Blog Code Blocks | Medium | High |
| **10** | 🟡 Medium | 🏗️ Architecture | Replace Fragile `querySelector` Calls with Angular 21 Signal Queries (`viewChild`) | Medium | Medium |
| **11** | 🟡 Medium | 🏗️ Architecture | Unify `SITE_CONFIG` between Runtime Code and Prebuild SEO Scripts | Low | Medium |
| **12** | 🟡 Medium | 🔍 SEO | Strict URL Canonicalization Helper to Prevent Trailing Slash Drift | Low | Medium |
| **13** | 🔵 Medium | 🔍 SEO | Add `BlogPosting` JSON-LD Structured Data to Blog Post Pages | Low | High |
| **14** | 🔵 Medium | 🔍 SEO | Add Multilingual `xhtml:link hreflang` Annotations to `sitemap.xml` | Low | Medium |
| **15** | 🔵 Medium | 📡 RSS | Enrich RSS Feed with Categories, Authorship & Language Handling | Low | Medium |
| **16** | 🔵 Medium | 🎨 Social | Dynamic/Branded Open Graph Social Cards for Blog Posts | Medium | Medium |
| **17** | 🟢 Polish | ♿ a11y | Add "Skip to Main Content" Link (WCAG 2.4.1) | Low | Medium |
| **18** | 🟢 Polish | ♿ a11y | Accessible Announcements for `target="_blank"` External Links | Low | Low |
| **19** | 🟢 Polish | ♿ a11y | Contextual Screen Reader Labels for Prev/Next Post Links | Low | Low |
| **20** | ⚙️ Tooling | 🧪 Testing | Expand Unit Test Coverage to Services and Components | Medium | High |
| **21** | ⚙️ Tooling | 🧹 Quality | Add ESLint and `@angular-eslint` to CI Workflow | Medium | Medium |
| **22** | ⚙️ Tooling | 🤖 CI | Automated Icon Subset Verification in CI | Low | Medium |

---

## 🔴 High Priority: Bugs, Regressions & User Traps

### 1. Connect `SectionNavService.activeIndex` to Navbar Section Links

- **Current State:**
  [src/app/core/section-nav.service.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/section-nav.service.ts) sets up an `IntersectionObserver` across all 5 sections (`hero`, `about`, `skills`, `projects`, `contact`) and continuously calculates and updates the `activeIndex` signal on scroll. [Home](file:///home/janer/Projects/portfolio-frontend/src/app/features/home/home.ts) initializes this observer in `ngAfterViewInit` and tears it down in `ngOnDestroy`.
  However, **no component in the entire project reads `activeIndex`**.
  Meanwhile, [src/app/shared/navbar/navbar.html](file:///home/janer/Projects/portfolio-frontend/src/app/shared/navbar/navbar.html) uses `routerLinkActive="active-link"` only for `/blog`. The section navigation links (`#about`, `#skills`, `#projects`, `#contact`) never highlight as the user scrolls through the single-page home layout.
- **Proposed Change:**
  1. Inject `SectionNavService` into [Navbar](file:///home/janer/Projects/portfolio-frontend/src/app/shared/navbar/navbar.ts).
  2. Bind `.active-link` to each section nav link when on the home page (e.g. `[class.active-link]="isHome() && sectionNav.activeIndex() === 1"` for `#about`).
  3. Add `aria-current="true"` or relevant accessibility state to the active link.
- **Why That Would Be Better:**
  - **Zero Wasted Overhead:** Eliminates dead computation. The `IntersectionObserver` that is already firing on every scroll now provides tangible user value instead of discarding its results.
  - **Intuitive Orientation:** When a visitor scrolls down through About, Skills, Labs, and Contact, the top navigation immediately highlights their current location, providing spatial feedback typical of polished portfolios.

---

### 2. Fix Desktop Scroll-Jacking on Tall Sections (`scroll-snap-type: y mandatory`)

- **Current State:**
  In [src/styles.scss](file:///home/janer/Projects/portfolio-frontend/src/styles.scss#L183):
  ```scss
  html {
    scroll-behavior: smooth;
    scroll-snap-type: y mandatory;
    scroll-padding-top: 64px;
    font-size: 18px;

    @media (max-width: 768px) {
      font-size: 16px;
      scroll-snap-type: y proximity;
    }
  }
  ```
  Every section sets `scroll-snap-align: start`. The `#projects` (Labs) section renders the Codewars summary card plus a responsive grid of GitHub repositories. Depending on screen width and repository count, `#projects` easily exceeds 1200px in height.
  On standard desktop/laptop displays (e.g., 1080p monitors with ~700–800px effective viewport height), `scroll-snap-type: y mandatory` causes severe "scroll-jacking": when a user tries to scroll down to inspect repositories in the middle or bottom of the grid, the browser forcibly snaps either back to the top of `#projects` or jumps down into `#contact`. Users cannot comfortably inspect the content.
- **Proposed Change:**
  Use `scroll-snap-type: y proximity;` on desktop as well, or remove `scroll-snap-align: start` on sections that exceed viewport height (`min-height: 100vh` vs tall content).
  ```scss
  html {
    scroll-behavior: smooth;
    scroll-snap-type: y proximity;
    scroll-padding-top: 64px;
    font-size: 18px;
  }
  ```
- **Why That Would Be Better:**
  - **Eliminates Scroll Frustration:** Users can freely stop scrolling anywhere within large sections without the viewport forcefully snapping away from the cards they are reading.
  - **Preserves Alignment:** `proximity` still gently guides the viewport to the section top when scrolling lands near it, without trapping the user.

---

### 3. Complete Missing Spanish Translations (`TODO(es)` Placeholders)

- **Current State:**
  In [src/app/core/translations.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/translations.ts#L155-L192), four major copy items in the Spanish dictionary (`es`) are left as English text marked with `// TODO(es): pending Spanish — English placeholder.`:
  1. `hero.subtitle` (line 156): English placeholder.
  2. `about.p1` (line 164): English text detailing the thesis with CALUMET and COMA Drive module.
  3. `about.p2` (line 165): English text detailing part-time frontend/QA work, C++ `std::`, and Fedora.
  4. `contact.lead` (line 191): English text detailing contact preferences.
- **Proposed Change:**
  Provide authentic, natural Spanish copy mirroring the updated English narrative:
  ```ts
  hero: {
    greeting: 'Hola, soy',
    username: '@J4nn',
    subtitle: 'Estudiante de Ingeniería de Sistemas en la UIS, trabajando cerca del punto de encuentro entre sistemas y web.',
    viewWork: 'Ver mi trabajo',
    contactMe: 'Contáctame',
  },
  about: {
    title: 'Sobre mí',
    p1: 'Soy estudiante de Ingeniería de Sistemas en la UIS en Bucaramanga, graduándome en 2027. Realizo mi tesis con el grupo de investigación CALUMET: diseñando el módulo Drive para COMA, su plataforma de comunidad académica. Es la capa orientada al usuario sobre un módulo de almacenamiento existente — subidas, navegación, roles y permisos —, parte de una reconstrucción que reemplaza un sistema legado en JSP por un monolito modular. Está en fase de diseño: planteamiento del problema y arquitectura, aún sin implementación.',
    p2: 'A la par de la carrera trabajo a tiempo parcial como desarrollador frontend y asistente de QA. Me gusta entender las capas sobre las que construyo — en mi C++ siempre escribo std:: porque quiero saber de dónde viene cada nombre. Sistema principal: Fedora.',
  },
  contact: {
    title: 'Contacto',
    lead: 'Abierto a pasantías y nuevas oportunidades. Sin formularios ni rodeos — un correo basta.',
  },
  ```
- **Why That Would Be Better:**
  - **Full Bilingual Integrity:** Recruiters and visitors from Latin America and Spain currently see half the portfolio in English when toggling Spanish. Completing the copy makes the bilingual feature genuine and professional.

---

### 4. Eliminate Hardcoded English Strings in Templates

- **Current State:**
  In [CLAUDE.md](file:///home/janer/Projects/portfolio-frontend/CLAUDE.md#L81):
  > *"i18n. No user-visible string lives in a template. Add the key to the Translations interface first — that makes TypeScript force you to fill in both en and es."*
  
  Yet multiple template files violate this invariant with hardcoded English strings:
  1. [src/app/shared/navbar/navbar.html:35](file:///home/janer/Projects/portfolio-frontend/src/app/shared/navbar/navbar.html#L35):
     ```html
     [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
     ```
  2. [src/app/shared/route-transition/route-transition.html:2](file:///home/janer/Projects/portfolio-frontend/src/app/shared/route-transition/route-transition.html#L2):
     ```html
     <div class="route-transition" role="status" aria-live="polite" aria-label="Loading page">
     ```
- **Proposed Change:**
  Add the keys to `Translations` in [translations.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/translations.ts):
  ```ts
  navbar: {
    // ...
    switchToLight: string;
    switchToDark: string;
  };
  routeTransition: {
    loadingPage: string;
  };
  ```
  Provide both `en` and `es` strings and bind via `t().navbar.switchToLight`, etc.
- **Why That Would Be Better:**
  - **Enforces Stated Invariant:** Guarantees zero unlocalized strings exist in the UI.
  - **Screen Reader Parity:** Spanish screen-reader users hear translated accessible descriptions when toggling themes or waiting for route transitions.

---

### 5. Add Missing Accessibility Semantics to Blog List Loading Spinner

- **Current State:**
  In [src/app/features/blog/blog-list.html:8-12](file:///home/janer/Projects/portfolio-frontend/src/app/features/blog/blog-list.html#L8-L12):
  ```html
  @if (vm.status === 'loading') {
    <div class="state-center">
      <mat-spinner diameter="38" />
    </div>
  }
  ```
  In item #10 of `Improvements.md`, `blog-post.html` was updated to include `role="status"`, `aria-live="polite"`, `[attr.aria-label]="t().blog.loading"`, and `<span class="sr-only">{{ t().blog.loading }}</span>`. The audit assumed `blog-list` was already doing this, but `blog-list.html` was never updated.
- **Proposed Change:**
  Align `blog-list.html` with `blog-post.html`:
  ```html
  @if (vm.status === 'loading') {
    <div class="state-center" role="status" aria-live="polite">
      <mat-spinner diameter="38" [attr.aria-label]="t().blog.loading" />
      <span class="sr-only">{{ t().blog.loading }}</span>
    </div>
  }
  ```
- **Why That Would Be Better:**
  - Screen reader users navigating to `/blog` are immediately informed that content is loading rather than encountering a silent empty container.

---

### 6. Fix Relative Path in Preload Hero Image in `index.html`

- **Current State:**
  In [src/index.html:70](file:///home/janer/Projects/portfolio-frontend/src/index.html#L70):
  ```html
  <link rel="preload" as="image" href="hero.webp" type="image/webp" fetchpriority="high" />
  ```
  Notice that `href="hero.webp"` lacks a leading slash, whereas font preloads on line 74 use `/fonts/...`.
  When a user directly visits a sub-route (e.g. `j4nn.dev/blog` or client-side fallback `index.csr.html` under deep paths), relative `hero.webp` attempts to fetch from `/blog/hero.webp`, resulting in an unnecessary 404 network request.
- **Proposed Change:**
  Change to an absolute path:
  ```html
  <link rel="preload" as="image" href="/hero.webp" type="image/webp" fetchpriority="high" />
  ```
- **Why That Would Be Better:**
  - Guarantees the browser correctly resolves and preloads the hero image regardless of the URL path from which `index.html` was served.

---

## 🟠 Performance, Resilience & Caching

### 7. Cache GitHub/Codewars in `sessionStorage` & Add Curated Fallback

- **Current State:**
  In [github.service.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/github.service.ts) and [codewars.service.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/codewars.service.ts), HTTP requests use `shareReplay(1)`.
  While this caches requests during the current SPA runtime session, any page refresh or return to the site issues a fresh unauthenticated GET request to `api.github.com`.
  GitHub's anonymous REST API enforces a strict rate limit of **60 requests per hour per IP**. Visitors browsing from university campuses (e.g., UIS), shared corporate WiFi, or coworking spaces share the public IP with dozens of other developers, easily triggering HTTP 403. When that happens, the Labs section renders a generic failure: `"Could not load repositories. Check back later."`
- **Proposed Change:**
  1. Wrap API requests with a simple `sessionStorage` cache (TTL: 15–30 minutes) storing the parsed response.
  2. If the API returns HTTP 403 or network error, fallback to a small static list of curated repositories stored in `SITE_CONFIG` or a static JSON file.
- **Why That Would Be Better:**
  - **Guaranteed Presentation:** Recruiters and employers will never see an empty error box in place of Janer's code repositories.
  - **Instant Load Time:** Repeat visits within the same browser session load the Labs section instantly with 0ms network latency.
  - **Protects Rate Limit:** Greatly reduces the volume of calls made against GitHub's IP rate quota.

---

### 8. Fix Codewars Rank Badge Contrast Failure in Light Theme

- **Current State:**
  In [src/app/core/codewars.service.ts:28-35](file:///home/janer/Projects/portfolio-frontend/src/app/core/codewars.service.ts#L28-L35):
  ```ts
  const RANK_COLORS: Record<string, string> = {
    white: '#9ca3af',
    yellow: '#fbbf24',
    blue: '#60a5fa',
    purple: '#a78bfa',
    black: '#e5e7eb',
    red: '#f87171',
  };
  ```
  And in [projects.html:18-20](file:///home/janer/Projects/portfolio-frontend/src/app/features/projects/projects.html#L18-L20):
  ```html
  <span class="cw-rank" [style.color]="cwData.rankColor" [style.border-color]="cwData.rankColor">
  ```
  When the user has a "black" belt rank, the rank color is `#e5e7eb`. On light theme background (`rgb(255 247 249)`), `#e5e7eb` has a contrast ratio of only **1.1:1**, rendering the rank badge completely invisible! Similarly, `#fbbf24` (yellow) fails WCAG AA on white backgrounds.
- **Proposed Change:**
  Use CSS custom variables that adjust according to `[data-theme='light']` and `[data-theme='dark']`, or use a theme-aware color lookup in `ThemeService` / CSS classes:
  ```scss
  .cw-rank[data-rank-color="black"] {
    color: #374151;
    border-color: #374151;
  }
  [data-theme="dark"] .cw-rank[data-rank-color="black"] {
    color: #e5e7eb;
    border-color: #e5e7eb;
  }
  ```
- **Why That Would Be Better:**
  - Meets WCAG 2.1 AA contrast requirements (minimum 4.5:1 for normal text).
  - Eliminates hardcoded inline style colors and respects the design token architecture.

---

### 9. Add Syntax Highlighting to Markdown Blog Code Blocks

- **Current State:**
  [src/app/core/blog.service.ts:68-74](file:///home/janer/Projects/portfolio-frontend/src/app/core/blog.service.ts#L68-L74) uses `marked.parse(markdown, { async: false })` with default un-highlighted rendering.
  In a developer portfolio featuring posts about Angular 21, TypeScript, Linux, C++, and Python, code snippets render as plain monochrome text in `<pre><code>`.
- **Proposed Change:**
  Add lightweight syntax highlighting using `highlight.js` (subsetted to TypeScript, Bash, C++, Python, HTML/SCSS) or `prismjs`. Because the site uses SSG (prerendering), syntax highlighting can also be computed at build time, yielding zero client JS bundle cost!
  ```ts
  import { marked } from 'marked';
  import { markedHighlight } from 'marked-highlight';
  import hljs from 'highlight.js/lib/core';
  import typescript from 'highlight.js/lib/languages/typescript';
  import bash from 'highlight.js/lib/languages/bash';
  import cpp from 'highlight.js/lib/languages/cpp';

  hljs.registerLanguage('typescript', typescript);
  hljs.registerLanguage('bash', bash);
  hljs.registerLanguage('cpp', cpp);

  marked.use(
    markedHighlight({
      langPrefix: 'hljs language-',
      highlight(code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
      },
    })
  );
  ```
  Add a theme-aware CSS file for code highlighting (e.g. GitHub Dark / GitHub Light theme variables).
- **Why That Would Be Better:**
  - Dramatically improves reading experience and technical aesthetic of blog articles.
  - Highlights Janer's proficiency in systems and web programming through clean, formatted code blocks.

---

## 🟡 Architecture & Angular 21 Modernization

### 10. Replace Fragile `querySelector` with Angular 21 Signal Queries (`viewChild`)

- **Current State:**
  In Round 1, `Hero` was updated to `@ViewChild` to avoid `querySelector`. However, all other components still query the DOM with string selectors in `ngAfterViewInit`:
  - `About`: `root.querySelector('h2')`, `root.querySelectorAll('p')`
  - `Skills`: `root.querySelector('h2')`, `root.querySelectorAll('.category')`
  - `Projects`: `this.el.nativeElement.querySelectorAll('mat-card')`, `this.el.nativeElement.querySelector('.cw-card')`, `root.querySelector('h2')`
  - `Contact`: `root.querySelector('h2')`, `root.querySelector('.lead')`, `root.querySelectorAll('.links a')`
  If any CSS class name or tag changes during refactoring, these queries silently evaluate to `null`, causing GSAP animations to silently fail.
- **Proposed Change:**
  Migrate to Angular's idiomatic signal queries:
  ```ts
  // In component class:
  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly paragraphsRef = viewChildren<ElementRef<HTMLElement>>('para');
  ```
  ```html
  <h2 #titleHeading>{{ t().about.title }}</h2>
  <p #para>{{ t().about.p1 }}</p>
  ```
- **Why That Would Be Better:**
  - **Compile-Time Safety:** Renaming or restructuring templates will produce compiler warnings rather than silent animation bugs.
  - **Modern Idiomatic Angular:** Leverages Angular 21 signal-based architecture cleanly without legacy decorators or raw DOM querying.

---

### 11. Unify `SITE_CONFIG` between TypeScript and Prebuild Scripts

- **Current State:**
  In [scripts/generate-seo-files.ts:17](file:///home/janer/Projects/portfolio-frontend/scripts/generate-seo-files.ts#L17):
  ```ts
  const BASE_URL = 'https://www.j4nn.dev';
  ```
  And in [src/app/core/config.ts](file:///home/janer/Projects/portfolio-frontend/src/app/core/config.ts):
  ```ts
  export const SITE_CONFIG = {
    siteName: 'Janer Vega',
    defaultDescription: '...',
    siteUrl: 'https://www.j4nn.dev',
    // ...
  };
  ```
  `BASE_URL` and channel descriptions in the build script are duplicated from `SITE_CONFIG`. Bun executes TypeScript natively and can directly import `SITE_CONFIG` from `../src/app/core/config`.
- **Proposed Change:**
  Import `SITE_CONFIG` into `generate-seo-files.ts`:
  ```ts
  import { SITE_CONFIG } from '../src/app/core/config';
  const BASE_URL = SITE_CONFIG.siteUrl;
  ```
- **Why That Would Be Better:**
  - Single Source of Truth: Updating site URL, title, or metadata in `config.ts` automatically updates both the runtime app and the sitemap/feed generators.

---

### 12. Strict URL Canonicalization Helper

- **Current State:**
  In [src/app/app.ts:28-32](file:///home/janer/Projects/portfolio-frontend/src/app/app.ts#L28-L32):
  ```ts
  const path = e.urlAfterRedirects.split('#')[0].split('?')[0];
  const pageUrl = `${SITE_CONFIG.siteUrl}${path}`;
  ```
  When navigating to `/`, `path` is `'/'`, producing `https://www.j4nn.dev/`.
  When navigating to `/blog`, `path` is `'/blog'`, producing `https://www.j4nn.dev/blog` (no trailing slash).
  In [src/app/features/blog/blog-post.ts:109](file:///home/janer/Projects/portfolio-frontend/src/app/features/blog/blog-post.ts#L109):
  ```ts
  const pageUrl = `${SITE_CONFIG.siteUrl}/blog/${slug}`;
  ```
  This creates inconsistent canonical formatting across pages (some with trailing slash, some without).
- **Proposed Change:**
  Create a helper function `toCanonicalUrl(path: string): string` in `config.ts` or a shared utility:
  ```ts
  export function toCanonicalUrl(path: string): string {
    const cleanPath = path.split('#')[0].split('?')[0].replace(/\/+$/, '');
    return `${SITE_CONFIG.siteUrl}${cleanPath || '/'}`;
  }
  ```
- **Why That Would Be Better:**
  - Enforces strict trailing-slash normalization across all pages and route transitions, preventing Google Search Console canonical divergence warnings.

---

## 🔵 SEO, Structured Data & Syndication

### 13. Add `BlogPosting` JSON-LD Structured Data to Blog Post Pages

- **Current State:**
  [src/index.html](file:///home/janer/Projects/portfolio-frontend/src/index.html#L35-L69) has static JSON-LD for `Person`.
  However, individual blog posts at `/blog/:slug` do not render `BlogPosting` or `TechArticle` structured data. Search engines crawling prerendered blog posts only see person-level metadata.
- **Proposed Change:**
  In `BlogPost.applySeo()`, inject or update a dynamic JSON-LD `<script>` tag:
  ```ts
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    'headline': post.title,
    'description': post.summary,
    'datePublished': post.publishedAt,
    'author': {
      '@type': 'Person',
      'name': 'Janer Vega',
      'url': SITE_CONFIG.siteUrl
    },
    'url': pageUrl,
    'image': `${SITE_CONFIG.siteUrl}${post.coverImage ?? '/hero.webp'}`,
    'inLanguage': post.lang
  };
  ```
- **Why That Would Be Better:**
  - Enables rich snippets in Google search results (article headline, thumbnail, published date, author name), substantially increasing organic CTR.

---

### 14. Add Multilingual `xhtml:link hreflang` Annotations to `sitemap.xml`

- **Current State:**
  [scripts/generate-seo-files.ts:42-49](file:///home/janer/Projects/portfolio-frontend/scripts/generate-seo-files.ts#L42-L49) emits simple `<url>` nodes in `sitemap.xml`.
  In `public/blog/index.json`, posts can link to each other via `translationSlug` (e.g. Spanish and English versions of an article).
  Google strongly recommends bidirectional `<xhtml:link rel="alternate" hreflang="...">` tags in sitemaps for multilingual content.
- **Proposed Change:**
  In `generate-seo-files.ts`, if a post has `translationSlug`:
  ```xml
  <url>
    <loc>https://www.j4nn.dev/blog/building-this-portfolio</loc>
    <lastmod>2026-04-20</lastmod>
    <priority>0.6</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://www.j4nn.dev/blog/building-this-portfolio" />
    <xhtml:link rel="alternate" hreflang="es" href="https://www.j4nn.dev/blog/construyendo-este-portafolio" />
  </url>
  ```
- **Why That Would Be Better:**
  - Guides search engines to serve the correct language version in search results depending on the searcher's geographic region and language settings.

---

### 15. Enrich RSS 2.0 Feed (`feed.xml`)

- **Current State:**
  In [scripts/generate-seo-files.ts:81](file:///home/janer/Projects/portfolio-frontend/scripts/generate-seo-files.ts#L81):
  - `<language>en</language>` is hardcoded for the entire feed, even though Spanish posts exist in the feed.
  - RSS `<item>` nodes omit `<category>` tags, even though `index.json` has `tags: ["Angular", "Signals", "GSAP"]`.
  - RSS `<item>` nodes omit `<dc:creator>` or `<author>`.
- **Proposed Change:**
  1. Add `<category>${escapeXml(tag)}</category>` for each post tag.
  2. Add `<dc:creator>Janer Vega</dc:creator>` (using `xmlns:dc="http://purl.org/dc/elements/1.1/"`).
  3. Optionally generate separate language-specific feeds: `feed.xml` (all/EN) and `feed.es.xml` (Spanish).
- **Why That Would Be Better:**
  - Modern feed readers (Feedly, NetNewsWire) properly categorize posts and attribute authorship.

---

### 16. Branded Social Share Images (Dynamic/SVG Fallback)

- **Current State:**
  If a blog post has no custom `coverImage` in `index.json`, it falls back to `/hero.webp`.
  When a reader shares a technical article on X (Twitter), LinkedIn, or Discord, the preview card displays a photo of Janer rather than any visual cue about the post topic.
- **Proposed Change:**
  Create a script (or SVG template) that generates branded social share images featuring the post title, tags, and site branding, or provide a default technical banner rather than a personal portrait.
- **Why That Would Be Better:**
  - Enhances shareability and social media engagement. Posts shared on Twitter and LinkedIn with title-branded preview cards generate noticeably higher click-through rates.

---

## 🟢 Accessibility (a11y) & UX Polish

### 17. Add "Skip to Main Content" Link (WCAG 2.4.1)

- **Current State:**
  The site does not include a "Skip to content" mechanism. Keyboard and screen-reader users landing on the page must tab through the brand link, all section navigation links, the blog link, the language toggle button, and the theme toggle button before reaching the actual page content.
- **Proposed Change:**
  Add a skip link at the top of [src/app/app.html](file:///home/janer/Projects/portfolio-frontend/src/app/app.html):
  ```html
  <a href="#hero" class="skip-to-content sr-only focus:not-sr-only">
    Skip to main content
  </a>
  ```
  Style `.skip-to-content:focus` in `styles.scss` to appear visibly at the top-left with high z-index.
- **Why That Would Be Better:**
  - Fulfills **WCAG 2.1 Success Criterion 2.4.1 (Bypass Blocks)**. Standard accessibility best practice for keyboard navigation.

---

### 18. Accessible Announcements for `target="_blank"` External Links

- **Current State:**
  External links in [src/app/features/projects/projects.html](file:///home/janer/Projects/portfolio-frontend/src/app/features/projects/projects.html) (GitHub repository links, Codewars profile) and [src/app/features/contact/contact.html](file:///home/janer/Projects/portfolio-frontend/src/app/features/contact/contact.html) open in a new tab via `target="_blank"`.
  Visually they show an `open_in_new` icon, but screen reader users are not told that activating the link will launch a new browser tab/window.
- **Proposed Change:**
  Add an accessible description:
  ```html
  <a mat-button [href]="repo.url" target="_blank" rel="noopener noreferrer">
    {{ t().labs.viewOnGithub }}
    <mat-icon iconPositionEnd aria-hidden="true">open_in_new</mat-icon>
    <span class="sr-only">(opens in a new tab)</span>
  </a>
  ```
- **Why That Would Be Better:**
  - Fulfills **WCAG 2.1 Success Criterion 3.2.5 (Change on Request)**, preventing disorientation for vision-impaired visitors.

---

### 19. Contextual Screen Reader Labels for Prev/Next Post Links

- **Current State:**
  In [src/app/features/blog/blog-post.html:58-71](file:///home/janer/Projects/portfolio-frontend/src/app/features/blog/blog-post.html#L58-L71):
  ```html
  <a mat-button [routerLink]="['/blog', vm.prev.slug]">
    <mat-icon iconPositionStart>arrow_back</mat-icon>
    {{ vm.prev.title }}
  </a>
  ```
  Screen readers reading the link out of context only hear the title of the neighboring article. Users do not know whether the link navigates to an older or newer post.
- **Proposed Change:**
  Add descriptive `aria-label`:
  ```html
  <a mat-button [routerLink]="['/blog', vm.prev.slug]" [attr.aria-label]="'Previous post: ' + vm.prev.title">
  ```
- **Why That Would Be Better:**
  - Provides clear navigational context for screen-reader users skimming links with Rotor/VoiceOver/NVDA.

---

## ⚙️ Developer Experience, Testing & CI Automation

### 20. Expand Unit Test Coverage to Core Services and Route Logic

- **Current State:**
  Currently, only 17 unit tests exist (covering `App` instantiation, `BlogService` string helpers, `I18nService` language resolution, and `ThemeService` signal toggling).
  The following crucial logic is entirely untested:
  - [RouteTransitionService](file:///home/janer/Projects/portfolio-frontend/src/app/core/route-transition.service.ts): Navigation event filtering, fragment-only suppression, minimum visible timer.
  - [SectionNavService](file:///home/janer/Projects/portfolio-frontend/src/app/core/section-nav.service.ts): `scrollToId` boundary checks.
  - [GithubService](file:///home/janer/Projects/portfolio-frontend/src/app/core/github.service.ts): Filtering out forks, title transformation from kebab-case, language/topic extraction, retry logic.
  - [CodewarsService](file:///home/janer/Projects/portfolio-frontend/src/app/core/codewars.service.ts): Statistics extraction, rank color mapping, language slicing.
  - [BlogPost](file:///home/janer/Projects/portfolio-frontend/src/app/features/blog/blog-post.ts): Neighboring post determination filtered by language, SEO application.
- **Proposed Change:**
  Add unit tests for `GithubService`, `CodewarsService`, `RouteTransitionService`, and `BlogPost`.
- **Why That Would Be Better:**
  - Prevents breaking changes during dependency upgrades or refactors. Tests run in under 2 seconds with Vitest.

---

### 21. Add ESLint & `@angular-eslint` to CI Workflow

- **Current State:**
  The repository relies entirely on Prettier for format checks (`bun run format:check`). Prettier only formats whitespace and indentation; it does not check for:
  - Unused variables or imports
  - Floating promises (unhandled async operations)
  - Accessibility linting (e.g. missing `alt` attributes, invalid ARIA roles)
  - Angular-specific best practices (e.g. preferring signals, forbidding deprecated lifecycle patterns)
- **Proposed Change:**
  Install `eslint`, `typescript-eslint`, and `@angular-eslint`. Add `"lint": "eslint src"` to `package.json` and add a lint step to `.github/workflows/ci.yml`.
- **Why That Would Be Better:**
  - Catches logic bugs, type slips, and accessibility mistakes before code is committed or deployed to production.

---

### 22. Automated Icon Subset Verification in CI

- **Current State:**
  Material Symbols icons are subset via [scripts/subset-icons.py](file:///home/janer/Projects/portfolio-frontend/scripts/subset-icons.py). The subset only includes icons explicitly listed in `ICONS`.
  If a developer introduces a new icon in an HTML template (e.g., `<mat-icon>school</mat-icon>`) but forgets to run `python3 scripts/subset-icons.py`, the icon renders as literal plaintext `"school"` in production. There is currently no check preventing this.
- **Proposed Change:**
  Add a lightweight CI check or unit test that regex-scans all `src/**/*.html` files for `<mat-icon>([a-z0-9_]+)</mat-icon>` and asserts that every matched icon is present in `ICONS` in `scripts/subset-icons.py`.
- **Why That Would Be Better:**
  - Completely prevents visual regressions in production caused by forgotten font subset regeneration.
