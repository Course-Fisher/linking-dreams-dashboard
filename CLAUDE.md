# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Admin/instructor dashboard for the **Linking Dreams** learning platform. It is a frontend-only app (`rsc: false`) built on TanStack Start that talks to a **separate external backend** (`VITE_API_URL`, default `https://linking-dreams-backend.onrender.com`). There is no backend logic in this repo — do not implement database queries or external integrations here. Auth and base routing are already wired up; build features on top.

## Commands

Package manager is **bun**. Use it (install shadcn components via `bunx shadcn@latest add <name>`).

```sh
bun dev         # vite dev server on port 8000
bun run build   # production build (Nitro output, deployed to Netlify)
bun run test    # vitest run (one-shot) — "bun test" is Bun's own test runner, not this
bun run check   # biome check (lint + format), the combined gate
bun run lint    # biome lint only
bun run format  # biome format only
```

Run a single test: `bunx vitest run path/to/file.test.ts` (or `bunx vitest -t "test name"`).

**Formatting is non-negotiable and unusual**: Biome with **tabs** for indentation and **double quotes**. Biome intentionally ignores `src/components/**`, `src/routeTree.gen.ts`, and `src/styles.css` — don't try to lint/format those.

## Two skill systems — read them before coding

1. **`.agents/skills/`** is the project's ground truth for the stack. Before implementing a feature or pattern, consult the relevant `SKILL.md`: `tanstack-start-best-practices`, `tanstack-router-best-practices`, `tanstack-query-best-practices`, `better-auth-best-practices`, `shadcn`, `frontend-design`, `ui-ux-pro-max`. `skills-lock.json` pins their sources. `agent.md` holds the fuller charter.
2. Design specs and plans for in-flight work live in `docs/superpowers/specs/` and `docs/superpowers/plans/`.

## Architecture

### Path aliases
`#/*` and `@/*` both map to `src/*`. Both appear in the codebase; `#/` is the canonical one (declared in `package.json` `imports`).

### Routing (TanStack Router, file-based)
`src/routes/` is compiled into `src/routeTree.gen.ts` (generated — never edit by hand). Structure:
- `__root.tsx` — shell, theme init script, devtools, `IUser` and router context types.
- `_protected.tsx` — auth gate; redirects to `/login` if no session.
- `_protected/admin.tsx` and `_protected/instructor.tsx` — role layouts. Each renders its sidebar + header inside a `SidebarProvider`, subscribes to `useNotificationsStream()`, and gates access by **organization kind** (admin requires `organization.kind === "platform"`, setting an active org if none). Routes nest under these.

Two parallel role trees (`admin/`, `instructor/`) often render the **same** feature views from `features/shared/`.

### Feature-slice pattern (the core convention)
Code is organized by feature under `src/features/{admin,instructor,shared}/<feature>/`. Most live in `shared/` and are reused by both roles. Each slice follows a fixed file layout:

- `services.ts` — raw axios calls to the backend (return typed data).
- `queries.ts` — `queryOptions` / `infiniteQueryOptions` factories wrapping services.
- `mutations.ts` — `useMutation` hooks that invalidate query keys on success.
- `constants.ts` — the query-key factory (e.g. `coursesKeys.all`, `.lists(params)`, `.detail(id)`). **Invalidation depends on these being consistent.**
- `schema.ts` — Zod schemas + inferred payload types (`ICreate*Payload`, `IUpdate*Payload`).
- `types.ts` — domain entity interfaces (`ICourse`, etc.).
- `components/` and `views/` — UI; route files are thin wrappers that render a view.

When adding a feature, replicate this layout. Route components stay thin — they import a view from the feature slice.

### Data fetching rules
- All async state goes through **TanStack Query**. Never fetch in `useEffect`.
- Use route `loader`s for data required before render; prefer optimistic updates for mutations.
- Backend calls go through `src/lib/api-client.ts` (`axiosInstance`): `withCredentials: true`, and a response interceptor that `toast.error`s the backend's `message` on failure — so individual mutations usually don't need their own error toasts.
- Pagination types are centralized in `src/types.ts` (`IPaginatedResponse<T>`, cursor/search/status param shapes).

### Auth (Better Auth)
`src/lib/auth-client.ts` configures `authClient` with `adminClient`, `organizationClient`, and an additional `accountType` user field. Use `authClient.useSession()` for session state and `authClient.organization.*` for org switching. Cookies carry auth (`credentials: "include"`); the org context determines which dashboard a user sees.

### UI stack
shadcn (`style: radix-nova`, base color neutral, lucide icons) in `src/components/ui/`, Tailwind v4 (config-less, via `src/styles.css`), `@base-ui`/`radix-ui` primitives, recharts for charts, tiptap for rich text (`src/components/tiptap/`), dnd-kit for drag-and-drop reordering, sonner for toasts. Theme (light/dark/auto) is set by an inline script in `__root.tsx` + `next-themes`. The React Compiler is enabled (babel preset in `vite.config.ts`).

## Environment
Copy `.env.example` to `.env`. Key vars: `VITE_API_URL`, `VITE_BETTER_AUTH_URL` (both point at the backend), `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`.
