# Sections Reorder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add drag-and-drop section reordering using @dnd-kit in the course sections tab.

**Architecture:** Install `@dnd-kit/core` and `@dnd-kit/sortable`, add `useReorderSections` mutation hitting `PATCH /courses/:courseId/sections/reorder`, refactor `CourseSectionTab` from grid to sortable vertical list with `GripVerticalIcon` as drag handle.

**Tech Stack:** React 19, @dnd-kit/core, @dnd-kit/sortable, TanStack Query, Axios

---

### Task 1: Install @dnd-kit

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install packages**

```bash
npm install @dnd-kit/core @dnd-kit/sortable
```

---

### Task 2: Add useReorderSections mutation

**Files:**
- Modify: `src/features/shared/courses/api-sections.ts`

- [ ] **Step 1: Add useReorderSections to api-sections.ts**

Add after `useDeleteSection` at the bottom of the file:

```typescript
export function useReorderSections(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (orders: { id: number; order: number }[]) => {
			const response = await axiosInstance.patch<{ success: boolean }>(
				`/courses/${courseId}/sections/reorder`,
				{ orders },
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: sectionsKeys.lists(courseId),
			});
			queryClient.invalidateQueries({
				queryKey: coursesKeys.detail(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: () => {
			queryClient.invalidateQueries({
				queryKey: sectionsKeys.lists(courseId),
			});
		},
	});
}
```

Note: Global axios error interceptor already shows error toasts. `onError` refetches original data on failure.

- [ ] **Step 2: Run lint to verify**

```bash
npm run check
```

Expected: No errors.

---

### Task 3: Refactor sections tab for drag-and-drop

**Files:**
- Modify: `src/features/shared/courses/views/tabs/sections.tsx`

This task rewrites `CourseSectionItem` to use `useSortable` and `CourseSectionTab` to use `DndContext` + `SortableContext` with a vertical list strategy.

- [ ] **Step 1: Rewrite CourseSectionItem with useSortable**

Replace the entire `CourseSectionItem` function. Key changes:
- Use `useSortable({ id: item.id })` to get `setNodeRef`, `attributes`, `listeners`, `transform`, `transition`
- Attach `setNodeRef` to the outer element, `listeners` to the drag handle
- Apply `transform` and `transition` as inline styles
- Use CSS `opacity` on the `ItemMedia` drag handle area for drag-over state (`isDragging`)

Replace lines 36-101 with a `CourseSectionItem` that uses `useSortable`:

```typescript
function CourseSectionItem({ item }: { item: ISection }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateSection(item.courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteSection(item.courseId, () =>
		setIsDeleteOpen(false),
	);

	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: item.id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
		opacity: isDragging ? 0.5 : 1,
	};

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<Item variant={item.isPublished ? "primary" : "muted"}>
					<ItemMedia variant="icon" {...attributes} {...listeners}>
						<GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{item.title}</ItemTitle>
						<ItemDescription>{item.description}</ItemDescription>
					</ItemContent>
					<ItemActions>
						<Button
							variant="ghost"
							size="icon-sm"
							onClick={() => setIsEditOpen(true)}
						>
							<EditIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							onClick={() => setIsDeleteOpen(true)}
						>
							<TrashIcon />
						</Button>
					</ItemActions>
				</Item>
			</div>

			{isEditOpen && (
				<EditDialog
					title="Edit"
					description="Update the content of the section"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<SectionForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
					/>
				</EditDialog>
			)}

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</>
	);
}
```

- [ ] **Step 2: Update imports at top of file**

Replace the existing imports (lines 1-34) with:

```typescript
"use client";

import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useQuery } from "@tanstack/react-query";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "#/components/ui/item";
import { getSectionsOptions, useCreateSection, useDeleteSection, useReorderSections, useUpdateSection } from "#/features/shared/courses/api-sections";
import { SectionForm } from "#/features/shared/courses/components/section-form";
import type { ISection } from "#/features/shared/courses/types/section";
```

- [ ] **Step 3: Rewrite CourseSectionTab with DndContext**

Replace the `CourseSectionTab` function (lines 104-149). Key changes:
- Add `useReorderSections` hook
- Add sensors for pointer/touch
- Replace `div.grid` with `<DndContext>` + `<SortableContext>` + vertical list div
- Add `handleDragEnd` that computes new order array and calls mutation

```typescript
export function CourseSectionTab({
	courseId,
	isAdmin,
}: {
	courseId: string;
	isAdmin?: boolean;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const createMutation = useCreateSection(courseId, () => setIsOpen(false));
	const reorderMutation = useReorderSections(courseId);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
	);

	const sections = data?.data ?? [];

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over || active.id === over.id) return;

		const oldIndex = sections.findIndex((s) => s.id === active.id);
		const newIndex = sections.findIndex((s) => s.id === over.id);
		if (oldIndex === -1 || newIndex === -1) return;

		const reordered = [...sections];
		const [moved] = reordered.splice(oldIndex, 1);
		reordered.splice(newIndex, 0, moved);

		const orders = reordered.map((item, i) => ({
			id: Number(item.id),
			order: i + 1,
		}));
		reorderMutation.mutate(orders);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Sections</CardTitle>
				<CardDescription>Manage sections</CardDescription>
				{!isAdmin && (
					<CardAction>
						<CreateDialog
							title="Create Section"
							description="Create new section"
							isOpen={isOpen}
							onOpenChange={setIsOpen}
						>
							<SectionForm
								onSubmit={(values) => createMutation.mutate(values)}
								isPending={createMutation.isPending}
							/>
						</CreateDialog>
					</CardAction>
				)}
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<DndContext
						sensors={sensors}
						collisionDetection={closestCenter}
						onDragEnd={handleDragEnd}
					>
						<SortableContext
							items={sections.map((s) => s.id)}
							strategy={verticalListSortingStrategy}
						>
							<div className="flex flex-col gap-2">
								{sections.map((item) => (
									<CourseSectionItem key={item.id} item={item} />
								))}
							</div>
						</SortableContext>
					</DndContext>
				)}
			</CardContent>
		</Card>
	);
}
```

- [ ] **Step 4: Run lint to verify**

```bash
npm run check
```

Expected: No errors.

---

### Task 4: Build verification

- [ ] **Step 1: Run full check**

```bash
npm run check
```

Expected: Clean, no errors.
