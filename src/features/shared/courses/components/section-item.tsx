"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useQuery } from "@tanstack/react-query";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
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
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "#/components/ui/drawer";
import { AddLectureInline } from "#/features/shared/courses/components/add-lecture-inline";
import { LessonList } from "#/features/shared/courses/components/lesson-list";
import { SectionForm } from "#/features/shared/courses/components/section-form";
import { getLessonsOptions } from "#/features/shared/lessons/queries";
import {
	useDeleteSection,
	useUpdateSection,
} from "#/features/shared/sections/mutations";
import type { ISection } from "#/features/shared/sections/types";

export function SectionItem({
	item,
	isAdmin,
}: {
	item: ISection;
	isAdmin?: boolean;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateSection(!!isAdmin, item.courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteSection(!!isAdmin, item.courseId, () =>
		setIsDeleteOpen(false),
	);

	const { data: lessonsData, isLoading: lessonsLoading } = useQuery(
		getLessonsOptions(!!isAdmin, item.id),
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
					<div className="flex items-center gap-2">
						<button
							type="button"
							{...attributes}
							{...listeners}
							className="cursor-grab text-muted-foreground active:cursor-grabbing"
						>
							<GripVerticalIcon className="size-4" />
						</button>
						<AccordionTrigger className="min-w-0 flex-1 py-3 hover:no-underline">
							<div className="flex min-w-0 flex-col gap-1 text-left">
								<div className="flex flex-wrap items-center gap-2">
									<span className="font-medium">{item.title}</span>
									{item.lessonsCount !== undefined && (
										<Badge variant="outline">
											{item.lessonsCount}{" "}
											{item.lessonsCount === 1 ? "lesson" : "lessons"}
										</Badge>
									)}
									{!item.isPublished && (
										<Badge variant="secondary">Draft</Badge>
									)}
								</div>
								{item.description && (
									<p className="text-xs text-muted-foreground">
										{item.description}
									</p>
								)}
							</div>
						</AccordionTrigger>
						<div className="flex items-center gap-1">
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
						</div>
					</div>
					<AccordionContent className="flex flex-col gap-3 pb-4">
						{lessonsLoading ? (
							<LoadingState />
						) : (
							<LessonList
								lessons={lessons}
								sectionId={item.id}
								isAdmin={isAdmin}
							/>
						)}
						{!isAdmin && (
							<AddLectureInline sectionId={item.id} isAdmin={isAdmin} />
						)}
					</AccordionContent>
				</AccordionItem>
			</div>

			<Drawer open={isEditOpen} onOpenChange={setIsEditOpen}>
				<DrawerContent>
					<DrawerHeader>
						<DrawerTitle>Edit</DrawerTitle>
						<DrawerDescription>
							Update the content of the section
						</DrawerDescription>
					</DrawerHeader>
					<div className="overflow-y-auto px-4 pb-4">
						<SectionForm
							initialValues={item}
							onSubmit={(values) =>
								updateMutation.mutate({ id: item.id, data: values })
							}
							isPending={updateMutation.isPending}
						/>
					</div>
				</DrawerContent>
			</Drawer>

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
