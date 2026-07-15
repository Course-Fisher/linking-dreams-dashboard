"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { assignmentsKeys } from "#/features/shared/assignments/constants";
import { useReorderAssignments } from "#/features/shared/assignments/mutations";
import type { IAssignment } from "#/features/shared/assignments/types";
import { AssignmentItem } from "./assignment-item";

interface AssignmentListProps {
	assignments: IAssignment[];
	lessonId: string;
	courseId: string;
	sectionId: string;
}

export function AssignmentList({
	assignments,
	lessonId,
	courseId,
	sectionId,
}: AssignmentListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderAssignments(lessonId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...assignments].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(
			assignmentsKeys.lessonLists(lessonId),
			(old: unknown) => {
				if (!old || typeof old !== "object") return old;
				return { ...(old as object), data: reordered };
			},
		);

		reorderMutation.mutate(orders);
	}

	return (
		<DraggableList
			items={assignments}
			getItemId={(item) => item.id}
			getItemLabel={(item) => item.title}
			itemNoun="assignment"
			renderItem={(item) => (
				<AssignmentItem
					item={item}
					lessonId={lessonId}
					courseId={courseId}
					sectionId={sectionId}
				/>
			)}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
