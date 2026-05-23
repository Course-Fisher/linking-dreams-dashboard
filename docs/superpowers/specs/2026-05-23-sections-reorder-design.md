# Sections Reorder: Drag-and-Drop with @dnd-kit

## Goal
Add drag-and-drop reordering of course sections using `@dnd-kit` on the frontend. Backend already supports `PATCH /courses/:courseId/sections/reorder`.

## Changes

### 1. Install @dnd-kit
- `@dnd-kit/core` and `@dnd-kit/sortable`

### 2. Frontend API — `api-sections.ts`
- Add `useReorderSections` mutation → `PATCH /courses/:courseId/sections/reorder`
- Request body: `{ orders: { id: number; order: number }[] }`
- Invalidate `sectionsKeys.lists(courseId)` on success

### 3. Component — `views/tabs/sections.tsx`
- Switch from `md:grid-cols-2` grid to single-column `<DndContext>` + `<SortableContext>` vertical list
- `CourseSectionItem` uses `useSortable` from `@dnd-kit/sortable`
- `GripVerticalIcon` wired as drag handle via `<DragHandle>` pattern
- Local state tracks section order for immediate visual feedback
- `onDragEnd` handler:
  - If same position → no-op
  - Compute new order: `orders.map((item, i) => ({ id: Number(item.id), order: i + 1 }))`
  - Call `useReorderSections.mutate({ orders })`
- On error → `toast.error("Failed to reorder sections")`, refetch sections query

### 4. Edge Cases
- Same position drag → skip mutation
- Only 1 section → nothing draggable (already non-functional)
- Delete a section → query invalidates, list refreshes, no extra work needed
- Concurrent create → standard optimistic via query invalidation

## Non-Goals
- Grid layout DnD (switched to vertical list)
- Drag handle customization beyond the existing `GripVerticalIcon`
- Multi-course section reorder

## Open Questions (Resolved)
- **Grid vs list for DnD?** → Single-column list (simpler, user approved)
- **Auto-save vs manual Save button?** → Auto-save on drag end (user approved)
