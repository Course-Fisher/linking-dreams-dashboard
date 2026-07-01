"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ExternalLinkIcon,
	GripVerticalIcon,
	LinkIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	useDeleteResource,
	useUpdateResource,
} from "#/features/instructor/courses/mutations";
import type { IResource } from "#/features/instructor/courses/types";
import { cn } from "#/lib/utils";
import { ResourceForm } from "./resource-form";

function hostname(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}

export function ResourceItem({ item }: { item: IResource }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateResource(() => setIsEditOpen(false));
	const deleteMutation = useDeleteResource(() => setIsDeleteOpen(false));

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
				<div
					className={cn(
						"group flex items-center gap-2.5 rounded-lg border bg-card px-2 py-2 transition-all duration-200",
						"hover:border-primary/30 hover:shadow-sm",
						isDragging && "border-primary/50 shadow-lg ring-2 ring-primary/20",
					)}
				>
					<button
						type="button"
						{...attributes}
						{...listeners}
						aria-label="Drag to reorder resource"
						className="flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/50 opacity-60 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 active:cursor-grabbing lg:opacity-0"
					>
						<GripVerticalIcon className="size-4" />
					</button>

					<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<LinkIcon className="size-4" />
					</span>

					<div className="flex min-w-0 flex-1 flex-col gap-0.5">
						<span className="truncate text-sm font-medium">{item.title}</span>
						<span className="truncate text-xs text-muted-foreground">
							{item.description || hostname(item.url)}
						</span>
					</div>

					{item.isFree && (
						<Badge
							variant="outline"
							className="hidden shrink-0 border-emerald-500/30 text-emerald-600 sm:inline-flex dark:text-emerald-400"
						>
							Free
						</Badge>
					)}

					<div className="flex shrink-0 items-center gap-0.5">
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Open resource in new tab"
							asChild
						>
							<a href={item.url} target="_blank" rel="noopener noreferrer">
								<ExternalLinkIcon />
							</a>
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Edit resource"
							onClick={() => setIsEditOpen(true)}
						>
							<PencilIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Delete resource"
							className="text-muted-foreground hover:text-destructive"
							onClick={() => setIsDeleteOpen(true)}
						>
							<Trash2Icon />
						</Button>
					</div>
				</div>
			</div>

			{isEditOpen && (
				<EditDialog
					title="Edit Resource"
					description="Update the resource details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<ResourceForm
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
