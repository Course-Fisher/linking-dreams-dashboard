"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { DraggableList } from "#/components/shared/draggable-list";
import { InlineSection } from "#/components/shared/inline-section";
import { Button } from "#/components/ui/button";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { moduleResourcesKeys } from "../constants";
import {
	useCreateModuleResource,
	useDeleteModuleResource,
	useReorderModuleResources,
	useUpdateModuleResource,
} from "../mutations";
import { getModuleResourcesOptions } from "../queries";
import { ModuleResourceForm } from "./module-resource-form";
import { ModuleResourceItem } from "./module-resource-item";

export function ModuleResourcesTab({
	moduleId,
	courseId,
}: {
	moduleId: string;
	courseId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const queryClient = useQueryClient();
	const { data, isLoading } = useQuery(getModuleResourcesOptions(moduleId));
	const createMutation = useCreateModuleResource(moduleId, () =>
		setIsOpen(false),
	);
	const reorderMutation = useReorderModuleResources(moduleId);
	const resources = data?.data ?? [];

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...resources].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);
		queryClient.setQueryData(
			moduleResourcesKeys.moduleLists(moduleId),
			(old: unknown) => {
				if (!old || typeof old !== "object") return old;
				return { ...(old as object), data: reordered };
			},
		);
		reorderMutation.mutate(orders);
	}

	const action = canCreate && (
		<FormDialog
			title="Add resource"
			description="Attach a downloadable file or an external link for students."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button size="sm">
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ModuleResourceForm
				courseId={courseId}
				onSubmit={(values) => createMutation.mutate({ ...values, moduleId })}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<InlineSection
			title="Resources"
			description="Manage this live class's resources."
			action={action}
			isLoading={isLoading}
			isEmpty={resources.length === 0}
		>
			<DraggableList
				items={resources}
				getItemId={(item) => item.id}
				getItemLabel={(item) => item.title}
				itemNoun="resource"
				renderItem={(item) => (
					<ModuleResourceItem
						item={item}
						moduleId={moduleId}
						courseId={courseId}
						useUpdateModuleResource={useUpdateModuleResource}
						useDeleteModuleResource={useDeleteModuleResource}
					/>
				)}
				onReorder={handleReorder}
				isPending={reorderMutation.isPending}
			/>
		</InlineSection>
	);
}
