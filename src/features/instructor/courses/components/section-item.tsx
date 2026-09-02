"use client";

import { useState } from "react";
import { SectionLessonsPanel } from "#/features/instructor/courses/components/section-lessons-panel";
import {
	useDeleteSection,
	useUpdateSection,
} from "#/features/instructor/courses/mutations";
import type { ISection } from "#/features/instructor/courses/types";
import { SectionItem as SharedSectionItem } from "#/features/shared/courses/components/section-item";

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

	return (
		<SharedSectionItem
			item={item}
			index={index}
			lessons={<SectionLessonsPanel sectionId={String(item.id)} />}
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
		/>
	);
}
