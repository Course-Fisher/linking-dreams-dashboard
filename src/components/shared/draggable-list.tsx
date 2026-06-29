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

interface DraggableListProps<T> {
	items: T[];
	renderItem: (item: T, index: number) => React.ReactNode;
	getItemId: (item: T) => string;
	onReorder: (orders: { id: number; order: number }[]) => void;
	isPending?: boolean;
}

export function DraggableList<T>({
	items,
	renderItem,
	getItemId,
	onReorder,
	isPending,
}: DraggableListProps<T>) {
	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
	);

	function handleDragEnd(event: DragEndEvent) {
		if (isPending) return;

		const { active, over } = event;
		if (!over || active.id === over.id) return;

		const oldIndex = items.findIndex(
			(_, i) => getItemId(items[i]) === active.id,
		);
		const newIndex = items.findIndex(
			(_, i) => getItemId(items[i]) === over.id,
		);
		if (oldIndex === -1 || newIndex === -1) return;

		const reordered = [...items];
		const [moved] = reordered.splice(oldIndex, 1);
		reordered.splice(newIndex, 0, moved);

		const orders = reordered.map((item, i) => ({
			id: Number(getItemId(item)),
			order: i + 1,
		}));
		onReorder(orders);
	}

	return (
		<div className={isPending ? "pointer-events-none opacity-60" : ""}>
			<DndContext
				sensors={sensors}
				collisionDetection={closestCenter}
				onDragEnd={handleDragEnd}
			>
				<SortableContext
					items={items.map(getItemId)}
					strategy={verticalListSortingStrategy}
				>
					<div className="flex flex-col gap-2">
						{items.map((item, index) => (
							<div key={getItemId(item)}>{renderItem(item, index)}</div>
						))}
					</div>
				</SortableContext>
			</DndContext>
		</div>
	);
}
