"use client";

import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useReorderSections } from "#/features/shared/courses/api-sections";
import { SectionItem } from "#/features/shared/courses/components/section-item";
import type { ISection } from "#/features/shared/courses/types/section";

interface SectionListProps {
	sections: ISection[];
	courseId: string;
}

export function SectionList({ sections, courseId }: SectionListProps) {
	const reorderMutation = useReorderSections(courseId);
	const isReordering = reorderMutation.isPending;

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
	);

	function handleDragEnd(event: DragEndEvent) {
		if (isReordering) return;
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
		<div className={isReordering ? "pointer-events-none opacity-60" : ""}>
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
							<SectionItem key={item.id} item={item} />
						))}
					</div>
				</SortableContext>
			</DndContext>
		</div>
	);
}
