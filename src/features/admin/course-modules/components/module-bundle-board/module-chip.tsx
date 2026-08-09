"use client";

import { useDraggable } from "@dnd-kit/core";
import { GripVerticalIcon } from "lucide-react";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { cn } from "#/lib/utils";

function getGroupAccentStyle(index: number) {
	const accentIndex = (index % 8) + 1;
	return {
		backgroundColor: `var(--price-split-${accentIndex}-soft)`,
		borderColor: `var(--price-split-${accentIndex})`,
	} as const;
}

export function ModuleChip({
	module,
	accentIndex,
}: {
	module: ICourseModule;
	accentIndex?: number;
}) {
	const { attributes, listeners, setNodeRef, transform, isDragging } =
		useDraggable({ id: module.id });
	const accentStyle =
		accentIndex === undefined ? undefined : getGroupAccentStyle(accentIndex);

	return (
		<div
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			style={
				transform
					? {
							transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
							zIndex: 10,
						}
					: accentStyle
			}
			className={cn(
				"flex touch-none items-center gap-2 rounded-md border border-border/70 bg-card/90 px-2 py-1.5 text-[0.72rem] shadow-sm",
				isDragging ? "opacity-40" : "cursor-grab active:cursor-grabbing",
			)}
		>
			<GripVerticalIcon className="size-3.5 shrink-0 text-muted-foreground" />
			<span className="shrink-0 font-semibold text-foreground tabular-nums">
				{module.order + 1}
			</span>
			<span className="min-w-0 flex-1 truncate font-medium">
				{module.title}
			</span>
			{module.type === "offer" && (
				<span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[0.6rem] font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
					Offer
				</span>
			)}
		</div>
	);
}
