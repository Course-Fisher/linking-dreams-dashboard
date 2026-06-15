"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { ResourceItem } from "#/features/shared/courses/components/resource-item";
import { resourcesKeys } from "#/features/shared/resources/constants";
import { useReorderResources } from "#/features/shared/resources/mutations";
import type { IResource } from "#/features/shared/resources/types";

interface ResourceListProps {
	resources: IResource[];
	courseId: string;
}

export function ResourceList({ resources, courseId }: ResourceListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderResources(courseId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...resources].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(resourcesKeys.lists(courseId), (old: unknown) => {
			if (!old || typeof old !== "object") return old;
			return { ...(old as object), data: reordered };
		});

		reorderMutation.mutate(orders);
	}

	return (
		<DraggableList
			items={resources}
			getItemId={(item) => item.id}
			renderItem={(item) => <ResourceItem item={item} />}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
