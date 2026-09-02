"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { Accordion } from "#/components/ui/accordion";
import { sectionsKeys } from "#/features/instructor/courses/constants";
import { useReorderSections } from "#/features/instructor/courses/mutations";
import type { ISection } from "#/features/instructor/courses/types";
import { SectionItem } from "./section-item";

interface SectionListProps {
	sections: ISection[];
	courseId: string;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}

export function SectionList({
	sections,
	courseId,
	courseIsFree,
	courseIsPublished,
}: SectionListProps) {
	const queryClient = useQueryClient();
	const reorderMutation = useReorderSections(courseId);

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
		<Accordion type="single" collapsible className="flex flex-col gap-2">
			<DraggableList
				items={sections}
				getItemId={(item) => item.id}
				getItemLabel={(item) => item.title}
				itemNoun="section"
				renderItem={(item, index) => (
					<SectionItem
						item={item}
						index={index}
						courseIsFree={courseIsFree}
						courseIsPublished={courseIsPublished}
					/>
				)}
				onReorder={handleReorder}
				isPending={reorderMutation.isPending}
			/>
		</Accordion>
	);
}
