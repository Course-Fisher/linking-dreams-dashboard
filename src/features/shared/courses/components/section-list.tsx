"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { Accordion } from "#/components/ui/accordion";
import { SectionItem } from "#/features/shared/courses/components/section-item";
import { sectionsKeys } from "#/features/shared/sections/constants";
import { useReorderSections } from "#/features/shared/sections/mutations";
import type { ISection } from "#/features/shared/sections/types";

interface SectionListProps {
	sections: ISection[];
	courseId: string;
	isAdmin?: boolean;
}

export function SectionList({ sections, courseId, isAdmin }: SectionListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderSections(!!isAdmin, courseId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...sections].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(sectionsKeys.lists(courseId), (old: unknown) => {
			if (!old || typeof old !== "object") return old;
			return { ...(old as object), data: reordered };
		});

		reorderMutation.mutate(orders);
	}

	return (
		<Accordion type="multiple" className="flex flex-col gap-2">
			<DraggableList
				items={sections}
				getItemId={(item) => item.id}
				renderItem={(item) => <SectionItem item={item} isAdmin={isAdmin} />}
				onReorder={handleReorder}
				isPending={reorderMutation.isPending}
			/>
		</Accordion>
	);
}
