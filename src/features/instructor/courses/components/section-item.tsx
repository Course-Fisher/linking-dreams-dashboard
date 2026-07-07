"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useQuery } from "@tanstack/react-query";
import {
	EyeIcon,
	EyeOffIcon,
	FilePlusIcon,
	GripVerticalIcon,
	MoreVerticalIcon,
	PencilIcon,
	PlusIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { LoadingState } from "#/components/shared/loading-state";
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
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	useDeleteSection,
	useUpdateSection,
} from "#/features/instructor/courses/mutations";
import { getLessonsOptions } from "#/features/instructor/courses/queries";
import type { ISection } from "#/features/instructor/courses/types";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { cn } from "#/lib/utils";
import { AddLectureDialog } from "./add-lecture-dialog";
import { LessonList } from "./lesson-list";
import { SectionForm } from "./section-form";
import {
	AddSectionResourceDialog,
	SectionResources,
} from "./section-resources";

export function SectionItem({
	item,
	index,
}: {
	item: ISection;
	index: number;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isAddLectureOpen, setIsAddLectureOpen] = useState(false);
	const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);

	const updateMutation = useUpdateSection(item.courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteSection(item.courseId, () =>
		setIsDeleteOpen(false),
	);

	const { data: lessonsData, isLoading: lessonsLoading } = useQuery(
		getLessonsOptions(item.id),
	);
	const lessons = lessonsData?.data ?? [];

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
						<button
							type="button"
							{...attributes}
							{...listeners}
							aria-label="Drag to reorder section"
							className="flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground/50 opacity-60 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 active:cursor-grabbing"
						>
							<GripVerticalIcon className="size-4" />
						</button>

						<AccordionTrigger className="min-w-0 flex-1 gap-2 py-3 hover:no-underline">
							<Item
								variant="default"
								className="w-full gap-3 border-none bg-transparent p-0"
							>
								<ItemMedia
									variant="icon"
									className="size-7 rounded-md bg-muted text-xs font-semibold tabular-nums text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary"
								>
									{index + 1}
								</ItemMedia>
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
													item.isPublished ? "bg-emerald-500" : "bg-amber-500",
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

						<ItemActions>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={
									item.isPublished ? "Unpublish section" : "Publish section"
								}
								className="shrink-0"
								disabled={
									(item.lessonsCount ?? 0) === 0 || updateMutation.isPending
								}
								onClick={() =>
									updateMutation.mutate({
										id: item.id,
										data: { isPublished: !item.isPublished },
									})
								}
							>
								{item.isPublished ? <EyeOffIcon /> : <EyeIcon />}
							</Button>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										size="icon-sm"
										aria-label="Section actions"
										className="shrink-0"
									>
										<MoreVerticalIcon />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-52">
									<DropdownMenuGroup>
										<DropdownMenuItem onClick={() => setIsEditOpen(true)}>
											<PencilIcon />
											Edit
										</DropdownMenuItem>
										<DropdownMenuItem
											variant="destructive"
											onClick={() => setIsDeleteOpen(true)}
										>
											<Trash2Icon />
											Delete
										</DropdownMenuItem>
									</DropdownMenuGroup>
									<DropdownMenuSeparator />
									<DropdownMenuGroup>
										<DropdownMenuItem onClick={() => setIsAddLectureOpen(true)}>
											<PlusIcon />
											Add lecture
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={() => setIsAddResourceOpen(true)}
										>
											<FilePlusIcon />
											Add resource
										</DropdownMenuItem>
									</DropdownMenuGroup>
								</DropdownMenuContent>
							</DropdownMenu>
						</ItemActions>
					</div>

					<AccordionContent className="flex flex-col gap-2 border-t px-3 pt-3 pb-3">
						{lessonsLoading ? (
							<LoadingState
								art={<LessonsEmptyArt />}
								text="Loading lectures…"
							/>
						) : (
							<LessonList lessons={lessons} sectionId={item.id} />
						)}

						<SectionResources sectionId={item.id} courseId={item.courseId} />
					</AccordionContent>
				</AccordionItem>
			</div>

			<Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
				<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
					<DialogHeader className="sr-only">
						<DialogTitle>Edit Section</DialogTitle>
						<DialogDescription>
							Update the content of the section
						</DialogDescription>
					</DialogHeader>
					<SectionForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
						onCancel={() => setIsEditOpen(false)}
					/>
				</DialogContent>
			</Dialog>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}

			<AddLectureDialog
				sectionId={item.id}
				open={isAddLectureOpen}
				onOpenChange={setIsAddLectureOpen}
			/>
			<AddSectionResourceDialog
				sectionId={item.id}
				open={isAddResourceOpen}
				onOpenChange={setIsAddResourceOpen}
			/>
		</>
	);
}
