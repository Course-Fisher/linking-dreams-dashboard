"use client";

import { useState } from "react";
import type { ReorderControls } from "#/components/shared/draggable-list";
import {
	useDeleteLesson,
	useUpdateLesson,
} from "#/features/instructor/courses/mutations";
import type { ILesson } from "#/features/instructor/courses/types";
import { LessonItem as SharedLessonItem } from "#/features/shared/courses/components/lesson-item";

interface LessonItemProps {
	item: ILesson;
	sectionId: string;
	reorder?: ReorderControls;
}

export function LessonItem({ item, sectionId, reorder }: LessonItemProps) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateLesson(sectionId);
	const deleteMutation = useDeleteLesson(sectionId);

	return (
		<SharedLessonItem
			item={item}
			reorder={reorder}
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
				updateMutation.mutate(
					{ id: item.id, data: values },
					{ onSuccess: () => setIsEditOpen(false) },
				)
			}
			isEditPending={updateMutation.isPending}
			isDeleteOpen={isDeleteOpen}
			onDeleteOpenChange={setIsDeleteOpen}
			onDelete={() => deleteMutation.mutate(item.id)}
			isDeletePending={deleteMutation.isPending}
		/>
	);
}
