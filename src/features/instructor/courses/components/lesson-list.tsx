"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { EmptyState } from "#/components/shared/empty-state";
import { lessonsKeys } from "#/features/instructor/courses/constants";
import { useReorderLessons } from "#/features/instructor/courses/mutations";
import type { ILesson } from "#/features/instructor/courses/types";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { LessonItem } from "./lesson-item";

interface LessonListProps {
	lessons: ILesson[];
	sectionId: string;
}

export function LessonList({ lessons, sectionId }: LessonListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderLessons(sectionId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...lessons].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(lessonsKeys.lists(sectionId), (old: unknown) => {
			if (!old || typeof old !== "object") return old;
			return { ...(old as object), data: reordered };
		});

		reorderMutation.mutate(orders);
	}

	if (lessons.length === 0) {
		return (
			<EmptyState
				art={<LessonsEmptyArt />}
				title="No lectures yet — add your first one below."
			/>
		);
	}

	return (
		<DraggableList
			items={lessons}
			getItemId={(item) => item.id}
			renderItem={(item) => <LessonItem item={item} sectionId={sectionId} />}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
