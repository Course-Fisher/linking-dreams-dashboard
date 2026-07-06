"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { AssignmentSubmissionsDialog } from "#/features/instructor/courses/components/assignment-submissions-dialog";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { useCreateResource } from "#/features/instructor/courses/mutations";
import { getResourcesOptions } from "#/features/instructor/courses/queries";
import type { IResource } from "#/features/instructor/courses/types";
import { AssignmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";

function AssignmentRow({ resource }: { resource: IResource }) {
	const [isOpen, setIsOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const dueAt = resource.metadata?.dueAt as string | undefined;

	return (
		<>
			<div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5">
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<button
						type="button"
						className="truncate text-left text-sm font-medium hover:underline"
						onClick={() => setIsPreviewOpen(true)}
					>
						{resource.title}
					</button>
					{dueAt && (
						<span className="text-xs text-muted-foreground">
							Due {new Date(dueAt).toLocaleString()}
						</span>
					)}
				</div>
				{resource.metadata?.maxScore ? (
					<Badge variant="outline" className="shrink-0">
						/{String(resource.metadata.maxScore)}
					</Badge>
				) : null}
				<Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>
					Submissions
				</Button>
			</div>

			{isOpen && (
				<AssignmentSubmissionsDialog
					resourceId={resource.id}
					title={resource.title}
					isOpen={isOpen}
					onOpenChange={setIsOpen}
				/>
			)}

			<ResourcePreviewDialog
				item={resource}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}

export function CourseAssignmentsTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(
		getResourcesOptions(courseId, { type: "assignment" }),
	);
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));
	const assignments = data?.data ?? [];

	const createDialog = (
		<FormDialog
			title="Create Assignment"
			description="Add an assignment for students to submit work against."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button>
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ResourceForm
				defaultType="assignment"
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<ListCard
			icon={<ClipboardListIcon className="size-5" />}
			title="Assignments"
			description="Assignments across all sections."
			action={createDialog}
			isLoading={isLoading}
			isEmpty={assignments.length === 0}
			loading={
				<LoadingState
					art={<AssignmentsEmptyArt />}
					text="Loading assignments…"
				/>
			}
			empty={
				<EmptyState art={<AssignmentsEmptyArt />} title="No assignments yet" />
			}
		>
			<div className="flex flex-col gap-2">
				{assignments.map((resource) => (
					<AssignmentRow key={resource.id} resource={resource} />
				))}
			</div>
		</ListCard>
	);
}
