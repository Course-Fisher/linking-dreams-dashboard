"use client";

import { useQuery } from "@tanstack/react-query";
import { FilePlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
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
import { SectionItem as SharedSectionItem } from "#/features/shared/courses/components/section-item";
import { AddLectureDialog } from "./add-lecture-dialog";
import { LessonList } from "./lesson-list";
import {
	AddSectionResourceDialog,
	SectionResources,
} from "./section-resources";

export function SectionItem({
	item,
	index,
	courseIsFree,
	courseIsPublished,
}: {
	item: ISection;
	index: number;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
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

	return (
		<>
			<SharedSectionItem
				item={item}
				index={index}
				onTogglePublish={() =>
					updateMutation.mutate({
						id: item.id,
						data: { isPublished: !item.isPublished },
					})
				}
				isTogglePending={updateMutation.isPending}
				isEditOpen={isEditOpen}
				onEditOpenChange={setIsEditOpen}
				onEditSubmit={(values) =>
					updateMutation.mutate({ id: item.id, data: values })
				}
				isEditPending={updateMutation.isPending}
				isDeleteOpen={isDeleteOpen}
				onDeleteOpenChange={setIsDeleteOpen}
				onDelete={() => deleteMutation.mutate(item.id)}
				isDeletePending={deleteMutation.isPending}
				courseIsFree={courseIsFree}
				courseIsPublished={courseIsPublished}
				footer={
					<>
						<SectionResources sectionId={item.id} courseId={item.courseId} />

						<Item variant="muted" className="border-dashed">
							<ItemMedia variant="icon">
								<PlusIcon />
							</ItemMedia>
							<ItemContent>
								<ItemTitle>Add content</ItemTitle>
								<ItemDescription>
									Add a lecture or a resource to this section
								</ItemDescription>
							</ItemContent>
							<ItemActions>
								<Button
									variant="outline"
									size="sm"
									onClick={() => setIsAddLectureOpen(true)}
								>
									<PlusIcon />
									Add lecture
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={() => setIsAddResourceOpen(true)}
								>
									<FilePlusIcon />
									Add resource
								</Button>
							</ItemActions>
						</Item>
					</>
				}
			>
				{lessonsLoading ? (
					<LoadingState art={<LessonsEmptyArt />} text="Loading lectures…" />
				) : (
					<LessonList lessons={lessons} sectionId={item.id} />
				)}
			</SharedSectionItem>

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
