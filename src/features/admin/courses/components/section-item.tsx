"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import {
	useDeleteSection,
	useUpdateSection,
} from "#/features/admin/courses/mutations";
import { getLessonsOptions } from "#/features/admin/courses/queries";
import type { ISection } from "#/features/admin/courses/types";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { SectionItem as SharedSectionItem } from "#/features/shared/courses/components/section-item";
import { LessonList } from "./lesson-list";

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
		>
			{lessonsLoading ? (
				<LoadingState art={<LessonsEmptyArt />} text="Loading lectures…" />
			) : (
				<LessonList lessons={lessons} sectionId={item.id} />
			)}
		</SharedSectionItem>
	);
}
