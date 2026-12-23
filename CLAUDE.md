# CLAUDE.md — Thread Stash

This file provides guidance for AI assistants working in this repository. It covers the project purpose, codebase structure, development workflows, and conventions to follow.

---

## Project Overview

**Thread Stash** is an embroidery floss and project management web application. It allows users to:

- See every DMC colour, mark how many skeins they own, and import a list from another app
- Add, edit and delete embroidery projects, and see which threads are still missing
- Simplify a cross stitch pattern (PDF or screenshot), or make one from a picture, using threads they own
- Calculate required fabric dimensions based on stitch counts
- Estimate floss usage (in skeins) based on stitch count, strands, and fabric type

The application is built with **Next.js 16 (App Router)**, **React 19**, **PostgreSQL**, and **Bootstrap 5**, deployed on Vercel.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack for dev and build) |
| Language | TypeScript 6 (strict mode) |
| UI Library | Bootstrap 5.3 + SCSS |
| Icons | Font Awesome (React) |
| Database | PostgreSQL via `postgres` npm package (v4) |
| Fonts | Gabarito (headings) and Figtree (text), Google Fonts via `next/font` |
| PDF | `pdfjs-dist` (reading patterns), `jspdf` (saving them), both loaded only when used |
| Linting | ESLint 9 (flat config) + `eslint-config-next` (includes TypeScript ESLint) |
| Formatting | Prettier (integrated via eslint-plugin-prettier) |
| Styling | Sass/SCSS |

---

## Directory Structure

```
src/
├── app/
│   ├── layout.tsx            # Root layout (Nav, fonts)
│   ├── page.tsx              # Redirects to /threads, or to the demo when locked
│   ├── manifest.ts           # Makes every page part of the home screen app
│   ├── actions.ts            # Server actions: every change goes through here
│   ├── threads/              # Stash: shade card, thread sheet, list import
│   ├── projects/             # Project list, new project, [id] detail with edit and delete
│   ├── simplify/             # Pattern simplifier (runs in the browser)
│   ├── calculators/          # Fabric and floss calculators
│   └── demo/                 # Public copy of the pages above, with made-up data
├── components/               # Nav, Sheet, Skein, Unlock (the lock in the header), CopyList
├── lib/
│   ├── access.ts             # Passcode check for everything in the database
│   ├── data.ts               # All database queries
│   ├── clean.ts              # Cleans what people typed, for the actions and the demo
│   ├── demo/                 # The demo's sample data and its stand-in for data.ts
│   ├── types.ts              # Domain interfaces
│   ├── dmc.ts, dmc-colors.json  # DMC numbers, names, approximate colours
│   ├── families.ts           # Shade card grouping
│   ├── calc.ts               # Skein and fabric formulas
│   └── pattern/              # Reading, simplifying and exporting patterns
└── styles/
```

---

## Development Workflow

### Prerequisites

- Node.js 20.9 or later (required by Next.js 16)
- A PostgreSQL database (local or remote)

### Environment Variables

Create a `.env.local` file with:

```
POSTGRES_URL=postgres://user:password@host:port/database
STASH_PASSCODE=a-passcode-you-choose
```

The `POSTGRES_URL` is required — the database connection uses SSL (`ssl: 'require'`), so a remote connection is expected by default.

`STASH_PASSCODE` unlocks everything that uses the database. Without it the stash stays locked for everyone. While it is locked, `/threads`, `/projects` and `/simplify` redirect to their copies under `/demo`, and the header shows a lock icon that opens the passcode field. `/calculators` and `/demo` are public. An address gets 10 passcode tries in 15 minutes (`src/lib/tries.ts`), counted in the server's memory, so use a long passcode.

### Common Commands

```bash
npm run dev     # Start development server at http://localhost:3000
npm run build   # Production build
npm run start   # Start production server
npm test        # Run the tests against a throwaway local database
npm run lint    # Run ESLint (`eslint .`; reports warnings/errors)
```

`next build` no longer runs ESLint (Next.js 16 removed `next lint`), so run `npm run lint` separately. Type checking still runs during `next build`; `npx tsc --noEmit` checks types on its own.

Every page that reads the database is rendered per request, so `npm run build` doesn't need a database.

`npm test` runs `tests/` with Node's built-in runner through `tsx`. The tests start their own throwaway PostgreSQL server and never read `POSTGRES_URL`, so they can't touch real data. They need the PostgreSQL server programs installed (`pg_config` on the `PATH`, or `PG_BIN` set to their folder), `openssl`, and a non-root user.

---

## Architecture and Key Patterns

### React Server Components (RSC)

The project uses the Next.js App Router with React Server Components as the default. Follow these rules:

- **Server components** (no directive): Fetch data directly with `async/await`, call functions from `src/lib/data.ts`. These are the default for `page.tsx` and data-fetching component files.
- **Client components** (`'use client'`): Required for any component using React hooks (`useState`, `useRouter`, etc.) or browser event listeners. The `'use client'` directive must be at the top of the file.

**Pattern used:** page-level server component fetches data and passes it as props to client components where interactivity is needed.

### Data Layer (`src/lib/data.ts`)

All database interactions live here. The `postgres` package is used with tagged template literals for safe, parameterized SQL:

```ts
const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchThreads() {
  return await sql<ThreadList[]>`SELECT ...`;
}
```

- Always wrap queries in `try/catch` and re-throw with a human-readable message.
- Use generic type parameters (e.g., `sql<ThreadList[]>`) to get typed results.
- Only call data functions from server components.

### Private Data

Anyone can open the site, but the database is private. Every function in `data.ts` that reads must call `requireUnlocked()` first. A page that reads must check `isUnlocked()` before it does, and `redirect()` to its copy under `/demo` when it is locked. The root layout reads the passcode cookie for the header's lock, so every page is rendered per request.

Every server action in `src/app/actions.ts` must call `isUnlocked()` before it writes, and must clean its input. Functions in `data.ts` that write are only called from there.

### Demo

`/demo` shows the real screens with made-up data from `src/lib/demo/sample.ts`. It must never use the database. Changes live in React state (`demo-provider.tsx`) and reset on reload. `demo-note.tsx` says on each page what is made up.

- Screens shared with the demo get their changes from `useStashActions()`, never straight from `@/app/actions`. A new action also needs a demo version, and a line in `stash-actions.tsx` that wraps it in `safely()` so a lost connection shows a message instead of crashing the page; the type check fails without either.
- Links between main pages on those screens use `AppLink` or `useBase()`, so they stay inside the demo.

### Home Screen App

`src/app/manifest.ts` lets the whole site run without browser controls when it is added to a phone's home screen. There is no Back or Reload button there, so every page needs its own way back. Save files with `saveFile()` (`src/lib/save-file.ts`): on an iPhone, a plain download opens a preview with no way back.

### Patterns Stay on the Device

`/simplify` reads patterns and pictures in the browser. **Never upload, store or log them.** Saving a project sends only its name, DMC numbers and skeins. Screenshots are read in a web worker (`screenshot.worker.ts`), because a large one takes seconds. The files in `src/lib/pattern/*.js` are plain JavaScript; the typed way in is `model.ts`, `open-file.ts` and `export-pdf.ts`. A PDF saved here carries its pattern in its metadata (`saved-pattern.ts`), so it can be opened again. The pattern's key decides colours, not the tint printed on the chart.

### Type Definitions (`src/lib/types.ts`)

Domain model interfaces live here. Interfaces use inheritance to share common fields:

```
Thread → ThreadList
Project → ProjectSummary, ProjectDetails
```

Add new domain types here. Use `interface`, not `type alias`, for consistency with existing code.

### Styling

- **Bootstrap 5** is the primary UI framework. Use Bootstrap utility classes and grid system (`container`, `row`, `col-sm-*`, etc.) whenever possible.
- **Global styles** are in `src/styles/globals.scss`. It loads Bootstrap with `@use 'bootstrap/scss/bootstrap' with (...)` and defines base styles. Use `@use`, not the deprecated `@import`, in our own Sass. Bootstrap 5.3 still uses `@import` internally; `sassOptions.quietDeps` in `next.config.ts` hides those dependency warnings.
- **Custom SCSS variables** (e.g., `$primary`, `$primary-dark`) are in `src/styles/custom.scss`. To override a Bootstrap default, pass the variable in the `with (...)` block of the Bootstrap `@use` in `globals.scss`.
- **CSS Modules** (`.module.scss`) are used for page-specific styles that shouldn't be global.
- Do not use Tailwind, styled-components, or CSS-in-JS.

### Navigation

The nav is in `src/components/layout/nav.tsx` and is rendered in the root layout. Add new top-level routes there.

### Bootstrap JS

Bootstrap's JavaScript isn't loaded. Dialogs use `src/components/sheet.tsx`, disclosures use `<details>`.

---

## Code Conventions

### File Naming

- React component files: **PascalCase** for the component itself, but **kebab-case** for the file name (e.g., `stash-board.tsx` exports `StashBoard`).
- Library/utility files: kebab-case (e.g., `fabric-count.ts`).
- Styles: kebab-case (e.g., `globals.scss`, `stash.module.scss`).

### Imports

Imports are automatically sorted by `eslint-plugin-simple-import-sort`. The enforced order is:

1. External packages (e.g., `react`, `next`, `postgres`)
2. Internal aliases (`@/lib/...`, `@/components/...`)
3. Relative imports (`./component-name`)

Always use the `@/` path alias for imports from `src/` rather than relative paths that traverse up directories.

### Formatting (Prettier via ESLint)

- Single quotes for strings: `'value'`
- JSX single quotes: `<Component prop='value' />`
- 2-space indentation
- Files must end with a newline (`eol-last`)
- Max 1 blank line between code blocks
- No trailing spaces

Run `npm run lint` to check. ESLint is configured to warn (not error) on most formatting issues.

### TypeScript

- Strict mode is enabled — no implicit `any`.
- Prefer `interface` over `type` for object shapes.
- Use generic type parameters with `sql<MyType[]>` for all database queries.
- Type async page props correctly — Next.js passes `searchParams` as a `Promise`:
  ```ts
  async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
    const { id } = await searchParams;
  }
  ```

### Calculator Logic

The floss calculator uses this formula:

```
stitchesPerSkein = 255 × (fabricCount / strands)
skeins = ceil((stitchCount / stitchesPerSkein) × 10) / 10  // rounded up to 1 decimal
```

When stitching over two (linen), the effective `fabricCount` is halved before calculation.

The fabric count options are defined in `src/lib/fabric-count.ts` and split into Aida (11–24) and Evenweave/Linen (25–46) ranges.

---

## Database Schema

The application expects these PostgreSQL tables:

| Table | Key Columns |
|---|---|
| `collection` | `id`, `name` |
| `thread` | `id`, `number`, `name`, `color`, `amount` (skeins owned), `is_discontinued`, `collection_id` |
| `project` | `id`, `name`, `status`, `created_at` |
| `project_thread` | `project_id`, `thread_id`, `amount` (skeins needed) |

Relationships:
- `thread.collection_id → collection.id`
- `project_thread.project_id → project.id`
- `project_thread.thread_id → thread.id`

---

## Adding New Features

### New Page

1. Create a directory under `src/app/<feature-name>/`.
2. Add `page.tsx` as an async server component.
3. If the page needs interactive client components, create them as separate files with `'use client'`.
4. Add the route to the nav in `src/components/layout/nav.tsx`.

### New Database Query

1. Add the query function to `src/lib/data.ts`.
2. Add or extend interfaces in `src/lib/types.ts` as needed.
3. Call the function only from server components or other server-side code.

### New UI Component

- Place reusable components in `src/components/`.
- Place page-specific components co-located with their `page.tsx`.
- Mark as `'use client'` only if hooks or browser APIs are needed.

---

## External Integrations

- **Database:** PostgreSQL accessed via the `postgres` npm package. Connection requires `POSTGRES_URL` env var with SSL.
- **DMC colours:** compiled by MakeBead (CC BY 4.0). Keep the credit on `/simplify`.
- **Fonts:** Gabarito and Figtree loaded via `next/font/google` in the root layout.

---

## Known Problems

Left for later on purpose, both in `readStash` (`src/lib/pattern/stash.js`):

- **Pasted lists can lose numbers.** Comma lists wrapped over three or more lines are read as a table, so only one column is kept. One odd word or number, as in `310, 3371 and 939` or `310, E168, 939`, keeps only the first number. "Replace my stash" then sets the dropped ones to 0.
- **Some amount columns are ignored.** With a heading such as "Number of skeins" or "Total", or none, every thread imports as 1 skein, including those with 0 in stock.

---

## Things That Don't Exist (Yet)

- No component or browser tests (`tests/` covers reading a list, saving a stash and the lock on reading only)
- No CI/CD pipeline configuration
- No user accounts (one shared passcode protects the database)
- No API routes (reads use RSC, changes use server actions)
- No global state management library
