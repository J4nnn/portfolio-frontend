# Portfolio — Architecture & Build Plan

## Overview

A personal portfolio site built with:

- **Frontend**: Angular 17+ with Angular Material
- **Backend** (optional): Node.js + Express or Fastify (TypeScript)
- **Hosting**: Frontend on Vercel/Netlify, backend on Railway/Render (or skip backend entirely for a static portfolio)

---

## Decision: Do You Need a Backend?

A backend is only needed if you want:

- A **contact form** that sends email (e.g. via Nodemailer)
- A **dynamic projects feed** loaded from a database
- **Authentication** (e.g. admin panel to add/edit content)
- An **API** the frontend calls at runtime

If your content is static (bio, skills, project list), you can ship a **fully static Angular app** with no backend at all. Content lives in `.ts` files or a `data/` JSON folder.

---

## Recommended Stack

| Layer      | Technology                        | Why                                         |
|------------|-----------------------------------|---------------------------------------------|
| Frontend   | Angular 17+ (standalone APIs)     | Structured, scalable, good DX               |
| UI library | Angular Material + CDK            | Consistent design, accessible components    |
| Styling    | SCSS + CSS custom properties      | Theming, dark mode support                  |
| Backend    | Node.js + Express (TypeScript)    | Same language as frontend, simple to deploy |
| Email      | Nodemailer + SMTP / Resend API    | Contact form delivery                       |
| Hosting FE | Vercel or Netlify                 | Free tier, auto-deploy on push              |
| Hosting BE | Railway or Render                 | Free tier, auto-deploy from GitHub          |

---

## Frontend Structure

```
portfolio-frontend/
├── src/
│   ├── app/
│   │   ├── core/               # Services, guards, interceptors
│   │   ├── shared/             # Reusable components, pipes
│   │   ├── features/
│   │   │   ├── hero/           # Landing / hero section
│   │   │   ├── about/          # About me section
│   │   │   ├── projects/       # Projects grid/cards
│   │   │   ├── skills/         # Skills section
│   │   │   └── contact/        # Contact form
│   │   ├── app.component.*
│   │   └── app.routes.ts
│   ├── assets/
│   │   ├── images/
│   │   └── data/               # Optional: projects.json, skills.json
│   └── styles/
│       ├── _theme.scss         # Angular Material theme
│       └── _variables.scss
```

### Sections to Build

1. **Hero** — Name, tagline, CTA buttons (CV download, contact)
2. **About** — Short bio, photo, what you do
3. **Projects** — Card grid, each card: title, description, tech stack, GitHub/live links
4. **Skills** — Icon grid or chip list grouped by category
5. **Contact** — Form (name, email, message) → calls backend or mailto fallback
6. **Footer** — Social links (GitHub, LinkedIn, etc.)

### Angular Material Components to Use

| Section  | Component(s)                          |
|----------|---------------------------------------|
| Nav      | `mat-toolbar`, `mat-icon-button`      |
| Projects | `mat-card`, `mat-chip`                |
| Skills   | `mat-chip-set`, `mat-icon`            |
| Contact  | `mat-form-field`, `mat-input`, `mat-button` |
| Theme    | `@angular/material` theming system    |

---

## Backend Structure (if needed)

```
portfolio-backend/
├── src/
│   ├── routes/
│   │   └── contact.ts      # POST /api/contact
│   ├── services/
│   │   └── mailer.ts       # Nodemailer / Resend integration
│   └── index.ts            # Express app entry point
├── .env                    # SMTP credentials (never commit)
├── package.json
└── tsconfig.json
```

### Contact Endpoint

```
POST /api/contact
Body: { name, email, message }
Response: 200 OK or 4xx/5xx
```

The frontend's `ContactService` calls this endpoint. If no backend, use `mailto:` as a fallback or a service like Formspree.

---

## Step-by-Step Build Order

### Phase 1 — Scaffold

```bash
# Frontend
ng new portfolio-frontend --routing --style=scss --standalone
cd portfolio-frontend
ng add @angular/material

# Backend (only if needed)
mkdir portfolio-backend && cd portfolio-backend
npm init -y
npm install express cors dotenv
npm install -D typescript ts-node @types/express @types/node nodemon
npx tsc --init
```

### Phase 2 — Theme & Layout

1. Define a custom Angular Material theme in `_theme.scss` (primary/accent/warn colors)
2. Build the `AppComponent` shell: toolbar + router outlet + footer
3. Add a responsive nav with `mat-toolbar` and a mobile sidenav (`mat-sidenav`)

### Phase 3 — Feature Sections

Build each section as a standalone Angular component:

```bash
ng g c features/hero --standalone
ng g c features/about --standalone
ng g c features/projects --standalone
ng g c features/skills --standalone
ng g c features/contact --standalone
```

Keep data in `assets/data/projects.json` or directly in a `data.ts` service — easy to update later.

### Phase 4 — Contact Form (Backend)

1. Build the Express backend with a `POST /api/contact` route
2. Use Nodemailer (with Gmail SMTP or Resend) to send the email
3. In Angular, create a `ContactService` with `HttpClient`
4. Add `HttpClientModule` (or `provideHttpClient()`) to `app.config.ts`
5. Handle loading state and error feedback in the form

### Phase 5 — Polish & Deploy

1. Add route transitions / scroll animations (`@angular/animations`)
2. Add dark mode toggle using Material's theming
3. Make it fully responsive (Angular CDK BreakpointObserver or CSS media queries)
4. Optimize images (`loading="lazy"`, WebP format)
5. Run `ng build --configuration production` and check bundle size

### Phase 6 — Deploy

**Frontend (Vercel)**:
```bash
# Connect GitHub repo to Vercel, set:
# Build command: ng build --configuration production
# Output dir: dist/portfolio-frontend/browser
```

**Backend (Railway)**:
```bash
# Connect GitHub repo, set environment variables (SMTP creds)
# Start command: npx ts-node src/index.ts
# Or build to JS first: tsc && node dist/index.js
```

---

## Monorepo vs. Two Repos

| Option         | Pros                             | Cons                          |
|----------------|----------------------------------|-------------------------------|
| Monorepo       | One repo, shared types possible  | Slightly more config          |
| Separate repos | Simple, independent deploys      | Two repos to manage           |

For a portfolio, a **monorepo** with `/frontend` and `/backend` folders is simple and practical.

---

## Suggested Folder Layout (Monorepo)

```
portfolio/
├── frontend/          # Angular app
├── backend/           # Express app (optional)
└── PORTFOLIO_PLAN.md  # This file
```

---

## Content to Prepare Before Coding

- [ ] Bio text (2–3 sentences)
- [ ] Profile photo (square, high-res)
- [ ] List of 3–6 projects with: title, description, tech stack, repo link, live link (if any)
- [ ] Skills list grouped by category (Languages, Frameworks, Tools, etc.)
- [ ] CV/resume PDF (for download link)
- [ ] Social links (GitHub, LinkedIn, etc.)
- [ ] Email address for contact form delivery

---

## Resume this conversation
`claude --resume 61d9617e-1ef0-42f3-b1b9-8209ea847b3f`
