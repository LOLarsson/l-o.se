# l-o.se – Project Overview

> This file is for Claude Code. Read it before doing anything.

## Communication

- **Conversation:** Swedish is fine
- **Source code, comments, naming, file structure:** English only
- **Page content (text shown to visitors):** Swedish is fine

---

## About the Project

Personal website for **Lars-Olof** at domain **l-o.se**, hosted on **GitHub Pages**.

Goals:
- Gather information about all boats (all named Greta)
- Share files/documents via simple links

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Astro](https://astro.build) – static site generator |
| Styling | Tailwind CSS |
| Deploy | push to `master` → GitHub Actions → GitHub Pages |

---

## Site Structure

```
/                  Start page – intro and boat cards
/gretas/           Overview of all boats
/gretas/greta-1/   Greta I – images, specs, history
/gretas/greta-2/   Greta II
/gretas/greta-3/   Greta III
/gretas/greta-4/   Greta IV (current)
/dela/[slug]       File sharing via unique URL – not in navigation
```

---

## Design System

**Scandinavian, clean and airy.** Think magazine, not dashboard.

| Token | Value |
|-------|-------|
| Background | `#FAFAF8` (off-white) |
| Primary accent | `#1B3A5C` (navy) |
| Secondary accent | `#C8A97A` (warm sand) |
| Heading font | Playfair Display (serif) |
| Body font | Inter (sans-serif) |

Principles:
- Generous margins and whitespace
- Large boat images – they are the most important content
- Minimalist navigation
- Mobile-first responsive design

---

## The Boats

All boats are named **Greta**. Each boat page has:
- Image gallery
- Specs (type, year, engine, etc.)
- History / story about the boat
- (Optional) Tips & tricks done on that boat

| Boat | Status |
|------|--------|
| Greta I | Previously owned |
| Greta II | Previously owned |
| Greta III | Previously owned |
| Greta IV | **Current** |

---

## File Sharing (`/dela/`)

Files are served directly by nginx from a dedicated folder – Astro does not handle this route.
- No login required – anyone with the link can access
- Not linked from navigation or any public page
- nginx `autoindex` on `/var/www/l-o.se/dela/`

---

## Hosting & Deploy

```
Host:     GitHub Pages (repo LOLarsson/l-o.se, public)
Domain:   l-o.se  (public/CNAME, DNS at Loopia)
Deploy:   push to master  →  .github/workflows/pages.yml builds Astro and publishes dist/
```

---

## Testing

```
npm run verify   # build + tests (same as CI)
npm test         # tests only, against an existing dist/
npm run dev      # local dev server on http://localhost:4321
```

Tests live in `tests/` and use Node's built-in test runner (no extra packages).
They check the built `dist/`: expected pages, CNAME, titles, and that every local
link and image exists with exact filename case (GitHub Pages is case-sensitive).
CI runs them on every push and pull request to `master`; pull requests are never deployed.
When adding a new page, add it to `expectedPages` in `tests/site.test.mjs`.

---

## Developer Profile

- Lars-Olof is a **C# developer** – keep JS/TS simple and readable
- Prefers clear folder structure and simple component structure
- Avoid unnecessary npm packages
- Always mobile-first
