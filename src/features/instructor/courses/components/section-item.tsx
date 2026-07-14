"use client";

import { useState } from "react";
import type { ReorderControls } from "#/components/shared/draggable-list";
import {
	useDeleteSection,
	useUpdateSection,
} from "#/features/instructor/courses/mutations";
import type { ISection } from "#/features/instructor/courses/types";
import { SectionItem as SharedSectionItem } from "#/features/shared/courses/components/section-item";

export function SectionItem({
	item,
	index,
	onSelect,
	courseIsFree,
	courseIsPublished,
	reorder,
}: {
	item: ISection;
	index: number;
	onSelect: (item: ISection) => void;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
	reorder?: ReorderControls;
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
			onSelect={() => onSelect(item)}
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
			reorder={reorder}
		/>
	);
}
