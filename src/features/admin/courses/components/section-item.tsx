"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useQuery } from "@tanstack/react-query";
import {
	EyeIcon,
	EyeOffIcon,
	GripVerticalIcon,
	LayersIcon,
	MoreVerticalIcon,
	PencilIcon,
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
} from "#/features/admin/courses/mutations";
import { getLessonsOptions } from "#/features/admin/courses/queries";
import type { ISection } from "#/features/admin/courses/types";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { LessonList } from "./lesson-list";
import { SectionForm } from "./section-form";

export function SectionItem({ item }: { item: ISection }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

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
		opacity: isDragging ? 0.5 : 1,
	};

	return (
		<>
			<div ref={setNodeRef} style={style}>
				<AccordionItem value={item.id} className="rounded-md border px-3">
					<div className="flex w-full items-center justify-between gap-2">
						<button
							type="button"
							{...attributes}
							{...listeners}
							className="cursor-grab text-muted-foreground active:cursor-grabbing"
						>
							<GripVerticalIcon className="size-4" />
						</button>
						<AccordionTrigger className="min-w-0 flex-1 py-3 hover:no-underline">
							<Item
								variant="default"
								className="w-full gap-3 border-none bg-transparent p-0"
							>
								<ItemMedia
									variant="icon"
									className="size-7 rounded-md bg-muted text-muted-foreground"
								>
									<LayersIcon />
								</ItemMedia>
								<ItemContent>
									<ItemTitle>
										<span className="truncate">{item.title}</span>
										{item.lessonsCount !== undefined && (
											<Badge variant="outline" className="shrink-0">
												{item.lessonsCount}{" "}
												{item.lessonsCount === 1 ? "lesson" : "lessons"}
											</Badge>
										)}
										{!item.isPublished && (
											<Badge variant="secondary" className="shrink-0">
												Draft
											</Badge>
										)}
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
								</DropdownMenuContent>
							</DropdownMenu>
						</ItemActions>
					</div>
					<AccordionContent className="flex flex-col gap-3 pb-4">
						{lessonsLoading ? (
							<LoadingState
								art={<LessonsEmptyArt />}
								text="Loading lectures…"
							/>
						) : (
							<LessonList lessons={lessons} sectionId={item.id} />
						)}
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
		</>
	);
}
