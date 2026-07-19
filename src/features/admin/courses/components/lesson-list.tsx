"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { DraggableList } from "#/components/shared/draggable-list";
import { lessonsKeys } from "#/features/admin/courses/constants";
import { useReorderLessons } from "#/features/admin/courses/mutations";
import type { ILesson } from "#/features/admin/courses/types";
import { LessonItem } from "./lesson-item";

interface LessonListProps {
	lessons: ILesson[];
	courseId: string;
	sectionId: string;
}

export function LessonList({ lessons, courseId, sectionId }: LessonListProps) {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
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

	return (
		<DraggableList
			items={lessons}
			getItemId={(item) => item.id}
			getItemLabel={(item) => item.title}
			itemNoun="lesson"
			renderItem={(item) => (
				<LessonItem
					item={item}
					sectionId={sectionId}
					onSelect={() =>
						navigate({
							to: "/admin/courses/$courseId/sections/$sectionId/lessons/$lessonId",
							params: { courseId, sectionId, lessonId: String(item.id) },
						})
					}
				/>
			)}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
