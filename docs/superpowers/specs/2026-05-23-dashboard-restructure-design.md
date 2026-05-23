# Dashboard Folder Structure & Code Organization Restructure

## Goal
Reorganize the dashboard frontend into a feature-sliced architecture with clean domain boundaries, removing unused code and empty directories.

## Current State Issues

### Dead/Unused Code (to delete)
1. **Starter template artifacts:**
   - `src/components/demo.FormComponents.tsx` — TanStack Form demo, imports nonexistent module
   - `src/components/Header.tsx` — TanStack Start template header, not imported anywhere
   - `src/components/Footer.tsx` — TanStack Start template footer, not imported anywhere

2. **Unused feature code:**
   - `src/features/admin/instructors/components/data-table/` (4 files: actions, columns, filters, index) — never imported
   - `src/features/common/components/table/columns/` (7 files: announcement, course, enrollment, lesson, notification, section, wishlist) — never imported
   - `src/components/common/table/data-table-actions.tsx` — never imported

3. **Empty directories (to remove):**
   - `src/components/shared/`
   - `src/features/admin/courses/components/`
   - `src/features/admin/courses/views/`
   - `src/features/admin/instructors/mutations/`
   - `src/features/admin/instructors/queries/`
   - `src/features/admin/instructors/types/`
   - `src/features/admin/students/mutations/`
   - `src/features/admin/students/queries/`
   - `src/features/admin/students/types/`

### Structural Problems (to fix)

| Problem | Detail |
|---------|--------|
| `features/common/` organized by concern | api/types/schemas/components/views split make finding domain code hard |
| `features/common/api/courses.ts` bloated | 344 lines mixing courses, sections, and lessons APIs |
| Layout components in `src/components/` root | Header/Footer/sidebars/nav mixed with shared UI components |
| `components/common/` vs `components/shared/` | common has real content, shared is empty — wrong naming |
| `features/admin/api/banners.ts` is orphaned | Only admin API file separated from common — should be inline in banners/ |
| `features/admin/courses/*` dirs empty | Course views live in `features/common/views/courses/` instead |

## Target Structure

```
src/
├── layout/                          ← NEW: app-wide layout shell
│   ├── header-breadcrumb.tsx
│   ├── nav-user.tsx
│   ├── nav-secondary.tsx
│   ├── notification-bell.tsx
│   └── ThemeToggle.tsx
├── components/
│   ├── ui/                          ← shadcn primitives (unchanged)
│   └── shared/                      ← RENAMED from common/
│       ├── data-table.tsx, error-state.tsx, loading-state.tsx
│       ├── feature-header.tsx, image-upload.tsx, stepper.tsx
│       ├── combobox.tsx
│       ├── dialog/ (create, delete, edit)
│       └── tiptap/ (index, menubar)
├── features/
│   ├── admin/
│   │   ├── layout/                  ← MOVED from src/components/ root
│   │   │   └── admin-sidebar.tsx
│   │   ├── banners/
│   │   │   ├── api.ts               ← MOVED from admin/api/banners.ts
│   │   │   ├── types/
│   │   │   ├── components/
│   │   │   └── views/
│   │   ├── dashboard/               ← api.ts kept, charts/ moved inline
│   │   │   └── api.ts
│   │   ├── instructors/
│   │   │   ├── api.ts
│   │   │   ├── components/
│   │   │   └── views/
│   │   ├── students/
│   │   │   ├── api.ts
│   │   │   ├── components/
│   │   │   └── views/
│   │   └── transactions/
│   │       ├── api.ts
│   │       ├── components/
│   │       └── views/
│   ├── instructor/
│   │   ├── layout/                  ← MOVED from src/components/ root
│   │   │   └── instructor-sidebar.tsx
│   │   ├── dashboard/
│   │   │   └── api.ts
│   │   ├── documents/
│   │   │   ├── api.ts
│   │   │   └── types/
│   │   ├── onboarding/
│   │   │   ├── api.ts
│   │   │   ├── schema.ts
│   │   │   └── views/
│   │   ├── students/
│   │   │   ├── api.ts
│   │   │   ├── components/
│   │   │   └── views/
│   │   └── transactions/
│   │       ├── api.ts
│   │       ├── components/
│   │       └── views/
│   └── shared/                      ← RENAMED from common/
│       ├── courses/                  ← CONSOLIDATED from 6+ locations
│       │   ├── api.ts               ← course CRUD + dashboard (from common/api/courses.ts)
│       │   ├── api-sections.ts      ← sections (split from courses.ts)
│       │   ├── api-lessons.ts       ← lessons (split from courses.ts)
│       │   ├── types/
│       │   │   ├── index.ts (from common/types/{course,section,lesson}.ts)
│       │   │   └── ...
│       │   ├── schemas/
│       │   │   ├── index.ts (from common/schemas/{course,section,lesson}.ts)
│       │   │   └── ...
│       │   ├── components/
│       │   │   ├── course-form.tsx      (from common/components/form/course.tsx)
│       │   │   ├── course-form/         (from common/components/form/course/)
│       │   │   ├── section-form.tsx     (from common/components/form/section.tsx)
│       │   │   └── lesson-form.tsx      (from common/components/form/lesson.tsx)
│       │   └── views/               ← MOVED from common/views/courses/
│       │       ├── list.tsx
│       │       ├── create.tsx
│       │       ├── edit.tsx
│       │       ├── details.tsx
│       │       └── tabs/ (announcements, enrollments, reviews, sections)
│       ├── announcements/
│       │   ├── api.ts
│       │   ├── types/
│       │   ├── schemas/
│       │   └── components/
│       │       ├── announcement-form.tsx (from common/components/form/announcement.tsx)
│       │       └── ... (no more unused table/columns/)
│       ├── categories/
│       │   └── api.ts               ← (also needs types/)
│       ├── enrollments/
│       │   ├── api.ts
│       │   └── types/
│       ├── notifications/
│       │   ├── api.ts
│       │   ├── types/
│       │   ├── schemas/
│       │   └── components/
│       │       └── notification-form.tsx (from common/components/form/notification.tsx)
│       ├── reviews/
│       │   ├── api.ts
│       │   ├── types/
│       │   └── schemas/
│       ├── students/
│       │   ├── api.ts
│       │   └── types/
│       ├── transactions/
│       │   ├── api.ts
│       │   ├── types/
│       │   ├── schemas/
│       │   ├── utils/
│       │   │   └── transaction.ts
│       │   └── components/
│       │       └── verify-transaction-dialog.tsx (from common/components/)
│       └── wishlists/
│           ├── api.ts
│           ├── types/
│           └── components/
├── integrations/                    ← unchanged
├── hooks/                          ← unchanged
├── lib/                            ← unchanged
├── routes/                         ← unchanged (only import paths change)
├── types.ts
├── router.tsx
├── routeTree.gen.ts
└── styles.css
```

## Key Decisions

1. **Domain modules own their API, types, schemas, components, and views** — No more cross-cutting concern-based directories
2. **Sections and lessons live under courses/ domain** — They are sub-entities of courses, not independent domains
3. **Banner type moves from shared to admin/banners/** — Banners are admin-only, no other role uses them
4. **Document type moves from shared to instructor/documents/** — Documents are instructor-only
5. **Dashboard charts stay in dashboard feature** — The chart components (`total-enrollments.tsx`, `total-visitors.tsx`) are admin/instructor specific, so they move to `admin/dashboard/components/` and instructor equivalent
6. **No barrel exports between domain modules** — Each domain module is independent; external consumers import directly from the module path
7. **Categories is a simple API-only module** — No components or views needed (just API + types)

## Migration Phases

### Phase 1: Delete unused code
- Remove 3 starter template files (demo.FormComponents, Header, Footer)
- Remove 4 unused data-table files from admin/instructors
- Remove 7 unused table column files from features/common/components/table/columns/
- Remove data-table-actions.tsx
- Remove all empty directories

### Phase 2: Move layout components
- Move sidebars to features/admin|instructor/layout/
- Move navigation/theme components to src/layout/
- Update all import paths

### Phase 3: Rename components/common → components/shared
- Move directory content
- Update all 30 import paths

### Phase 4: Restructure features/common → features/shared domain modules
- Split by domain (courses, announcements, categories, etc.)
- Move views, components, forms, types, schemas into each domain
- Split courses.ts into courses/api.ts, api-sections.ts, api-lessons.ts
- Move banners API inline into admin/banners/
- Update all ~130 import paths

## Verification
- `npm run build` must succeed with zero errors
- `npm run check` (biome lint) must pass
- No dangling import paths
