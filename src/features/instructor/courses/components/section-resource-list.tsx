"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { resourcesKeys } from "#/features/instructor/courses/constants";
import { useReorderSectionResources } from "#/features/instructor/courses/mutations";
import type { IResource } from "#/features/instructor/courses/types";
import { ResourceItem } from "./resource-item";

interface SectionResourceListProps {
	resources: IResource[];
	sectionId: string;
	courseId: string;
}

export function SectionResourceList({
	resources,
	sectionId,
	courseId,
}: SectionResourceListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderSectionResources(sectionId, courseId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...resources].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(
			resourcesKeys.sectionLists(sectionId),
			(old: unknown) => {
				if (!old || typeof old !== "object") return old;
				return { ...(old as object), data: reordered };
			},
		);

		reorderMutation.mutate(orders);
	}

	return (
		<DraggableList
			items={resources}
			getItemId={(item) => item.id}
			getItemLabel={(item) => item.title}
			itemNoun="resource"
			renderItem={(item) => <ResourceItem item={item} />}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
