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
	AssignmentsEmptyArt,
	AssignmentsLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { moduleAssignmentsKeys } from "../constants";
import {
	useCreateModuleAssignment,
	useReorderModuleAssignments,
} from "../mutations";
import { getModuleAssignmentsOptions } from "../queries";
import { ModuleAssignmentForm } from "./module-assignment-form";
import { ModuleAssignmentItem } from "./module-assignment-item";

export function ModuleAssignmentsTab({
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
		getModuleAssignmentsOptions(moduleId),
	);
	const createMutation = useCreateModuleAssignment(moduleId, () =>
		setIsOpen(false),
	);
	const reorderMutation = useReorderModuleAssignments(moduleId);
	const assignments = data ?? [];

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		const reordered = [...assignments].sort(
			(a, b) =>
				(orderMap.get(Number(a.id)) ?? 0) - (orderMap.get(Number(b.id)) ?? 0),
		);
		queryClient.setQueryData(
			moduleAssignmentsKeys.moduleLists(moduleId),
			() => reordered,
		);
		reorderMutation.mutate(orders);
	}

	const createDialog = canCreate && (
		<FormDialog
			title="Add assignment"
			description="Create an assignment for students to submit."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button size="sm">
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ModuleAssignmentForm
				courseId={courseId}
				onSubmit={(values) =>
					createMutation.mutate({ ...values, moduleId: Number(moduleId) })
				}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<ListCard
			cardClassName={cardClassName}
			title="Assignments"
			action={createDialog}
			isLoading={isLoading}
			isError={isError}
			isEmpty={assignments.length === 0}
			loading={
				<LoadingState
					art={<AssignmentsLoadingArt />}
					text="Loading assignments…"
				/>
			}
			error={
				<ErrorState text="Couldn't load assignments." reset={() => refetch()} />
			}
			empty={
				<EmptyState art={<AssignmentsEmptyArt />} title="No assignments yet" />
			}
		>
			<DraggableList
				items={assignments}
				getItemId={(item) => item.id}
				getItemLabel={(item) => item.title}
				itemNoun="assignment"
				renderItem={(item) => (
					<ModuleAssignmentItem
						item={item}
						moduleId={moduleId}
						courseId={courseId}
					/>
				)}
				onReorder={handleReorder}
				isPending={reorderMutation.isPending}
			/>
		</ListCard>
	);
}
