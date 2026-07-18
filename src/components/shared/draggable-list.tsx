"use client";

import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	SortableContext,
	sortableKeyboardCoordinates,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";

/** Menu-driven reordering, handed to every row. Dragging is not the only way
 * to sequence a list — keyboard and screen reader users need a path that does
 * not require pointer gestures, and it doubles as the faster path for anyone
 * moving a single row one position. */
export interface ReorderControls {
	moveUp: () => void;
	moveDown: () => void;
	canMoveUp: boolean;
	canMoveDown: boolean;
}

interface DraggableListProps<T> {
	items: T[];
	renderItem: (
		item: T,
		index: number,
		reorder: ReorderControls,
	) => React.ReactNode;
	getItemId: (item: T) => string;
	onReorder: (orders: { id: number; order: number }[]) => void;
	isPending?: boolean;
	/** Human-readable name for a row. Used by the screen-reader announcements —
	 * without it a drag announces a bare id, which tells the user nothing. */
	getItemLabel?: (item: T) => string;
	/** What the rows are, singular, for announcements: "section", "lesson". */
	itemNoun?: string;
}

export function DraggableList<T>({
	items,
	renderItem,
	getItemId,
	onReorder,
	isPending,
	getItemLabel,
	itemNoun = "item",
}: DraggableListProps<T>) {
	// PointerSensor alone left reordering impossible for keyboard and screen
	// reader users — and reordering is the only way to sequence a curriculum,
	// so the list was effectively frozen in creation order for them.
	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	function describe(id: string | number) {
		const index = items.findIndex((item) => getItemId(item) === String(id));
		if (index === -1) return `${itemNoun}`;
		const label = getItemLabel?.(items[index]);
		const position = `position ${index + 1} of ${items.length}`;
		return label ? `${itemNoun} "${label}", ${position}` : `${itemNoun}, ${position}`;
	}

	const announcements = {
		onDragStart({ active }: { active: { id: string | number } }) {
			return `Picked up ${describe(active.id)}. Use the arrow keys to move, space to drop, escape to cancel.`;
		},
		onDragOver({
			active,
			over,
		}: {
			active: { id: string | number };
			over: { id: string | number } | null;
		}) {
			if (!over) return `${describe(active.id)} is no longer over a drop position.`;
			return `${describe(active.id)} was moved over ${describe(over.id)}.`;
		},
		onDragEnd({
			active,
			over,
		}: {
			active: { id: string | number };
			over: { id: string | number } | null;
		}) {
			if (!over) return `${describe(active.id)} was dropped where it started.`;
			return `${describe(active.id)} was dropped over ${describe(over.id)}. Saving the new order.`;
		},
		onDragCancel({ active }: { active: { id: string | number } }) {
			return `Reordering cancelled. ${describe(active.id)} returned to its original position.`;
		},
	};

	function moveItem(oldIndex: number, newIndex: number) {
		if (isPending) return;
		if (oldIndex === -1 || newIndex === -1) return;
		if (newIndex < 0 || newIndex >= items.length) return;

		const reordered = [...items];
		const [moved] = reordered.splice(oldIndex, 1);
		reordered.splice(newIndex, 0, moved);

		const orders = reordered.map((item, i) => ({
			id: Number(getItemId(item)),
			order: i + 1,
		}));
		onReorder(orders);
	}

	function handleDragEnd(event: DragEndEvent) {
		if (isPending) return;

		const { active, over } = event;
		if (!over || active.id === over.id) return;

		moveItem(
			items.findIndex((_, i) => getItemId(items[i]) === active.id),
			items.findIndex((_, i) => getItemId(items[i]) === over.id),
		);
	}

	return (
		<div className={isPending ? "pointer-events-none opacity-60" : ""}>
			<DndContext
				sensors={sensors}
				accessibility={{ announcements }}
				collisionDetection={closestCenter}
				onDragEnd={handleDragEnd}
			>
				<SortableContext
					items={items.map(getItemId)}
					strategy={verticalListSortingStrategy}
				>
					<div className="flex flex-col gap-2">
						{items.map((item, index) => (
							<div key={getItemId(item)}>
								{renderItem(item, index, {
									moveUp: () => moveItem(index, index - 1),
									moveDown: () => moveItem(index, index + 1),
									canMoveUp: index > 0 && !isPending,
									canMoveDown: index < items.length - 1 && !isPending,
								})}
							</div>
						))}
					</div>
				</SortableContext>
			</DndContext>
		</div>
	);
}
