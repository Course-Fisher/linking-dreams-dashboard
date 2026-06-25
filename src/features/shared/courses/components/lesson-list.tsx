"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { LessonItem } from "#/features/shared/courses/components/lesson-item";
import { lessonsKeys } from "#/features/shared/lessons/constants";
import { useReorderLessons } from "#/features/shared/lessons/mutations";
import type { ILesson } from "#/features/shared/lessons/types";

interface LessonListProps {
	lessons: ILesson[];
	sectionId: string;
	isAdmin?: boolean;
}

export function LessonList({ lessons, sectionId, isAdmin }: LessonListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderLessons(!!isAdmin, sectionId);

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
			<Empty>
				<EmptyTitle>No lessons</EmptyTitle>
				<EmptyDescription>No lessons in this section yet.</EmptyDescription>
			</Empty>
		);
	}

	return (
		<DraggableList
			items={lessons}
			getItemId={(item) => item.id}
			renderItem={(item) => (
				<LessonItem item={item} sectionId={sectionId} isAdmin={isAdmin} />
			)}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
