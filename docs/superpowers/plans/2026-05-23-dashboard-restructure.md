# Dashboard Restructure Plan

## Goal
Restructure dashboard frontend into feature-sliced architecture, remove dead code, migrate to page-based pagination

## Phases

### Phase 1: Cleanup & Pruning
- [x] Identify and delete unused files (15 files deleted)
- [x] Remove empty directories (9 directories)
- [x] Verify nothing breaks

### Phase 2: Layout & Common Restructure
- [x] Move admin/instructor sidebars to `features/admin|instructor/layout/`
- [x] Move remaining layout components to `src/layout/`
- [x] Rename `components/common/` → `components/shared/` (28 imports updated)
- [x] Create 11 domain modules under `features/shared/`

### Phase 3: Feature Module Creation
- [x] Split `courses.ts` (344 lines) into `api.ts`, `api-sections.ts`, `api-lessons.ts`
- [x] Fix all barrel import paths
- [x] Delete `features/common/`

### Phase 4: Select Component Refactoring
- [x] Create `form-select-field.tsx` — reusable TanStack Form select wrapper
- [x] Create `select-filter.tsx` — reusable filter dropdown with `items` prop
- [x] Refactor 6 consumer files to use new select components

### Phase 5: Global Error Handling
- [x] Add axios response interceptor in `api-client.ts` for global toast error handling
- [x] Remove 22+ local `onError` handlers from 8 api.ts files + 2 component files
- [x] Clean up unused `AxiosError`/`toast` imports from 5 files

### Phase 6: Pagination Migration
- [x] Convert all 9 infinite queries to page-based (`page` param, `initialPageParam: 1`, `hasMore ? allPages.length + 1 : undefined`)
- [x] Fix `IPaginatedResponse` type — removed `pagination` wrapper

### Phase 7: Bug Fixes & Verification
- [x] Fix corrupted `announcements/api.ts` (restored accidentally-deleted functions)
- [x] Fix `<img src="">` warning in `list.tsx:50`
- [x] Fix lint issues across 5 files
- [x] Final lint verification (`npm run check` — clean)

## Verification
- [x] `npm run lint` — clean
- [x] `npm run check` — clean
- [x] `npm run build` — clean
