# Changelog

## [Unreleased] — Kinetic Obsidian Redesign + Vercel Migration

### Summary
Full visual redesign from the Libadwaita/GNOME blue design system to "Kinetic Obsidian" — a dark-only, editorial-grade system inspired by Material Design 3 tonal surfaces with a single purple accent. Simultaneously migrated deployment target from Netlify to Vercel.

---

### Design System

| Before | After |
|--------|-------|
| Libadwaita tokens (`--adw-*`) | Kinetic Obsidian tokens (`--primary`, `--surface-*`) |
| GNOME blue accent `#3584e4` | Purple accent `#b89fff` |
| Light + dark mode toggle | Dark-only (hardcoded `data-theme="dark"`) |
| Cantarell font | Manrope (headlines) + Inter (body) |
| Material Icons (`<mat-icon>`) | Material Symbols Outlined (`<span class="material-symbols-outlined">`) |
| 1px solid borders | No borders — tonal stepping only |
| Conservative rounding (12px) | Heavy rounding (2rem cards, 9999px buttons) |

**Files changed:**
- `src/styles/_variables.scss` — full token replacement; dark-only `:root`
- `src/styles/_mixins.scss` — new mixins: `glass-surface`, `ghost-border`, `kinetic-card`, `section-heading`, `hover-lift`
- `src/styles.scss` — removed Angular Material `@use`; new base with `color-scheme: dark`, scrollbar, `.reveal`

---

### App Shell

**Nav:** Full-width sticky `<mat-toolbar>` → floating island pill (glassmorphism: `rgba(14,14,14,0.6)` + `backdrop-blur: 24px`). Mobile drawer replaced with a simple Angular signal toggle + overlay.

**Footer:** New design with animated status dot, "System Status: Operational", and social links with rounded top corners (`border-radius: 3rem 3rem 0 0`).

**Removed:** `ThemeService` injection, `MatToolbarModule`, `MatSidenavModule`, `MatButtonModule`, `MatIconModule` from the app shell.

---

### Sections

#### Hero (`app-hero`)
- Before: Centered `AdwStatusPage`-style with avatar, alias badge, tagline, and bio
- After: Asymmetric 8/4-column grid — massive gradient headline left, body text right; full-width visual strip with scanline CSS texture + overlaid pill CTA buttons

#### Tech Stack / Skills (`app-skills`, `id="tech"`)
- Before: Auto-fill grid of category cards with skill chips
- After: 3-column bento grid — Angular / Python / Linux Systems with label, symbol icon, and description. Data lives in `TECH_STACK` (new export in `skills.data.ts`)

#### About / Experience (`app-about`, `id="about"`)
- Before: Photo placeholder card + text card with stats and CV download
- After: 2-column layout — research info card (description + bullet highlights + quick facts) on the left; stacked experience timeline cards + stats row on the right

#### Projects (`app-projects`, `id="work"`)
- Before: Folder-icon cards in auto-fill grid
- After: Editorial `LATEST RELEASES` heading + 2-column grid; each card has a CSS gradient image strip (scanline texture), tag chips, title, description, and code/live links. `featured` cards span 2 columns. Image gradients defined per-project in `projects.data.ts`

#### Contact (`app-contact`, `id="contact"`)
- Before: Angular Material `<mat-form-field>` / `matInput` components
- After: Native `<input>` / `<textarea>` with custom SCSS; Angular `ReactiveFormsModule` retained for validation. Same `mailto:` submission logic.

---

### Vercel Deployment

| | Before | After |
|---|--------|-------|
| Host | Netlify | Vercel |
| Server entry | `@netlify/angular-runtime` handler | Standard `@angular/ssr/node` Express |
| Output mode | `"server"` (SSR at request time) | `"static"` (prerender at build time) |
| Config file | `netlify.toml` | `vercel.json` |
| Route handling | Netlify `[[redirects]]` | Vercel `rewrites` catch-all to `/index.html` |

**Files changed:**
- `src/server.ts` — replaced Netlify handler; Express 5 catch-all uses `app.use((req, res, next) => ...)` (no path string — `path-to-regexp` v8 rejects `/**`)
- `angular.json` — `outputMode: "server"` → `"static"`
- `package.json` — removed `@netlify/angular-runtime`
- `vercel.json` — new file; `outputDirectory: "dist/portfolio-frontend/browser"`, SPA rewrite

---

### Build Output
```
Prerendered 1 static route.
Initial total: 253.54 kB (72.05 kB gzipped)
Home chunk:     69.02 kB (14.22 kB gzipped)
```
