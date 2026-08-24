"use client";

import { useDndContext, useDroppable } from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { XIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { ScrollArea } from "#/components/ui/scroll-area";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { cn } from "#/lib/utils";
import { parseDndId, toGroupDndId, toModuleDndId } from "./dnd-ids";
import { ModuleChip, type MoveTarget } from "./module-chip";

function getGroupAccentStyle(index: number) {
	const accentIndex = (index % 8) + 1;
	return {
		backgroundColor: `var(--price-split-${accentIndex}-soft)`,
		borderColor: `var(--price-split-${accentIndex})`,
	} as const;
}

export function GroupColumn({
	id,
	isPool,
	title,
	accentIndex,
	titleInput,
	priceInput,
	onRemove,
	modules,
	targets,
	onMoveModule,
	onReorderModule,
	isReorderPending,
}: {
	id: string;
	isPool?: boolean;
	title?: string;
	accentIndex?: number;
	titleInput?: ReactNode;
	priceInput?: ReactNode;
	onRemove?: () => void;
	modules: ICourseModule[];
	targets: MoveTarget[];
	onMoveModule: (moduleId: string, targetGroupId: string) => void;
	onReorderModule?: (fromIndex: number, toIndex: number) => void;
	isReorderPending?: boolean;
}) {
	const [isRemoveOpen, setIsRemoveOpen] = useState(false);
	const { setNodeRef, isOver } = useDroppable({ id: toGroupDndId(id) });
	const { over } = useDndContext();
	const overTarget = over ? parseDndId(String(over.id)) : null;
	const isTargeted =
		isOver ||
		(overTarget?.kind === "module" &&
			modules.some((module) => String(module.id) === overTarget.id));
	const accentStyle =
		accentIndex === undefined ? undefined : getGroupAccentStyle(accentIndex);

	return (
		<div
			ref={setNodeRef}
			style={accentStyle}
			className={cn(
				"flex max-h-[26rem] min-w-0 flex-col gap-2 rounded-md border bg-muted/20 p-2.5 transition-colors",
				isTargeted && "border-primary bg-primary/5 ring-2 ring-primary/40",
			)}
		>
			<div className="flex items-start justify-between gap-2">
				{isPool || !titleInput ? (
					<span className="py-1 text-xs font-bold text-muted-foreground">
						Unassigned
					</span>
				) : (
					<div className="min-w-0 flex-1">{titleInput}</div>
				)}
				{onRemove && (
					<IconAction
						label={`Remove ${title || "group"}`}
						tooltip="Remove"
						destructive
						onClick={() => setIsRemoveOpen(true)}
					>
						<XIcon />
					</IconAction>
				)}
			</div>

			{!isPool && priceInput}

			<ScrollArea className="min-h-12 flex-1">
				<SortableContext
					items={modules.map((module) => toModuleDndId(module.id))}
					strategy={verticalListSortingStrategy}
				>
					<div className="flex flex-col gap-1.5 pr-2.5">
						{modules.length === 0 ? (
							<p className="rounded-md border border-dashed p-2 text-center text-[0.65rem] text-muted-foreground">
								Drop live classes here
							</p>
						) : (
							modules.map((module, moduleIndex) => (
								<ModuleChip
									key={module.id}
									module={module}
									accentIndex={accentIndex ?? moduleIndex}
									currentGroupId={id}
									targets={targets}
									onMove={(targetGroupId) =>
										onMoveModule(String(module.id), targetGroupId)
									}
									reorder={
										onReorderModule && modules.length > 1
											? {
													onMoveUp: () =>
														onReorderModule(moduleIndex, moduleIndex - 1),
													onMoveDown: () =>
														onReorderModule(moduleIndex, moduleIndex + 1),
													canMoveUp: moduleIndex > 0 && !isReorderPending,
													canMoveDown:
														moduleIndex < modules.length - 1 &&
														!isReorderPending,
												}
											: undefined
									}
								/>
							))
						)}
					</div>
				</SortableContext>
			</ScrollArea>

			{onRemove && isRemoveOpen && (
				<DeleteDialog
					title={`Remove ${title ? `"${title}"` : "this group"}?`}
					description={
						modules.length > 0
							? `${modules.length} live class${modules.length === 1 ? "" : "es"} move back to Unassigned. Nothing is saved until you click Save changes.`
							: "Nothing is saved until you click Save changes."
					}
					confirmLabel="Remove"
					isOpen={isRemoveOpen}
					onOpenChange={setIsRemoveOpen}
					isPending={false}
					onConfirm={() => {
						onRemove();
						setIsRemoveOpen(false);
					}}
				/>
			)}
		</div>
	);
}
