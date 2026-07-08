"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import {
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/components/ui/item";
import type { ICreateSectionPayload } from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { cn } from "#/lib/utils";
import { SectionForm } from "./section-form";

interface SectionItemProps {
	item: ISection;
	index: number;
	onTogglePublish: () => void;
	isTogglePending?: boolean;
	isEditOpen: boolean;
	onEditOpenChange: (open: boolean) => void;
	onEditSubmit: (values: ICreateSectionPayload) => void;
	isEditPending: boolean;
	isDeleteOpen: boolean;
	onDeleteOpenChange: (open: boolean) => void;
	onDelete: () => void;
	isDeletePending: boolean;
	/** Section's lesson list. */
	children?: ReactNode;
	/** Rendered below the lesson list — e.g. resources, add-content actions. */
	footer?: ReactNode;
}

export function SectionItem({
	item,
	index,
	onTogglePublish,
	isTogglePending,
	isEditOpen,
	onEditOpenChange,
	onEditSubmit,
	isEditPending,
	isDeleteOpen,
	onDeleteOpenChange,
	onDelete,
	isDeletePending,
	children,
	footer,
}: SectionItemProps) {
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
		...(isDragging ? { opacity: 0.6 } : {}),
	};

	return (
		<>
			<div
				ref={setNodeRef}
				style={style}
				className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
			>
				<AccordionItem
					value={item.id}
					className={cn(
						"group rounded-xl border bg-card transition-all duration-200",
						"hover:border-primary/30 hover:shadow-sm",
						isDragging && "border-primary/50 shadow-lg ring-2 ring-primary/20",
					)}
				>
					<div className="flex w-full items-center justify-between gap-1.5 pr-2 pl-1">
						<div className="flex min-w-0 flex-1 items-center gap-1.5">
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								{...attributes}
								{...listeners}
								aria-label="Drag to reorder section"
								className="shrink-0 cursor-grab rounded-md bg-muted text-xs font-semibold tabular-nums text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary active:cursor-grabbing"
							>
								{index + 1}
							</Button>

							<AccordionTrigger className="min-w-0 flex-1 gap-2 py-3 hover:no-underline">
								<Item
									variant="default"
									className="w-full gap-3 border-none bg-transparent p-0"
								>
									<ItemContent>
										<ItemTitle>
											<span className="truncate">{item.title}</span>
											{item.lessonsCount !== undefined && (
												<Badge
													variant="outline"
													className="shrink-0 font-normal tabular-nums"
												>
													{item.lessonsCount}{" "}
													{item.lessonsCount === 1 ? "lesson" : "lessons"}
												</Badge>
											)}
											<span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
												<span
													className={cn(
														"size-1.5 rounded-full",
														item.isPublished
															? "bg-emerald-500"
															: "bg-amber-500",
													)}
												/>
												{item.isPublished ? "Published" : "Draft"}
											</span>
										</ItemTitle>
										{item.description && (
											<ItemDescription>{item.description}</ItemDescription>
										)}
									</ItemContent>
								</Item>
							</AccordionTrigger>
						</div>

						<ItemActions>
							<Button
								variant="outline"
								size="sm"
								className="shrink-0"
								disabled={(item.lessonsCount ?? 0) === 0 || isTogglePending}
								onClick={onTogglePublish}
							>
								{item.isPublished ? <EyeOffIcon /> : <EyeIcon />}
								<span className="hidden sm:inline">
									{item.isPublished ? "Unpublish" : "Publish"}
								</span>
							</Button>
							<Button
								variant="outline"
								size="sm"
								className="shrink-0"
								onClick={() => onEditOpenChange(true)}
							>
								<PencilIcon />
								<span className="hidden sm:inline">Edit</span>
							</Button>
							<Button
								variant="destructive"
								size="sm"
								className="shrink-0"
								onClick={() => onDeleteOpenChange(true)}
							>
								<Trash2Icon />
								<span className="hidden sm:inline">Delete</span>
							</Button>
						</ItemActions>
					</div>

					<AccordionContent className="flex flex-col gap-2 border-t px-3 pt-3 pb-3">
						{children}
						{footer}
					</AccordionContent>
				</AccordionItem>
			</div>

			<Dialog open={isEditOpen} onOpenChange={onEditOpenChange}>
				<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
					<DialogHeader className="sr-only">
						<DialogTitle>Edit Section</DialogTitle>
						<DialogDescription>
							Update the content of the section
						</DialogDescription>
					</DialogHeader>
					<SectionForm
						initialValues={item}
						onSubmit={onEditSubmit}
						isPending={isEditPending}
						onCancel={() => onEditOpenChange(false)}
					/>
				</DialogContent>
			</Dialog>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={onDeleteOpenChange}
					isPending={isDeletePending}
					onConfirm={onDelete}
				/>
			)}
		</>
	);
}
