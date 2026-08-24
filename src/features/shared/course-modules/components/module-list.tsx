"use client";

import { useQueryClient } from "@tanstack/react-query";
import { DraggableList } from "#/components/shared/draggable-list";
import { courseModulesKeys } from "#/features/shared/course-modules/constants";
import { useReorderCourseModules } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { ModuleItem } from "./module-item";

interface ModuleListProps {
	modules: ICourseModule[];
	courseId: string;
	onSelectModule: (module: ICourseModule) => void;
}

export function ModuleList({
	modules,
	courseId,
	onSelectModule,
}: ModuleListProps) {
	const persona = usePersona();
	const queryClient = useQueryClient();
	const reorderMutation = useReorderCourseModules(courseId);

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...modules].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);

		queryClient.setQueryData(
			courseModulesKeys.lists(persona, courseId),
			(old: unknown) => {
				if (!old || typeof old !== "object") return old;
				return { ...(old as object), data: reordered };
			},
		);

		reorderMutation.mutate(orders);
	}

	return (
		<DraggableList
			items={modules}
			getItemId={(item) => item.id}
			getItemLabel={(item) => item.title}
			itemNoun="live class"
			renderItem={(item, _index, reorder) => (
				<ModuleItem
					item={item}
					courseId={courseId}
					onSelect={onSelectModule}
					reorder={reorder}
				/>
			)}
			onReorder={handleReorder}
			isPending={reorderMutation.isPending}
		/>
	);
}
