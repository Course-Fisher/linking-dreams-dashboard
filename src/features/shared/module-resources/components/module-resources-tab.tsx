"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { DraggableList } from "#/components/shared/draggable-list";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	ResourcesEmptyArt,
	ResourcesLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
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
	cardClassName,
}: {
	moduleId: string;
	courseId: string;
	cardClassName?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const queryClient = useQueryClient();
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleResourcesOptions(moduleId),
	);
	const createMutation = useCreateModuleResource(moduleId, () =>
		setIsOpen(false),
	);
	const reorderMutation = useReorderModuleResources(moduleId);
	const resources = data ?? [];

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...resources].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);
		queryClient.setQueryData(
			moduleResourcesKeys.moduleLists(moduleId),
			() => reordered,
		);
		reorderMutation.mutate(orders);
	}

	const createDialog = canCreate && (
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
		<ListCard
			cardClassName={cardClassName}
			title="Resources"
			action={createDialog}
			isLoading={isLoading}
			isError={isError}
			isEmpty={resources.length === 0}
			loading={
				<LoadingState art={<ResourcesLoadingArt />} text="Loading resources…" />
			}
			error={
				<ErrorState text="Couldn't load resources." reset={() => refetch()} />
			}
			empty={
				<EmptyState art={<ResourcesEmptyArt />} title="No resources yet" />
			}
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
		</ListCard>
	);
}
