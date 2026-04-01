# Portfolio Frontend — Project Documentation

A personal portfolio built with **Angular 21**, **Angular Material M3**, and a
**GNOME Libadwaita** design system. It ships with Server-Side Rendering (SSR)
via Express, dark mode, scroll-reveal animations, and a fully token-driven theme.

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Tech Stack](#2-tech-stack)
3. [Directory Structure](#3-directory-structure)
4. [Architecture Decisions](#4-architecture-decisions)
5. [Design System — Libadwaita Tokens](#5-design-system--libadwaita-tokens)
6. [Theming & Dark Mode](#6-theming--dark-mode)
7. [Angular Patterns Used](#7-angular-patterns-used)
8. [Component Reference](#8-component-reference)
9. [Shared Utilities](#9-shared-utilities)
10. [Data Files — How to Edit Content](#10-data-files--how-to-edit-content)
11. [SSR & Browser Safety](#11-ssr--browser-safety)
12. [Scroll Reveal Animations](#12-scroll-reveal-animations)
13. [Customization Checklist](#13-customization-checklist)
14. [Adding a New Section](#14-adding-a-new-section)
15. [Build & Deployment](#15-build--deployment)
16. [Style & Naming Conventions](#16-style--naming-conventions)

---

## 1. Quick Start

```bash
# Install dependencies (bun is the package manager)
bun install

# Dev server — hot reload, no SSR
bun start                  # http://localhost:4200

# Production build (includes SSR prerendering)
bun run build

# Run the SSR server locally
bun run serve:ssr:portfolio-frontend  # http://localhost:4000
```

> All Angular CLI commands also work directly:
> `ng serve`, `ng build`, `ng test`

---

## 2. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Angular | 21.x |
| UI Components | Angular Material (M3) | 21.x |
| Language | TypeScript | 5.9.x |
| Styles | SCSS | via Angular build |
| SSR | `@angular/ssr` + Express | 21.x |
| Package manager | bun | 1.3.x |
| Testing | Vitest + jsdom | 4.x |

**Font:** Cantarell (GNOME's official typeface, loaded from Google Fonts)
**Icons:** Material Icons (loaded from Google Fonts)

---

## 3. Directory Structure

```
portfolio-frontend/
├── src/
│   ├── index.html                  # HTML shell — fonts & meta
│   ├── main.ts                     # Browser entry point
│   ├── main.server.ts              # SSR entry point
│   ├── server.ts                   # Express server
│   ├── styles.scss                 # Global styles & Material theme
│   │
│   ├── styles/                     # Global SCSS partials
│   │   ├── _variables.scss         # Libadwaita design tokens (CSS custom properties)
│   │   └── _mixins.scss            # Reusable SCSS mixins
│   │
│   └── app/
│       ├── app.ts                  # Root component (app shell)
│       ├── app.html                # Toolbar + sidenav + router-outlet + footer
│       ├── app.scss                # App shell styles
│       ├── app.config.ts           # Application providers (router, hydration)
│       ├── app.config.server.ts    # Server-side providers
│       ├── app.routes.ts           # Route definitions
│       │
│       ├── core/
│       │   └── theme.service.ts    # Dark/light mode toggle (signal-based)
│       │
│       ├── shared/
│       │   └── reveal.directive.ts # Scroll-triggered entrance animation
│       │
│       └── features/
│           ├── home/
│           │   └── home.ts         # Page container — stacks all 5 sections
│           ├── hero/
│           │   ├── hero.ts
│           │   ├── hero.html
│           │   └── hero.scss
│           ├── about/
│           │   ├── about.ts
│           │   ├── about.html
│           │   └── about.scss
│           ├── projects/
│           │   ├── projects.ts
│           │   ├── projects.html
│           │   ├── projects.scss
│           │   └── projects.data.ts  ← EDIT THIS to add/change projects
│           ├── skills/
│           │   ├── skills.ts
│           │   ├── skills.html
│           │   ├── skills.scss
│           │   └── skills.data.ts    ← EDIT THIS to add/change skills
│           └── contact/
│               ├── contact.ts
│               ├── contact.html
│               └── contact.scss
├── public/                         # Static assets (favicon, images, CV PDF)
├── angular.json                    # Angular CLI configuration
├── package.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## 4. Architecture Decisions

### Feature-based folder structure

Each section of the page lives in its own folder under `features/`. This
collocates the component class, template, styles, and data in one place. When
you need to modify the Projects section, you open `features/projects/` — nothing
else needs to change.

### Single routed page

There is only one route (`''` → `Home`). The "navigation" links in the toolbar
are `href="#about"` anchor scrolls, not router navigation. This is correct for a
single-page portfolio: no URL changes, no history stack noise.

If you add new pages in the future (e.g., a blog, a case-study page), add new
route entries in `app.routes.ts` and use `routerLink` directives.

### Lazy-loaded Home chunk

The `Home` component (and everything it imports — all five sections) is
lazy-loaded:

```typescript
// app.routes.ts
loadComponent: () => import('./features/home/home').then(m => m.Home)
```

Angular splits this into a separate JS chunk (`chunk-*.js`) that only downloads
when the route is first visited. For a portfolio this is always the first visit,
but it keeps the initial bundle (`main.js`) lean. The SSR prerender ensures the
HTML is already present before JS loads.

### Home as a "dumb container"

`Home` has no logic, no state, no inputs. Its only job is to stack the five
section components:

```typescript
template: `
  <app-hero />
  <app-about />
  <app-projects />
  <app-skills />
  <app-contact />
`
```

Each section is fully self-contained. They don't communicate with each other.

---

## 5. Design System — Libadwaita Tokens

All visual values live in `src/styles/_variables.scss` as CSS custom properties
on `:root` (light mode) and `[data-theme='dark']` (dark mode override).

These mirror the real CSS variables that GNOME's Libadwaita library defines
internally. Reference:
https://gnome.pages.gitlab.gnome.org/libadwaita/doc/main/css-variables.html

### Colour tokens

```
Token                   Light value          Dark value          Purpose
──────────────────────────────────────────────────────────────────────────────
--adw-accent-color      #1c71d8              #78aeed             Text/icons ON a surface
--adw-accent-bg         #3584e4              #3584e4             Element backgrounds (buttons)
--adw-accent-fg         #ffffff              #ffffff             Text ON --adw-accent-bg

--adw-window-bg         #fafafa              #242424             Outermost page surface
--adw-window-fg         rgba(0,0,0,.85)      rgba(255,255,255,.85)  Body text

--adw-view-bg           #ffffff              #1e1e1e             Content area (brighter than window)
--adw-view-fg           rgba(0,0,0,.85)      rgba(255,255,255,.85)  Content text

--adw-headerbar-bg      #ebebeb              #303030             Top toolbar background
--adw-headerbar-fg      rgba(0,0,0,.85)      rgba(255,255,255,.85)  Toolbar text/icons
--adw-headerbar-border  rgba(0,0,0,.12)      rgba(0,0,0,.5)      Toolbar bottom divider

--adw-card-bg           #ffffff              #303030             Card/panel surface
--adw-card-fg           rgba(0,0,0,.85)      rgba(255,255,255,.85)  Card text
--adw-card-border       rgba(0,0,0,.12)      rgba(255,255,255,.08)  Card hairline border
--adw-card-shade        rgba(0,0,0,.07)      rgba(0,0,0,.36)     Card ambient shadow / chip bg

--adw-dim-label         rgba(0,0,0,.55)      rgba(255,255,255,.55)  Secondary/muted text

--adw-success-color     #26a269              (unchanged)         Success messages
--adw-success-bg        #2ec27e              (unchanged)
--adw-warning-color     #ae7c14              (unchanged)
--adw-error-color       #c01c28              (unchanged)
```

### Shape tokens

```
--radius-lg    12px      Cards, panels, dialogs
--radius-md     9px      Inner elements, icon badges
--radius-sm     6px      Small tags, chips
--radius-pill  9999px    Buttons (Libadwaita suggested-action style)
```

### Spacing tokens

```
--space-xs    6px
--space-sm   12px
--space-md   18px
--space-lg   36px
--space-xl   72px
```

### Transition tokens

```
--transition-fast    0.15s ease
--transition-normal  0.25s ease
```

### How to change the accent colour

1. Open `src/styles/_variables.scss`
2. Change `--adw-accent-color` and `--adw-accent-bg` in `:root`
3. Change `--adw-accent-color` in `[data-theme='dark']` (lighter value for
   readability on dark backgrounds)
4. Open `src/styles.scss` and update `--mat-sys-primary` overrides to match

---

## 6. Theming & Dark Mode

### How the theme toggle works

`ThemeService` (`src/app/core/theme.service.ts`) holds a single `signal<boolean>`
called `isDark`. When the user clicks the toggle button in the toolbar:

```typescript
toggle(): void {
  this.isDark.update(current => !current);
  this.doc.documentElement.setAttribute(
    'data-theme',
    this.isDark() ? 'dark' : 'light',
  );
}
```

Setting `data-theme="dark"` on `<html>` activates the `[data-theme='dark']`
block in `_variables.scss`, which overrides all the `--adw-*` tokens. Because
these are CSS custom properties, every element that references them updates
instantly with no JavaScript needed.

### Angular Material and the theme

`styles.scss` calls `mat.theme()` to configure Material M3:

```scss
// Light mode
html {
  @include mat.theme((
    color: (primary: mat.$blue-palette, theme-type: light),
    typography: Cantarell,
    density: 0,
  ));
  --mat-sys-primary: var(--adw-accent-bg); // pin to GNOME blue exactly
}

// Dark mode
html[data-theme='dark'] {
  @include mat.theme((
    color: (primary: mat.$blue-palette, theme-type: dark),
  ));
  --mat-sys-primary: var(--adw-accent-color); // lighter for dark bg
}
```

This means Material's internal `--mat-sys-primary` token is always pinned to the
Libadwaita accent colour. Angular Material form fields, buttons, and focus rings
all use GNOME blue automatically.

### Where each token is used

| Token | Used by |
|---|---|
| `--adw-window-bg` | `body` background, scrollbar track |
| `--adw-view-bg` | Hero section, Projects section, Contact section |
| `--adw-headerbar-bg` | Toolbar (`.adw-toolbar`) |
| `--adw-card-bg/border/shade` | `adw-card` mixin → all cards |
| `--adw-accent-color` | Text links, brand name, icons on surface |
| `--adw-accent-bg` | `--mat-sys-primary` → Material buttons, inputs |
| `--adw-dim-label` | Muted/secondary text (bios, descriptions, labels) |

---

## 7. Angular Patterns Used

### Standalone components (default in Angular 21)

Every component is standalone — there are no `NgModule` files. Dependencies are
listed directly in the `imports` array of `@Component`:

```typescript
@Component({
  imports: [MatButtonModule, MatIconModule, RevealDirective],
  ...
})
```

### Signals

State is managed with Angular Signals (`signal()`, `computed()`) instead of
plain properties or RxJS BehaviorSubject. Signals integrate with OnPush change
detection automatically.

```typescript
// Writing state
readonly isDark = signal(false);
isDark.update(current => !current);

// Deriving state
readonly submitted = computed(() => this.submitState() === 'success');

// Reading in a template
@if (theme.isDark()) { ... }
```

### `inject()` instead of constructor injection

```typescript
// ✓ Modern Angular 21 style
private readonly fb  = inject(FormBuilder);
private readonly doc = inject(DOCUMENT);

// ✗ Old style (still works, but not used here)
constructor(private fb: FormBuilder, @Inject(DOCUMENT) private doc: Document) {}
```

`inject()` works at field initialisation time and requires no constructor. It
also works inside functions and directives where constructor injection is awkward.

### `ChangeDetectionStrategy.OnPush`

Every component uses `OnPush`. Angular only re-renders the component when:
- A signal it reads changes
- An `@Input` reference changes
- An event fires from inside the component

This makes the app significantly more efficient than the default "check every
component on every event" strategy.

### Native control flow (`@if`, `@for`, `@switch`)

```html
@if (submitted()) {
  <!-- success state -->
} @else {
  <!-- form -->
}

@for (project of projects; track project.title; let i = $index) {
  <li [delay]="i * 80">...</li>
}
```

This is Angular's built-in control flow (available since Angular 17) and
replaces the `*ngIf` / `*ngFor` structural directives.

### `signal-based inputs`

```typescript
// In RevealDirective:
readonly delay = input(0);  // input() returns a signal
```

`input()` is the new Angular 17+ API for component/directive inputs. The value
is available as a signal: `this.delay()`. For most components this project uses
plain `@Input` equivalent syntax via template bindings (`[delay]="i * 80"`).

---

## 8. Component Reference

### `App` — Root Shell (`src/app/app.ts`)

The persistent layout wrapper. Renders on every page.

**Template structure:**
```
mat-sidenav-container
├── mat-sidenav           Mobile slide-in navigation
└── mat-sidenav-content
    ├── header            Sticky Libadwaita toolbar
    ├── main              router-outlet (page content goes here)
    └── footer            Social links + copyright
```

**Injects:** `ThemeService` (exposed to template as `theme`)

**Key classes:**
- `.adw-toolbar` — flat headerbar using `--adw-headerbar-bg` + bottom border
- `.brand` — accent-coloured logo link
- `.desktop-nav` — hidden on screens ≤768px
- `.menu-btn` — hamburger, visible only on mobile
- `.app-sidenav` — 260px wide, `--adw-card-bg` surface

---

### `Home` — Page Container (`src/app/features/home/home.ts`)

No logic. Stacks the five section components in order. Lazy-loaded via router.

---

### `HeroComponent` — First impression (`src/app/features/hero/`)

**Style:** AdwStatusPage layout — centered, no card, no background effects.

**Structure:**
```
section.hero-section   (background: --adw-view-bg)
└── .hero-content      (page-container centering)
    └── .hero-inner    (flex column, center-aligned)
        ├── .hero-avatar     96px circle with person icon
        ├── h1.hero-name     Large name heading
        ├── p.hero-alias     "aka J4nn" badge pill
        ├── p.hero-tagline   Role description
        ├── p.hero-bio       Short bio paragraph
        └── .hero-actions    CTA buttons (View Projects / Get in Touch)
```

**To add a real profile photo:**
Replace the `mat-icon` inside `.hero-avatar` with an `<img>`:
```html
<div class="hero-avatar">
  <img class="profile-photo" src="/your-photo.webp" alt="Janer" />
</div>
```
The `.profile-photo` class in `hero.scss` already handles `object-fit: cover`
and `border-radius: 50%` for the circular crop.

---

### `AboutComponent` — Bio & stats (`src/app/features/about/`)

**Structure:**
```
section.about-section
└── .about-wrap
    ├── .section-header     Tag + h2
    └── .about-grid         CSS grid: [photo-card] [about-text]
        ├── .photo-card     adw-card: photo placeholder + quick facts list
        └── .about-text     adw-card: intro paragraph, bio, stats row, CV button
```

**Cards:** All three cards (`.photo-card`, `.about-text`, `.stat-card`) use the
`@include m.adw-card` mixin.

**To update personal info:** Edit `about.html` directly — the content
(location, availability, education, bio text, stat numbers, CV link) is
hard-coded in the template rather than a data file, because this section
changes rarely and doesn't follow a repeating structure.

---

### `ProjectsComponent` — Portfolio work (`src/app/features/projects/`)

**Data source:** `projects.data.ts` — the component reads from `PROJECTS` array.
**To add/change projects: only edit `projects.data.ts`.** The template and
styles never need to change.

**Structure:**
```
section.projects-section    (background: --adw-view-bg)
└── .projects-wrap
    ├── .section-header
    └── ul.projects-grid    CSS auto-fill grid (minmax 280px)
        └── li.project-card  adw-card + hover-lift
            ├── .card-top    Folder icon + GitHub/live icon buttons
            ├── h3.card-title
            ├── p.card-description   (-webkit-line-clamp: 4)
            └── ul.card-tags         Tech stack chips
```

**Featured projects** (`featured: true` in the data) span 2 grid columns on
screens wider than 620px, giving the main project more visual weight.

---

### `SkillsComponent` — Tech stack (`src/app/features/skills/`)

**Data source:** `skills.data.ts` — reads from `SKILL_CATEGORIES` array.
**To add/change skills: only edit `skills.data.ts`.** No template changes needed.

**Structure:**
```
section.skills-section     (inherits --adw-window-bg)
└── .skills-wrap
    ├── .section-header
    └── ul.skills-grid     CSS auto-fill grid (minmax 260px)
        └── li.category-card   adw-card + hover-lift
            ├── .cat-header    Tinted icon badge + category name
            └── ul.chip-list   One .chip per skill
```

The `.chip` uses `--adw-card-shade` for a neutral chip background. On hover it
gets a subtle accent tint.

---

### `ContactComponent` — Get in touch (`src/app/features/contact/`)

**Structure:**
```
section.contact-section    (background: --adw-view-bg)
└── .contact-wrap
    ├── .section-header
    └── .contact-grid       1fr / 1.6fr columns
        ├── .contact-info   Tagline + email link + social icon buttons
        └── .form-card      adw-card containing the reactive form
```

**Form:** Angular reactive form with three controls: `name`, `email`, `message`.
Validation runs on submission — if invalid, all controls are marked as touched
and `mat-error` messages appear.

**Submission:** Opens the user's email client via a `mailto:` link with
pre-filled subject and body. This is a no-backend approach. To replace it with
a real API call, modify `onSubmit()` in `contact.ts`.

**Email address:** Set `CONTACT_EMAIL` constant at the top of `contact.ts`.

**State machine:** A single `signal<'idle' | 'success'>` drives which view
renders — the form or the success message. `computed()` derives a boolean for
the template's `@if`.

---

## 9. Shared Utilities

### `RevealDirective` (`src/app/shared/reveal.directive.ts`)

Adds a scroll-triggered entrance animation to any element.

**Usage:**
```html
<div appReveal>Fades in when scrolled into view</div>
<li appReveal [delay]="i * 80">Staggered fade (80ms per item)</li>
```

**Mechanism:**
1. The `host: { class: 'reveal' }` binding adds `.reveal` to the element, making
   it invisible (`opacity: 0`, `translateY(28px)`) via global CSS in `styles.scss`.
2. `afterNextRender()` (browser-only, SSR-safe) sets up an `IntersectionObserver`.
3. When 12% of the element enters the viewport, the observer adds `.revealed`,
   triggering the CSS transition (`opacity → 1`, `translateY → 0`).
4. The observer disconnects immediately after — the animation plays once only.

**Accessibility:** `prefers-reduced-motion: reduce` makes all `.reveal` elements
immediately visible (`opacity: 1`, `transition: none`) so the animation never
plays for users who have disabled motion in their OS settings.

**To adjust the animation:** Edit the `.reveal` / `.revealed` rules in
`src/styles.scss`. The curve `cubic-bezier(0.16, 1, 0.3, 1)` is an "ease-out
expo" — it starts fast and decelerates, giving a snappy feel.

---

### `ThemeService` (`src/app/core/theme.service.ts`)

A root-level singleton service for dark/light mode.

```typescript
readonly isDark = signal(false);  // read this in any template
toggle(): void { ... }            // call this from the toggle button
```

It sets `data-theme="dark"` on `<html>`, which the CSS uses to swap the
`--adw-*` colour tokens. There is no persistence — the theme resets to light
on every page load. To persist the preference, add a `localStorage` read/write
around `isDark.update()`.

---

### SCSS Mixins (`src/styles/_mixins.scss`)

```scss
@include m.adw-card        // Libadwaita flat card surface
@include m.hover-lift      // Deeper shadow on hover (interactive cards)
@include m.flex-center     // display: flex + center align + justify
@include m.page-container  // max-width: 1100px, centered, with side padding
```

Import in any component SCSS with:
```scss
@use '../../../styles/mixins' as m; // adjust relative path as needed
```

---

## 10. Data Files — How to Edit Content

### Projects — `src/app/features/projects/projects.data.ts`

```typescript
export interface Project {
  title:       string;
  description: string;
  tags:        string[];      // technology chips shown under the card
  github:      string;        // GitHub repo URL
  live:        string | null; // deployed URL, or null to hide the live button
  featured:    boolean;       // spans 2 grid columns when true
}
```

**To add a project:** append a new object to `PROJECTS`. Rebuild — no template
changes required.

**Featured:** Mark at most one project as `featured: true`. On wide screens it
spans 2 columns. If you mark multiple as featured, they each span 2 columns and
the grid may look unbalanced.

---

### Skills — `src/app/features/skills/skills.data.ts`

```typescript
export interface SkillCategory {
  name:   string;
  icon:   string;   // Material icon name (https://fonts.google.com/icons)
  skills: { name: string }[];
}
```

**To add a skill:** Find the right `SkillCategory` in `SKILL_CATEGORIES` and
push a new `{ name: '...' }` to its `skills` array.

**To add a category:** Push a new `SkillCategory` object to `SKILL_CATEGORIES`.
The grid automatically reflows.

---

### About section content

Edited directly in `src/app/features/about/about.html`:
- **Location, availability, education:** `<li class="fact-item">` items in the
  `.quick-facts` list
- **Bio text:** `.about-intro` and `.about-body` paragraphs
- **Stats:** `.stat-number` + `.stat-label` pairs inside `.stats-row`
- **CV button:** `href="/cv.pdf"` and `download="Janer_CV.pdf"` attributes — put
  the actual PDF in `public/cv.pdf`

### Contact email

Open `src/app/features/contact/contact.ts` and update:
```typescript
const CONTACT_EMAIL = 'your@email.com'; // ← replace this
```
Also update the display address in `contact.html`:
```html
<span>your@email.com</span>
```

### Social links

In `contact.html`: update the `href` on the GitHub and LinkedIn `<a>` tags.
In `app.html` (footer): update the GitHub `<a>` tag.

---

## 11. SSR & Browser Safety

The app uses Angular SSR: the HTML is pre-rendered on the server, then Angular
takes over ("hydrates") in the browser. This means code runs in both environments.

**Three rules to keep SSR working:**

### 1. Never use `window` or `document` directly

```typescript
// ✗ Crashes on the server
document.documentElement.setAttribute('data-theme', 'dark');
window.open('mailto:...');

// ✓ Use DOCUMENT injection token instead
private readonly doc = inject(DOCUMENT);
this.doc.documentElement.setAttribute('data-theme', 'dark');
this.doc.defaultView?.open('mailto:...');  // .defaultView is null on server
```

### 2. Never run DOM code in `ngAfterViewInit` or constructors

```typescript
// ✗ Runs during SSR — DOM APIs not available
ngAfterViewInit() {
  new IntersectionObserver(...).observe(this.el.nativeElement);
}

// ✓ afterNextRender only runs in the browser, never on the server
constructor() {
  afterNextRender(() => {
    new IntersectionObserver(...).observe(this.el.nativeElement);
  });
}
```

### 3. Use optional chaining on `defaultView`

`doc.defaultView` is `null` on the server. Guard every access:
```typescript
this.doc.defaultView?.localStorage.getItem('theme');
this.doc.defaultView?.open(url);
```

---

## 12. Scroll Reveal Animations

Every section header and most cards use `appReveal`. The animation chain on the
home page works as follows:

```
Section header    → [delay]="0"    fades in first
Photo card        → [delay]="100"  50ms later
About text card   → [delay]="200"  100ms later

Projects grid items → [delay]="i * 80"  stagger: item 0 at 0ms, item 1 at 80ms, etc.
Skills grid items   → [delay]="i * 80"  same
```

**To adjust stagger speed:** Change the multiplier in `[delay]="i * 80"`.
**To remove the animation from one element:** Remove `appReveal` from the tag.
**To disable all animations globally:** The `prefers-reduced-motion` media query
in `styles.scss` already does this for users who have opted out of motion.

---

## 13. Customization Checklist

Use this list when personalising the portfolio:

- [ ] **Name & alias** — update in `hero.html` (`h1`, `.alias-badge`)
- [ ] **Bio text** — update in `hero.html` (`.hero-bio`) and `about.html`
- [ ] **Profile photo** — add to `public/` and swap into `hero.html` / `about.html`
- [ ] **Location, availability, education** — `about.html` quick-facts list
- [ ] **Stats** — `about.html` stats-row numbers and labels
- [ ] **CV PDF** — add to `public/cv.pdf`, update `href` in `about.html`
- [ ] **Email** — `CONTACT_EMAIL` constant in `contact.ts` + display in `contact.html`
- [ ] **GitHub link** — contact info in `contact.html` + footer in `app.html`
- [ ] **LinkedIn link** — contact info in `contact.html`
- [ ] **Projects** — replace placeholder entries in `projects.data.ts`
- [ ] **Skills** — update `skills.data.ts` to match your real stack
- [ ] **Footer copyright** — `app.html` footer `<p>` tag
- [ ] **Page title** — `<title>` in `index.html`
- [ ] **Meta description** — `<meta name="description">` in `index.html`
- [ ] **Favicon** — replace `public/favicon.ico`

---

## 14. Adding a New Section

If you want to add a new section (e.g., "Experience" or "Testimonials"), follow
this pattern:

### 1. Generate the component files

```bash
ng generate component features/experience
```

This creates `experience.ts`, `experience.html`, `experience.scss`.

### 2. Set up the component class

```typescript
@Component({
  selector: 'app-experience',
  imports: [MatIconModule, RevealDirective],
  templateUrl: './experience.html',
  styleUrl:    './experience.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {}
```

### 3. Write the template

Follow the established section pattern:
```html
<section id="experience" class="experience-section" aria-labelledby="experience-heading">
  <div class="experience-wrap">

    <header appReveal class="section-header">
      <span class="section-tag" aria-hidden="true">Experience</span>
      <h2 id="experience-heading" class="section-title">Where I've Worked</h2>
    </header>

    <!-- your content here -->

  </div>
</section>
```

### 4. Write the SCSS

```scss
@use '../../../styles/mixins' as m;

.experience-section {
  padding: var(--space-xl) var(--space-md);
  // alternate between --adw-view-bg and inheriting --adw-window-bg from body
}

.experience-wrap {
  @include m.page-container;
}

// ... section-header, section-tag, section-title (copy from any sibling scss)

.your-card {
  @include m.adw-card;
  @include m.hover-lift; // if interactive
  padding: var(--space-md);
}
```

### 5. Register it in Home

```typescript
// home.ts
import { ExperienceComponent } from '../experience/experience';

@Component({
  imports: [..., ExperienceComponent],
  template: `
    <app-hero />
    <app-about />
    <app-experience />  ← insert wherever it fits
    <app-projects />
    <app-skills />
    <app-contact />
  `,
})
```

### 6. Add a nav link

In `app.html`, add an anchor to both `.desktop-nav` and `.sidenav-nav`:
```html
<a mat-button href="#experience">Experience</a>
```

---

## 15. Build & Deployment

### Development

```bash
bun start         # ng serve — dev server at localhost:4200, live reload
```

### Production build

```bash
bun run build     # ng build — outputs to dist/portfolio-frontend/
```

Output structure:
```
dist/portfolio-frontend/
├── browser/     Static HTML + JS + CSS + assets
└── server/      Node.js SSR server (server.mjs)
```

### Running the SSR server

```bash
bun run serve:ssr:portfolio-frontend
# → node dist/portfolio-frontend/server/server.mjs
# → listening at http://localhost:4000
```

The Express server in `server.ts`:
1. Serves the `browser/` folder as static files (1-year cache)
2. Falls back to Angular SSR for any unmatched request

### Environment port

```bash
PORT=8080 bun run serve:ssr:portfolio-frontend
```

### Deployment targets

**Static hosting (Netlify, GitHub Pages, Vercel static):**
Deploy the contents of `dist/portfolio-frontend/browser/` only. SSR will not
work — Angular falls back to client-side rendering. The pre-rendered `index.html`
is still served.

**Node.js hosting (Railway, Render, Fly.io, VPS):**
Deploy the entire `dist/portfolio-frontend/` folder and run
`node server/server.mjs`. Full SSR with streaming HTML and event replay hydration.

**PM2:**
The server checks `process.env['pm_id']` and starts automatically when managed
by PM2.

---

## 16. Style & Naming Conventions

### Files & folders

- Component folders use **kebab-case**: `features/hero/`, `features/about/`
- Files use the Angular convention: `hero.ts`, `hero.html`, `hero.scss`
- Data files are co-located: `projects.data.ts` lives in `features/projects/`

### SCSS class names

- **BEM-inspired flat naming** (no deep nesting in class names):
  - Section wrapper: `.hero-section`, `.about-section`
  - Inner container: `.hero-content`, `.about-wrap`
  - Sub-elements: `.hero-name`, `.hero-bio`, `.card-title`, `.fact-item`
- **No global utility classes** except `.reveal` / `.revealed` (animation) which
  are managed entirely by `RevealDirective` and `styles.scss`.
- Class names are scoped to their component SCSS file — there is no risk of
  collision because Angular's view encapsulation isolates component styles.

### Token usage rule

> Always use `--adw-*` tokens for custom UI colours.
> Use `--mat-sys-*` tokens only when overriding Material component internals.

For example:
```scss
// ✓ Custom UI element
color: var(--adw-accent-color);
background: var(--adw-card-bg);

// ✓ Overriding a Material component's internal token
.my-custom-input {
  --mat-form-field-focus-color: var(--adw-accent-bg);
}

// ✗ Don't mix — pick one system and stay consistent within a component
color: var(--mat-sys-primary);  // avoid in custom UI — use --adw-accent-color
```

### Comments

All files use the `// ─── Section Name ───` separator style for top-level
sections. Keep this pattern for consistency when adding code to existing files.
