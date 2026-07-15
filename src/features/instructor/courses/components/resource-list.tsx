"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import {
	resourcesKeys,
	useReorderResources,
} from "#/features/instructor/courses/api-resources";
import type { IResource } from "#/features/instructor/courses/types";
import { ResourceItem } from "./resource-item";

interface ResourceListProps {
	resources: IResource[];
	lessonId: string;
	courseId: string;
	sectionId: string;
}

export function ResourceList({
	resources,
	lessonId,
	courseId,
	sectionId,
}: ResourceListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderResources(lessonId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...resources].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(resourcesKeys.lists(lessonId), (old: unknown) => {
			if (!old || typeof old !== "object") return old;
			return { ...(old as object), data: reordered };
		});

		reorderMutation.mutate(orders);
	}

	return (
		<DraggableList
			items={resources}
			getItemId={(item) => item.id}
			getItemLabel={(item) => item.title}
			itemNoun="resource"
			renderItem={(item) => (
				<ResourceItem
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
