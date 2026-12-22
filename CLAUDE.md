# CLAUDE.md — Thread Stash

This file provides guidance for AI assistants working in this repository. It covers the project purpose, codebase structure, development workflows, and conventions to follow.

---

## Project Overview

**Thread Stash** is an embroidery floss and project management web application. It allows users to:

- Browse their thread/floss inventory organized by collection
- Manage embroidery projects and the threads assigned to them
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
| Font | Roboto (Google Fonts via `next/font`) |
| Linting | ESLint 9 (flat config) + `eslint-config-next` (includes TypeScript ESLint) |
| Formatting | Prettier (integrated via eslint-plugin-prettier) |
| Styling | Sass/SCSS |

---

## Directory Structure

```
thread-stash/
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── layout.tsx              # Root layout (Nav, BootstrapClient, fonts)
│   │   ├── page.tsx                # Home page
│   │   ├── projects/               # Projects feature
│   │   │   ├── page.tsx            # Server component: project list + detail panel
│   │   │   ├── page.module.scss    # Scoped styles for the projects page
│   │   │   ├── project-details.tsx # Server component: fetches and renders one project
│   │   │   ├── project-list-item.tsx # Client component: clickable list item
│   │   │   ├── project-selector.tsx  # Client component: selection behavior
│   │   │   └── dismiss-button.tsx    # Client component: dismiss panel button
│   │   ├── threads/
│   │   │   └── page.tsx            # Server component: thread list by collection
│   │   ├── floss-calculator/
│   │   │   ├── page.tsx            # Server component: page wrapper
│   │   │   └── calculator.tsx      # Client component: floss usage calculator
│   │   └── fabric-calculator/
│   │       ├── page.tsx            # Server component: page wrapper
│   │       └── calculator.tsx      # Client component: fabric size calculator
│   ├── components/
│   │   └── layout/
│   │       └── nav.tsx             # Top navigation bar (client component)
│   ├── lib/
│   │   ├── types.ts                # TypeScript interfaces for domain models
│   │   ├── data.ts                 # All database query functions
│   │   ├── utils.ts                # Utility/helper functions
│   │   ├── fabric-count.ts         # Fabric count constants (Aida + Linen/Evenweave)
│   │   └── bootstrap-client.ts    # Client component that initializes Bootstrap JS
│   └── styles/
│       ├── globals.scss            # Global styles, imports Bootstrap
│       └── custom.scss             # Custom SCSS variables and theme overrides
├── public/                         # Static assets (SVGs)
├── next.config.ts                  # Next.js config (Unsplash image domain, Sass options)
├── tsconfig.json                   # TypeScript config
├── eslint.config.mjs               # ESLint flat config
├── .prettierignore
├── package.json
└── package-lock.json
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
```

The `POSTGRES_URL` is required — the database connection uses SSL (`ssl: 'require'`), so a remote connection is expected by default.

### Common Commands

```bash
npm run dev     # Start development server at http://localhost:3000
npm run build   # Production build
npm run start   # Start production server
npm run lint    # Run ESLint (`eslint .`; reports warnings/errors)
```

`next build` no longer runs ESLint (Next.js 16 removed `next lint`), so run `npm run lint` separately. Type checking still runs during `next build`; `npx tsc --noEmit` checks types on its own.

The `/threads` page is statically prerendered, so `npm run build` needs a reachable database (`POSTGRES_URL`). `/projects` is rendered per request.

There is currently no test suite — no test framework is configured.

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

### Type Definitions (`src/lib/types.ts`)

Domain model interfaces live here. Interfaces use inheritance to share common fields:

```
ProjectThread → Thread → ThreadList
Project → ProjectDetails
```

Add new domain types here. Use `interface`, not `type alias`, for consistency with existing code.

### Styling

- **Bootstrap 5** is the primary UI framework. Use Bootstrap utility classes and grid system (`container`, `row`, `col-sm-*`, etc.) whenever possible.
- **Global styles** are in `src/styles/globals.scss`. It loads Bootstrap with `@use 'bootstrap/scss/bootstrap' with (...)` and defines base styles. Use `@use`, not the deprecated `@import`, in our own Sass. Bootstrap 5.3 still uses `@import` internally; `sassOptions.quietDeps` in `next.config.ts` hides those dependency warnings.
- **Custom SCSS variables** (e.g., `$primary`, `$primary-dark`) are in `src/styles/custom.scss`. To override a Bootstrap default, pass the variable in the `with (...)` block of the Bootstrap `@use` in `globals.scss` (currently only `$primary`).
- **CSS Modules** (`.module.scss`) are used for page-specific styles that shouldn't be global.
- Do not use Tailwind, styled-components, or CSS-in-JS.

### Navigation

The nav is in `src/components/layout/nav.tsx` and is rendered in the root layout. Add new top-level routes there.

### Bootstrap JS Initialization

Bootstrap's JavaScript behaviors (dropdowns, modals, etc.) require client-side initialization. This is handled in `src/lib/bootstrap-client.ts`, which is a client component imported in the root layout. You do not need to import Bootstrap JS elsewhere.

---

## Code Conventions

### File Naming

- React component files: **PascalCase** for the component itself, but **kebab-case** for the file name (e.g., `project-list-item.tsx` exports `ProjectListItem`).
- Library/utility files: kebab-case (e.g., `fabric-count.ts`, `bootstrap-client.ts`).
- Styles: kebab-case (e.g., `globals.scss`, `page.module.scss`).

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
| `thread` | `id`, `number`, `name`, `color`, `is_discontinued`, `collection_id` |
| `project` | `id`, `name`, `status`, `created_at` |
| `project_thread` | `project_id`, `thread_id`, `amount` |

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

- **Images:** Remote images from `images.unsplash.com` are configured in `next.config.ts` for use with the Next.js `<Image>` component.
- **Database:** PostgreSQL accessed via the `postgres` npm package. Connection requires `POSTGRES_URL` env var with SSL.
- **Fonts:** Roboto loaded via `next/font/google` in the root layout.

---

## Things That Don't Exist (Yet)

- No test framework (no Jest, Vitest, or testing library)
- No CI/CD pipeline configuration
- No authentication or authorization
- No API routes (all data fetching is server-side via RSC)
- No global state management library
